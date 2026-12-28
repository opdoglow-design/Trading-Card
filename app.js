/* =========================================================
   PITCH KINGS — Main Application
   ========================================================= */
(function () {
  'use strict';

  const D = window.GAME_DATA;
  const E = window.ENGINE;
  const R = window.RENDER;

  const SAVE_KEY = 'pitchkings_save_v1';
  const FREE_PACK_COOLDOWN = 3 * 60 * 1000;        // 3 minutes
  const DAILY_BONUS_COOLDOWN = 12 * 60 * 60 * 1000; // 12 hours
  const DAILY_BONUS_AMOUNT = 15000;
  const BAILOUT_AMOUNT = 10000;
  const BAILOUT_COOLDOWN = 60 * 1000;

  const $ = id => document.getElementById(id);

  // ---------------- State ----------------
  function hydrateState(raw) {
    const def = E.createInitialState();
    if (!raw || typeof raw !== 'object') return def;
    const s = Object.assign(def, raw);
    s.lifetime = Object.assign({}, def.lifetime, raw.lifetime || {});
    s.settings = Object.assign({}, def.settings, raw.settings || {});
    s.cards = Array.isArray(raw.cards) ? raw.cards.filter(c => c && D.playerMap[c.playerId]) : [];
    s.showcase = Array.isArray(raw.showcase) ? raw.showcase : [];
    s.history = Array.isArray(raw.history) ? raw.history : [];
    s.bestPulls = Array.isArray(raw.bestPulls) ? raw.bestPulls : [];
    s.milestonesClaimed = Array.isArray(raw.milestonesClaimed) ? raw.milestonesClaimed : [];
    s.serialCounters = raw.serialCounters && typeof raw.serialCounters === 'object' ? raw.serialCounters : {};
    s.claimedOneOfOnes = raw.claimedOneOfOnes && typeof raw.claimedOneOfOnes === 'object' ? raw.claimedOneOfOnes : {};
    s.seenGroups = raw.seenGroups && typeof raw.seenGroups === 'object' ? raw.seenGroups : {};
    for (const c of s.cards) {
      if (!c.groupKey) c.groupKey = E.groupKey(c);
      s.seenGroups[c.groupKey] = true;
    }
    const uids = new Set(s.cards.map(c => c.uid));
    s.showcase = [...new Set(s.showcase)].filter(u => uids.has(u)).slice(0, 5);
    s.coins = Math.max(0, Math.floor(Number(s.coins) || 0));
    let maxUid = Number(s.uidCounter) || 0;
    for (const c of s.cards) {
      const n = Number(String(c.uid).replace(/\D/g, '')) || 0;
      if (n > maxUid) maxUid = n;
    }
    s.uidCounter = maxUid;
    return s;
  }

  let state;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    state = hydrateState(raw ? JSON.parse(raw) : null);
  } catch (err) {
    console.warn('Save load failed, starting fresh', err);
    state = E.createInitialState();
  }

  let saveTimer = null;
  let warnedQuota = false;
  function saveState(immediate) {
    const write = () => {
      saveTimer = null;
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      } catch (err) {
        if (!warnedQuota) {
          warnedQuota = true;
          toast('Browser storage is nearly full! Try selling duplicate cards or export & reset your save.', 'error', 7000);
        }
      }
    };
    if (immediate) {
      if (saveTimer) clearTimeout(saveTimer);
      write();
    } else if (!saveTimer) {
      saveTimer = setTimeout(write, 120);
    }
  }
  window.addEventListener('beforeunload', () => saveState(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveState(true);
  });

  // ---------------- Audio Synthesizer ----------------
  const SFX = (() => {
    let ctx = null;
    function getCtx() {
      if (!state.settings.sound) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    function tone(freq, delay, dur, type, vol, slideTo) {
      const c = getCtx();
      if (!c) return;
      const t = c.currentTime + (delay || 0);
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    }
    function noise(delay, dur, freq, vol, q) {
      const c = getCtx();
      if (!c) return;
      const t = c.currentTime + (delay || 0);
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(freq || 1200, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(200, (freq || 1200) * 0.3), t + dur);
      f.Q.value = q || 1.2;
      const g = c.createGain();
      g.gain.setValueAtTime(vol || 0.2, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(c.destination);
      src.start(t);
      src.stop(t + dur);
    }
    return {
      click() { tone(620, 0, 0.05, 'triangle', 0.07); },
      rip() {
        noise(0, 0.28, 2600, 0.35, 0.8);
        noise(0.07, 0.22, 1400, 0.28, 1.1);
        tone(150, 0, 0.2, 'sawtooth', 0.06, 60);
      },
      flip(glow, is11) {
        noise(0, 0.08, 2200, 0.1, 2);
        if (is11 || glow === 'oneofone') {
          // Legendary fanfare
          tone(110, 0, 0.5, 'sawtooth', 0.09, 55);
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
          notes.forEach((n, i) => tone(n, 0.05 + i * 0.085, 0.65, 'triangle', 0.14));
          tone(523.25, 0.65, 1.4, 'sawtooth', 0.07);
          tone(659.25, 0.65, 1.4, 'sawtooth', 0.06);
          tone(783.99, 0.65, 1.4, 'triangle', 0.12);
          tone(1046.5, 0.65, 1.6, 'sine', 0.15);
          noise(0.62, 0.7, 6000, 0.08, 0.6);
        } else if (glow === 'hit') {
          const notes = [440, 554.37, 659.25, 880, 1108.73];
          notes.forEach((n, i) => tone(n, i * 0.065, 0.45, 'triangle', 0.13));
          tone(90, 0, 0.35, 'sine', 0.2, 45);
        } else if (glow === 'insert' || glow === 'numbered') {
          [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, i * 0.07, 0.35, 'triangle', 0.11));
        } else if (glow === 'epic') {
          [587.33, 739.99, 880].forEach((n, i) => tone(n, i * 0.06, 0.3, 'triangle', 0.1));
        } else if (glow === 'rare') {
          [523.25, 659.25].forEach((n, i) => tone(n, i * 0.05, 0.2, 'sine', 0.1));
        } else {
          tone(520, 0, 0.09, 'sine', 0.06);
          tone(660, 0.05, 0.1, 'sine', 0.05);
        }
      },
      coin() { tone(988, 0, 0.08, 'sine', 0.1); tone(1319, 0.07, 0.18, 'sine', 0.1); },
      milestone() {
        [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, i * 0.08, 0.4, 'triangle', 0.12));
      },
      error() { tone(180, 0, 0.18, 'sawtooth', 0.08, 120); }
    };
  })();

  // ---------------- Confetti ----------------
  const Confetti = (() => {
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let running = false;
    let dpr = 1;

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function loop() {
      if (!particles.length) {
        running = false;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        return;
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter(p => p.life > 0);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.vx *= 0.99;
        p.rot += p.vr;
        p.life -= 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
        ctx.fillStyle = p.color;
        if (p.shape === 0) ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(loop);
    }

    function burst(x, y, count, palette, spread) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const speed = (1.5 + Math.random() * 7) * (spread || 1);
        particles.push({
          x, y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 3 - Math.random() * 3,
          size: 5 + Math.random() * 7,
          color: palette[Math.floor(Math.random() * palette.length)],
          rot: Math.random() * 6,
          vr: (Math.random() - 0.5) * 0.3,
          life: 65 + Math.random() * 55,
          shape: Math.random() < 0.75 ? 0 : 1
        });
      }
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }

    const PALETTES = {
      common: ['#cbd5e1', '#94a3b8', '#ffffff'],
      rare: ['#38bdf8', '#93c5fd', '#ffffff'],
      epic: ['#facc15', '#fde047', '#f59e0b', '#ffffff'],
      insert: ['#c084fc', '#f0abfc', '#a855f7', '#fde047'],
      numbered: ['#2dd4bf', '#34d399', '#fde047', '#ffffff'],
      hit: ['#f97316', '#ef4444', '#fde047', '#fb7185'],
      oneofone: ['#fde047', '#f7d358', '#ff0080', '#00ffcc', '#38bdf8', '#ffffff'],
      green: ['#4ade80', '#22c55e', '#fde047']
    };
    return { burst, PALETTES };
  })();

  // ---------------- Helpers ----------------
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

  function toast(msg, type, ms) {
    const box = $('toast-container');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 260);
    }, ms || 3200);
    while (box.children.length > 4) box.firstChild.remove();
  }

  function timeAgo(ts) {
    const diff = Math.max(0, Date.now() - ts);
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    return Math.floor(diff / 86400000) + 'd ago';
  }

  function glowColor(glow) {
    return { common: '#94a3b8', rare: '#38bdf8', epic: '#facc15', insert: '#c084fc', numbered: '#2dd4bf', hit: '#f97316', oneofone: '#fde047' }[glow] || '#94a3b8';
  }

  function findCardByUid(uid) {
    for (const c of state.cards) if (c.uid === uid) return c;
    return null;
  }

  function confirmArm(btn, normalText, confirmText, action, timeoutMs) {
    if (btn.dataset.armed === '1') {
      btn.dataset.armed = '';
      btn.textContent = normalText;
      action();
      return;
    }
    btn.dataset.armed = '1';
    btn.textContent = confirmText;
    const oldBg = btn.style.borderColor;
    btn.style.borderColor = '#ef4444';
    setTimeout(() => {
      if (btn.isConnected) {
        btn.dataset.armed = '';
        btn.textContent = normalText;
        btn.style.borderColor = oldBg;
      }
    }, timeoutMs || 4000);
  }

  // ---------------- Modal ----------------
  let modalOpen = false;
  function openModal(html) {
    $('modal-body').innerHTML = html;
    $('modal-backdrop').classList.add('open');
    modalOpen = true;
    syncBodyOverflow();
  }
  function closeModal() {
    $('modal-backdrop').classList.remove('open');
    $('modal-body').innerHTML = '';
    modalOpen = false;
    modalCtx = null;
    syncBodyOverflow();
  }
  function syncBodyOverflow() {
    const overlayOpen = $('pack-overlay').classList.contains('active');
    document.body.style.overflow = (modalOpen || overlayOpen) ? 'hidden' : '';
  }
  $('modal-close').addEventListener('click', () => { SFX.click(); closeModal(); });
  $('modal-backdrop').addEventListener('click', e => { if (e.target === $('modal-backdrop')) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (modalOpen) closeModal();
      else if ($('pack-overlay').classList.contains('active')) closeStage();
    }
  });

  // ---------------- 3D Tilt (delegated) ----------------
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  if (finePointer) {
    document.addEventListener('pointermove', e => {
      const wrap = e.target.closest && e.target.closest('.tilt-wrap');
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const ry = (px - 0.5) * 20;
      const rx = (0.5 - py) * 20;
      wrap.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      wrap.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      wrap.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      wrap.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });
    document.addEventListener('pointerout', e => {
      const wrap = e.target.closest && e.target.closest('.tilt-wrap');
      if (!wrap) return;
      if (e.relatedTarget && wrap.contains(e.relatedTarget)) return;
      wrap.style.setProperty('--rx', '0deg');
      wrap.style.setProperty('--ry', '0deg');
    });
  }

  // ---------------- Header, Nav & Meta ----------------
  let currentTab = 'store';
  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + tab));
    if (tab === 'store') renderStore();
    if (tab === 'binder') renderBinder();
    if (tab === 'milestones') renderMilestones();
    if (tab === 'stats') renderStats();
    saveState();
  }

  document.querySelectorAll('.nav-btn').forEach(b => {
    b.addEventListener('click', () => { SFX.click(); switchTab(b.dataset.tab); });
  });

  function updateHeader() {
    $('coin-balance').textContent = fmt(state.coins);
    $('packs-stat').textContent = fmt(state.packsOpened || 0);
    $('nav-binder-count').textContent = fmt(state.cards.length);
    $('btn-sound').textContent = state.settings.sound ? '🔊' : '🔇';
    $('ms-alert').style.display = countReadyMilestones() > 0 ? 'inline-block' : 'none';
    refreshRewardButtons();
    refreshPackButtons();
    if (session && $('pack-overlay').classList.contains('active')) updateStageButtons();
  }

  $('btn-sound').addEventListener('click', () => {
    state.settings.sound = !state.settings.sound;
    updateHeader();
    saveState();
    if (state.settings.sound) SFX.coin();
  });

  // ---------------- Rewards (Free pack / Daily / Bailout) ----------------
  function formatCooldown(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${sec}s`;
    return `${sec}s`;
  }

  function refreshRewardButtons() {
    const now = Date.now();
    const freeLeft = FREE_PACK_COOLDOWN - (now - (state.lastFreePack || 0));
    const bf = $('btn-free-pack');
    if (freeLeft <= 0) {
      bf.disabled = false;
      bf.textContent = 'Claim & Open';
    } else {
      bf.disabled = true;
      bf.textContent = 'Ready in ' + formatCooldown(freeLeft);
    }

    const dailyLeft = DAILY_BONUS_COOLDOWN - (now - (state.lastDailyBonus || 0));
    const bd = $('btn-daily-bonus');
    if (dailyLeft <= 0) {
      bd.disabled = false;
      bd.textContent = 'Claim ' + fmt(DAILY_BONUS_AMOUNT);
    } else {
      bd.disabled = true;
      bd.textContent = 'In ' + formatCooldown(dailyLeft);
    }

    const bailLeft = BAILOUT_COOLDOWN - (now - (state.lastBailout || 0));
    const bb = $('btn-bailout');
    if (state.coins >= 1500) {
      bb.disabled = true;
      bb.textContent = 'Need coins?';
    } else if (bailLeft > 0) {
      bb.disabled = true;
      bb.textContent = 'In ' + formatCooldown(bailLeft);
    } else {
      bb.disabled = false;
      bb.textContent = 'Get 10,000';
    }
  }
  setInterval(() => { refreshRewardButtons(); }, 1000);

  $('btn-free-pack').addEventListener('click', () => {
    if (Date.now() - (state.lastFreePack || 0) < FREE_PACK_COOLDOWN) return;
    state.lastFreePack = Date.now();
    SFX.coin();
    startPackOpening('starter', { free: true });
  });
  $('btn-daily-bonus').addEventListener('click', () => {
    if (Date.now() - (state.lastDailyBonus || 0) < DAILY_BONUS_COOLDOWN) return;
    state.lastDailyBonus = Date.now();
    state.coins += DAILY_BONUS_AMOUNT;
    SFX.coin();
    saveState(true);
    updateHeader();
    if (currentTab === 'store') renderStore();
    toast(`+${fmt(DAILY_BONUS_AMOUNT)} coins added to your vault!`, 'gold');
  });
  $('btn-bailout').addEventListener('click', () => {
    if (state.coins >= 1500 || Date.now() - (state.lastBailout || 0) < BAILOUT_COOLDOWN) return;
    state.lastBailout = Date.now();
    state.coins += BAILOUT_AMOUNT;
    SFX.coin();
    saveState(true);
    updateHeader();
    if (currentTab === 'store') renderStore();
    toast(`Bailout grant: +${fmt(BAILOUT_AMOUNT)} coins! Go rip some packs.`, 'success');
  });

  // ---------------- Store Rendering ----------------
  const PACK_CHIP_INFO = {
    starter: [['5 Cards', ''], ['1/1 Possible', 'purple']],
    pro: [['6 Cards', 'blue'], ['Last Card Epic+', 'green'], ['Boosted Autos', 'purple']],
    elite: [['6 Cards', 'blue'], ['Guaranteed Hit', 'purple'], ['Last = /Num, Relic, Auto or 1/1', 'red']],
    vault: [['10 Cards', 'blue'], ['1 Signed or Relic Guaranteed', 'green'], ['2 Numbered Parallels', 'purple']]
  };

  const BUCKET_NAMES = [
    ['base', 'Base Player Card'],
    ['rare', 'Holo Rare'],
    ['epic', 'Gold Epic'],
    ['special', 'Special Insert'],
    ['numbered', 'Numbered Parallel (/99–/5)'],
    ['relic', 'Relic (Jersey / Patch)'],
    ['auto', 'Signed Autograph'],
    ['oneofone', '1 of 1']
  ];

  function packOddsDetailsHTML(pack) {
    const rows = BUCKET_NAMES.map(([k, name]) => `<tr><td>${name}</td><td>${(pack.weights[k] / 100).toFixed(2)}%</td></tr>`).join('');
    let note = '';
    if (pack.id === 'pro') note = 'Final card guaranteed Epic or better (from a boosted hit pool).';
    if (pack.id === 'elite') note = 'Final card is from Hit Pool: Numbered 45% • Relic 28% • Signed 25% • 1/1 2%.';
    if (pack.id === 'vault') note = 'Final card guaranteed Signed Auto (56%) or Relic (44%). Cards 8 & 9 are guaranteed Numbered parallels.';
    return `<details class="odds-details"><summary>Per-card odds &amp; guarantees</summary>
      <table class="odds-table">${rows}</table>
      ${note ? `<div class="odds-note">${note}</div>` : ''}
    </details>`;
  }

  function renderPackShop() {
    const html = D.PACKS.map(p => {
      const chips = (PACK_CHIP_INFO[p.id] || []).map(([t, cls]) => `<span class="chip ${cls}">${t}</span>`).join('');
      return `<div class="pack-card">
        <button class="pack-preview-btn" data-pack-open="${p.id}" title="Open ${R.esc(p.name)}">${R.packWrapperHTML(p)}</button>
        <div class="pack-info-sub">${R.esc(p.subtitle)}</div>
        <div class="pack-info-title">${R.esc(p.name)}</div>
        <div class="pack-desc">${R.esc(p.tagline)}</div>
        <div class="pack-badges">${chips}</div>
        <button class="btn btn-primary btn-lg pack-open-btn" data-pack-open="${p.id}">Open Pack • ${fmt(p.price)}</button>
        ${packOddsDetailsHTML(p)}
      </div>`;
    }).join('');
    $('packs-grid').innerHTML = html;
  }

  function refreshPackButtons() {
    document.querySelectorAll('[data-pack-open]').forEach(el => {
      const p = D.PACKS.find(x => x.id === el.dataset.packOpen);
      if (!p) return;
      if (el.classList.contains('pack-open-btn')) {
        el.disabled = state.coins < p.price;
      }
    });
  }

  $('packs-grid').addEventListener('click', e => {
    const btn = e.target.closest('[data-pack-open]');
    if (!btn || btn.disabled) return;
    startPackOpening(btn.dataset.packOpen, { free: false });
  });

  function autoUpdateShowcase(newCards) {
    const showcaseSet = new Set(state.showcase);
    for (const c of newCards) {
      if (state.showcase.length < 5) {
        if (!showcaseSet.has(c.uid)) {
          state.showcase.push(c.uid);
          showcaseSet.add(c.uid);
        }
        continue;
      }
      let minIdx = 0, minScore = Infinity;
      for (let i = 0; i < state.showcase.length; i++) {
        const sc = findCardByUid(state.showcase[i]);
        const val = sc ? E.cardScore(sc) : -1;
        if (val < minScore) { minScore = val; minIdx = i; }
      }
      if (E.cardScore(c) > minScore) {
        showcaseSet.delete(state.showcase[minIdx]);
        state.showcase[minIdx] = c.uid;
        showcaseSet.add(c.uid);
      }
    }
  }

  function renderStore() {
    const uidSet = new Set(state.cards.map(c => c.uid));
    // Prune invalid showcase entries
    state.showcase = state.showcase.filter((u, idx) => uidSet.has(u) && state.showcase.indexOf(u) === idx).slice(0, 5);

    let showHTML = '';
    for (let i = 0; i < 5; i++) {
      const card = state.showcase[i] ? findCardByUid(state.showcase[i]) : null;
      if (card) {
        showHTML += `<div class="showcase-slot" data-uid="${card.uid}" title="Click to inspect">${`<div class="tilt-wrap">${R.cardHTML(card)}</div>`}</div>`;
      } else {
        showHTML += `<div class="showcase-slot"><div class="showcase-empty"><div style="font-size:26px">🏆</div><div>Showcase Slot ${i + 1}</div><div style="opacity:.7">Open packs to fill it</div></div></div>`;
      }
    }
    $('showcase-grid').innerHTML = showHTML;

    const players = new Set();
    const groups = new Set();
    let totalVal = 0;
    for (const c of state.cards) {
      players.add(c.playerId);
      groups.add(c.groupKey || E.groupKey(c));
      totalVal += E.cardValue(c);
    }
    const pct = Math.min(100, (players.size / D.PLAYERS.length) * 100).toFixed(1);
    $('store-stats-strip').innerHTML = `
      <div class="stat-box">
        <div class="stat-box-label">Unique Players Collected</div>
        <div class="stat-box-val">${players.size} <span style="font-size:14px;color:var(--muted)">/ ${D.PLAYERS.length}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="stat-box">
        <div class="stat-box-label">Unique Card Editions</div>
        <div class="stat-box-val">${fmt(groups.size)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-box-label">Total Cards Owned</div>
        <div class="stat-box-val">${fmt(state.cards.length)}</div>
      </div>
      <div class="stat-box">
        <div class="stat-box-label">Binder Est. Value</div>
        <div class="stat-box-val">${fmt(totalVal)} <span style="font-size:13px;color:var(--muted)">coins</span></div>
      </div>`;

    updateHeader();
  }

  $('showcase-grid').addEventListener('click', e => {
    const slot = e.target.closest('[data-uid]');
    if (!slot) return;
    const card = findCardByUid(slot.dataset.uid);
    if (card) openGroupModal(card.groupKey, card.uid);
  });

  // ---------------- Pack Opening Stage ----------------
  let session = null;      // { pack, cards, revealed:Set, opts }
  let isRipping = false;
  let revealTimers = [];
  let ripTimer = null;
  let lastFlipSoundAt = 0;

  function clearStageTimers() {
    revealTimers.forEach(clearTimeout);
    revealTimers = [];
    if (ripTimer) { clearTimeout(ripTimer); ripTimer = null; }
    isRipping = false;
  }

  function startPackOpening(packId, opts) {
    opts = opts || {};
    const pack = D.PACKS.find(p => p.id === packId);
    if (!pack) return;
    if (!opts.free && state.coins < pack.price) {
      SFX.error();
      toast(`Not enough coins for ${pack.name}! Sell duplicates or claim a free reward.`, 'error');
      return;
    }

    // Clear any pending timers from a previous pack
    clearStageTimers();
    closeModal();

    const cards = E.openPack(packId, state, Math.random, { free: opts.free });
    if (!cards) return;

    state.lifetime.totalPulled = (state.lifetime.totalPulled || 0) + cards.length;
    autoUpdateShowcase(cards);

    // Record history & all-time best pulls
    if (!Array.isArray(state.bestPulls)) state.bestPulls = [];
    for (const c of cards) {
      const p = D.playerMap[c.playerId];
      const glow = E.glowClass(c);
      const score = E.cardScore(c);
      const label = E.cardLabel(c);
      const serialTxt = E.formatSerial(c.serial, c.maxSerial);
      state.bestPulls.push({ uid: c.uid, playerId: c.playerId, label, serialTxt, score, glow, time: Date.now(), isNew: c.isNew });
      if (c.baseTier !== 'base' || c.maxSerial != null || p.icon || c.isNew) {
        state.history.unshift({ uid: c.uid, playerId: c.playerId, label, serialTxt, glow, time: Date.now() });
      }
    }
    state.bestPulls.sort((a, b) => b.score - a.score || b.time - a.time);
    const seenBestUid = new Set();
    state.bestPulls = state.bestPulls.filter(b => {
      if (seenBestUid.has(b.uid)) return false;
      seenBestUid.add(b.uid);
      return true;
    }).slice(0, 10);
    state.history = state.history.slice(0, 60);

    saveState(true);
    updateHeader();
    if (currentTab === 'store') renderStore();

    session = { pack, cards, revealed: new Set(), opts: opts || {} };

    // Setup overlay
    $('stage-title').innerHTML = `${R.esc(pack.name)} <span id="stage-count">${pack.count} cards inside</span>`;
    $('big-pack').innerHTML = R.packWrapperHTML(pack);
    $('big-pack').style.display = '';
    $('big-pack').classList.remove('ripping');
    document.querySelectorAll('.burst-flash').forEach(el => el.remove());
    if ($('rip-hint')) $('rip-hint').style.display = '';
    $('rip-area').style.display = 'flex';
    $('reveal-area').classList.remove('visible');
    $('reveal-grid').innerHTML = '';
    $('pack-summary-bar').innerHTML = '';
    $('reveal-headline').textContent = 'Tap a card to reveal!';
    $('btn-reveal-all').style.display = '';
    $('pack-overlay').classList.add('active');
    $('pack-overlay').scrollTop = 0;
    syncBodyOverflow();
    updateStageButtons();
    SFX.click();
  }

  function updateStageButtons() {
    if (!session) return;
    const price = session.pack.price;
    const canAfford = state.coins >= price;
    $('btn-open-again').disabled = !canAfford;
    $('btn-open-again').textContent = `Open Another (${fmt(price)})`;
    $('btn-bottom-again').disabled = !canAfford;
    $('btn-bottom-again').textContent = `Rip Another ${session.pack.name} (${fmt(price)})`;
  }

  function ripCurrentPack() {
    if (!session || session.ripped || isRipping) return;
    isRipping = true;
    session.ripped = true;
    SFX.rip();

    const bigPack = $('big-pack');
    bigPack.classList.add('ripping');
    const flash = document.createElement('div');
    flash.className = 'burst-flash';
    $('rip-area').appendChild(flash);
    const rect = bigPack.getBoundingClientRect();
    Confetti.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 40, Confetti.PALETTES.epic, 1.1);

    ripTimer = setTimeout(() => {
      ripTimer = null;
      isRipping = false;
      if (!session) return;
      $('rip-area').style.display = 'none';
      $('reveal-area').classList.add('visible');
      renderUnflippedGrid();
      SFX.flip('rare', false);
    }, 380);
  }

  function renderUnflippedGrid() {
    const html = session.cards.map((c, i) => {
      const glow = E.glowClass(c);
      return `<div class="flip-card" data-idx="${i}">
        <div class="flip-aura glow-${glow}"></div>
        <div class="flip-inner">
          <div class="flip-face flip-back">${R.cardBackHTML()}</div>
          <div class="flip-face flip-front"><div class="tilt-wrap">${R.cardHTML(c, { isNew: c.isNew })}</div></div>
        </div>
      </div>`;
    }).join('');
    $('reveal-grid').innerHTML = html;
    updateRevealProgress();
  }

  function revealCardAt(idx, fromRevealAll) {
    if (!session) return;
    const card = session.cards[idx];
    if (!card || session.revealed.has(card.uid)) return;
    session.revealed.add(card.uid);

    const el = $('reveal-grid').querySelector(`.flip-card[data-idx="${idx}"]`);
    if (el) {
      el.classList.add('flipped');
      // Highlight high-end cards with a subtle bounce via aura
      if (card.maxSerial === 1 || card.auto || card.relic) {
        el.style.zIndex = '5';
      }
    }

    const glow = E.glowClass(card);
    const now = performance.now();
    // If revealing rapidly in Reveal All, slightly soften overlapping stings
    if (!fromRevealAll || now - lastFlipSoundAt > 40) {
      SFX.flip(glow, card.maxSerial === 1);
    }
    lastFlipSoundAt = now;

    if (el && glow !== 'common') {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const counts = { rare: 14, epic: 26, insert: 36, numbered: 32, hit: 55, oneofone: 140 };
      Confetti.burst(cx, cy, counts[glow] || 10, Confetti.PALETTES[glow] || Confetti.PALETTES.epic, glow === 'oneofone' ? 1.5 : 1);
      if (card.maxSerial === 1) {
        setTimeout(() => Confetti.burst(window.innerWidth / 2, window.innerHeight * 0.3, 160, Confetti.PALETTES.oneofone, 1.6), 180);
        toast(`💎 1 OF 1 PULLED! ${D.playerMap[card.playerId].name} — ${E.cardLabel(card)}!`, 'gold', 6000);
      }
    }

    updateRevealProgress();
  }

  function updateRevealProgress() {
    if (!session) return;
    const n = session.cards.length;
    const done = session.revealed.size;
    const span = $('stage-count');
    if (span) span.textContent = `${done} / ${n} revealed`;

    // Live summary of hits in this pack
    const hits = [];
    const revealedCards = session.cards.filter(c => session.revealed.has(c.uid));
    const counts = { auto: 0, relic: 0, numbered: 0, oneofone: 0, special: 0 };
    for (const c of revealedCards) {
      if (c.maxSerial === 1) counts.oneofone++;
      if (c.auto) counts.auto++;
      if (c.relic) counts.relic++;
      if (c.maxSerial != null && c.maxSerial > 1) counts.numbered++;
      if (c.baseTier === 'special') counts.special++;
    }
    if (counts.oneofone) hits.push(`<span class="chip" style="background:rgba(247,211,88,.25);color:#fde047">💎 ${counts.oneofone} × 1/1</span>`);
    if (counts.auto) hits.push(`<span class="chip green">✍ ${counts.auto} Signed</span>`);
    if (counts.relic) hits.push(`<span class="chip blue">◈ ${counts.relic} Relic</span>`);
    if (counts.numbered) hits.push(`<span class="chip purple">${counts.numbered} Numbered</span>`);
    if (counts.special) hits.push(`<span class="chip">${counts.special} Special Insert</span>`);
    $('pack-summary-bar').innerHTML = hits.join('');

    if (done === n) {
      $('btn-reveal-all').style.display = 'none';
      const best = [...session.cards].sort((a, b) => E.cardScore(b) - E.cardScore(a))[0];
      const bp = D.playerMap[best.playerId];
      const headline = $('reveal-headline');
      if (best.maxSerial === 1) headline.textContent = `💎 ONE OF ONE! ${bp.name} 1/1!`;
      else if (best.auto) headline.textContent = `✍ BIG AUTO! ${bp.name} — ${E.cardLabel(best)}`;
      else if (best.relic) headline.textContent = `◈ RELIC HIT! ${bp.name} — ${E.cardLabel(best)}`;
      else headline.textContent = `Pack Complete! Best pull: ${bp.name}`;
      saveState(true);
      updateHeader();
    }
  }

  $('rip-area').addEventListener('click', ripCurrentPack);
  $('reveal-grid').addEventListener('click', e => {
    const el = e.target.closest('.flip-card');
    if (!el) return;
    const idx = Number(el.dataset.idx);
    if (!el.classList.contains('flipped')) {
      revealCardAt(idx, false);
    } else {
      // Already flipped -> inspect card details
      const c = session.cards[idx];
      if (c) openGroupModal(c.groupKey, c.uid);
    }
  });

  $('btn-reveal-all').addEventListener('click', () => {
    if (!session) return;
    SFX.click();
    const remaining = [];
    session.cards.forEach((c, i) => { if (!session.revealed.has(c.uid)) remaining.push(i); });
    remaining.sort((a, b) => E.cardScore(session.cards[a]) - E.cardScore(session.cards[b]));
    remaining.forEach((idx, order) => {
      const t = setTimeout(() => revealCardAt(idx, true), order * 115);
      revealTimers.push(t);
    });
  });

  function closeStage() {
    clearStageTimers();
    $('pack-overlay').classList.remove('active');
    session = null;
    syncBodyOverflow();
    saveState(true);
    updateHeader();
    if (currentTab === 'store') renderStore();
    else if (currentTab === 'binder') renderBinder();
    else if (currentTab === 'milestones') renderMilestones();
    else if (currentTab === 'stats') renderStats();
  }

  $('btn-close-stage').addEventListener('click', () => { SFX.click(); closeStage(); });
  $('btn-open-again').addEventListener('click', () => { if (session) startPackOpening(session.pack.id, { free: false }); });
  $('btn-bottom-again').addEventListener('click', () => { if (session) startPackOpening(session.pack.id, { free: false }); });
  $('btn-bottom-binder').addEventListener('click', () => {
    closeStage();
    switchTab('binder');
  });

  // ---------------- Binder ----------------
  const binderUI = { filter: 'all', search: '', nation: 'all', sort: 'score', dupsOnly: false };
  let dupsButtonResetTimer = null;

  function initBinderControls() {
    const nations = [...new Set(D.PLAYERS.map(p => p.nation))].sort((a, b) => a.localeCompare(b));
    const flags = {};
    for (const p of D.PLAYERS) flags[p.nation] = p.flag;
    $('binder-nation').innerHTML = `<option value="all">🌍 All Nations (${nations.length})</option>` +
      nations.map(n => `<option value="${R.esc(n)}">${flags[n]} ${R.esc(n)}</option>`).join('');

    $('binder-search').addEventListener('input', e => {
      binderUI.search = e.target.value.trim().toLowerCase();
      renderBinderGridOnly();
    });
    $('binder-nation').addEventListener('change', e => { binderUI.nation = e.target.value; renderBinderGridOnly(); });
    $('binder-sort').addEventListener('change', e => { binderUI.sort = e.target.value; renderBinderGridOnly(); });
    $('btn-dups-only').addEventListener('click', e => {
      binderUI.dupsOnly = !binderUI.dupsOnly;
      e.currentTarget.classList.toggle('btn-primary', binderUI.dupsOnly);
      e.currentTarget.classList.toggle('btn-ghost', !binderUI.dupsOnly);
      renderBinderGridOnly();
    });
    $('binder-filters').addEventListener('click', e => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      binderUI.filter = pill.dataset.filter;
      document.querySelectorAll('#binder-filters .filter-pill').forEach(p => p.classList.toggle('active', p === pill));
      renderBinderGridOnly();
    });
    $('binder-grid').addEventListener('click', e => {
      const item = e.target.closest('[data-gk]');
      if (!item) return;
      openGroupModal(item.dataset.gk);
    });
    $('btn-sell-dups').addEventListener('click', e => {
      const btn = e.currentTarget;
      const { count, value } = calcSellableDuplicates();
      if (!count) {
        toast('You have no duplicates to sell yet.', 'info');
        return;
      }
      confirmArm(btn, 'Sell All Duplicates', `Confirm: Sell ${fmt(count)} cards for ${fmt(value)} coins?`, () => {
        sellAllDuplicates();
        renderBinder();
        updateHeader();
      }, 4500);
    });
  }

  function matchesFilter(c, p) {
    switch (binderUI.filter) {
      case 'player': return ['base', 'rare', 'epic'].includes(c.baseTier) && !c.auto && !c.relic;
      case 'special': return c.baseTier === 'special' || !!c.insert;
      case 'signed': return !!c.auto;
      case 'numbered': return c.maxSerial != null && c.maxSerial > 1;
      case 'relic': return !!c.relic;
      case 'oneofone': return c.maxSerial === 1;
      case 'icon': return !!p.icon;
      default: return true;
    }
  }

  function buildGroups() {
    const map = new Map();
    for (const c of state.cards) {
      const gk = c.groupKey || E.groupKey(c);
      let g = map.get(gk);
      if (!g) { g = []; map.set(gk, g); }
      g.push(c);
    }
    return map;
  }

  function getFilteredGroups() {
    const rawGroups = buildGroups();
    const q = binderUI.search;
    const out = [];
    for (const [gk, copies] of rawGroups) {
      // Representative copy: lowest serial for numbered, otherwise first
      let rep = copies[0];
      for (const c of copies) {
        if (c.serial != null && (rep.serial == null || c.serial < rep.serial)) rep = c;
      }
      const p = D.playerMap[rep.playerId];
      if (!matchesFilter(rep, p)) continue;
      if (binderUI.nation !== 'all' && p.nation !== binderUI.nation) continue;
      if (binderUI.dupsOnly && copies.length < 2) continue;
      if (q) {
        const hay = `${p.name} ${p.club} ${p.nation} ${E.cardLabel(rep)} ${rep.insert || ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      let groupValue = 0, bestScore = 0, maxTs = 0, minSerial = Infinity;
      for (const c of copies) {
        groupValue += E.cardValue(c);
        const s = E.cardScore(c);
        if (s > bestScore) bestScore = s;
        if (c.ts > maxTs) maxTs = c.ts;
        if (c.serial != null && c.serial < minSerial) minSerial = c.serial;
      }
      out.push({ gk, rep, p, copies, count: copies.length, groupValue, bestScore, maxTs, minSerial });
    }

    const s = binderUI.sort;
    out.sort((a, b) => {
      if (s === 'rating') return b.p.rating - a.p.rating || b.bestScore - a.bestScore;
      if (s === 'newest') return b.maxTs - a.maxTs;
      if (s === 'value') return b.groupValue - a.groupValue;
      if (s === 'name') return R.surnameOf(a.p).localeCompare(R.surnameOf(b.p)) || b.bestScore - a.bestScore;
      if (s === 'serial') return a.minSerial - b.minSerial || b.bestScore - a.bestScore;
      return b.bestScore - a.bestScore || b.p.rating - a.p.rating;
    });
    return out;
  }

  function renderBinder() {
    renderBinderGridOnly();
    const uniquePlayers = new Set(state.cards.map(c => c.playerId)).size;
    $('binder-subtitle').textContent = `You own ${fmt(state.cards.length)} total cards from ${uniquePlayers} different players across ${buildGroups().size} unique card editions.`;
  }

  function renderBinderGridOnly() {
    const groups = getFilteredGroups();
    const LIMIT = 360;
    const shown = groups.slice(0, LIMIT);
    $('binder-count-bar').innerHTML = `<span>Showing <b>${shown.length}</b> of <b>${groups.length}</b> card types (${fmt(state.cards.length)} total cards)</span><span>Click a card for serials, pinning &amp; selling</span>`;
    if (!groups.length) {
      $('binder-grid').innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <div style="font-size:40px;margin-bottom:10px;">📭</div>
        <div style="font-weight:800;font-size:17px;color:var(--txt)">No cards match your filters</div>
        <div style="margin-top:6px;">Try clearing search or opening more packs in the Store.</div>
      </div>`;
      return;
    }
    $('binder-grid').innerHTML = shown.map(g => {
      const rep = g.rep;
      const isPinned = state.showcase.includes(rep.uid) || g.copies.some(c => state.showcase.includes(c.uid));
      return `<div class="binder-item" data-gk="${R.esc(g.gk)}">
        <div class="tilt-wrap">${R.cardHTML(rep, { qty: g.count, isNew: false })}</div>
        <div class="binder-item-caption">${E.cardLabel(rep)}${g.count > 1 ? ` • ${g.count} copies` : ''}${isPinned ? ' • ★' : ''}</div>
      </div>`;
    }).join('');
  }

  function calcSellableDuplicates() {
    const map = buildGroups();
    let count = 0, value = 0;
    for (const copies of map.values()) {
      if (copies.length < 2) continue;
      // Protect showcase cards and lowest serials: sort so most protected are at the front
      const sorted = [...copies].sort((a, b) => {
        const ap = state.showcase.includes(a.uid) ? 1 : 0;
        const bp = state.showcase.includes(b.uid) ? 1 : 0;
        if (ap !== bp) return bp - ap; // showcase-pinned first
        const as = a.serial == null ? 99999 : a.serial;
        const bs = b.serial == null ? 99999 : b.serial;
        return as - bs; // keep lowest serial
      });
      // Keep index 0 (most protected), sell the rest (unless pinned in showcase — never sell pinned cards)
      for (let i = 1; i < sorted.length; i++) {
        const c = sorted[i];
        if (state.showcase.includes(c.uid)) continue;
        count++;
        value += E.cardValue(c);
      }
    }
    return { count, value };
  }

  function sellAllDuplicates() {
    const map = buildGroups();
    const keepUids = new Set();
    for (const copies of map.values()) {
      if (copies.length < 2) continue;
      const sorted = [...copies].sort((a, b) => {
        const ap = state.showcase.includes(a.uid) ? 1 : 0;
        const bp = state.showcase.includes(b.uid) ? 1 : 0;
        if (ap !== bp) return bp - ap;
        return (a.serial == null ? 99999 : a.serial) - (b.serial == null ? 99999 : b.serial);
      });
      // Keep the best protected copy, and never sell showcase-pinned cards
      keepUids.add(sorted[0].uid);
      for (const c of sorted) if (state.showcase.includes(c.uid)) keepUids.add(c.uid);
    }
    let earned = 0, soldCount = 0;
    const next = [];
    for (const c of state.cards) {
      const gk = c.groupKey || E.groupKey(c);
      const g = map.get(gk);
      const groupCount = g ? g.length : 1;
      if (groupCount > 1 && !keepUids.has(c.uid)) {
        earned += E.cardValue(c);
        soldCount++;
      } else {
        next.push(c);
      }
    }
    state.cards = next;
    state.coins += earned;
    state.lifetime.coinsFromSales = (state.lifetime.coinsFromSales || 0) + earned;
    SFX.coin();
    saveState(true);
    toast(`Sold ${fmt(soldCount)} duplicates for +${fmt(earned)} coins!`, 'success');
  }

  // ---------------- Group Detail Modal ----------------
  let modalCtx = null; // { gk, selectedUid }

  function openGroupModal(gk, selectedUid) {
    modalCtx = { gk, selectedUid: selectedUid || null };
    renderGroupModal();
  }

  function renderGroupModal() {
    if (!modalCtx) return;
    const copies = state.cards.filter(c => c.groupKey === modalCtx.gk || E.groupKey(c) === modalCtx.gk);
    if (!copies.length) { closeModal(); return; }

    let selected = copies.find(c => c.uid === modalCtx.selectedUid);
    if (!selected) {
      selected = copies[0];
      for (const c of copies) if (c.serial != null && (selected.serial == null || c.serial < selected.serial)) selected = c;
      modalCtx.selectedUid = selected.uid;
    }

    const p = D.playerMap[selected.playerId];
    const val = E.cardValue(selected);
    const serialTxt = E.formatSerial(selected.serial, selected.maxSerial);
    const tags = [];
    if (selected.maxSerial === 1) tags.push('<span class="chip" style="background:#fde047;color:#111">💎 TRUE 1 OF 1</span>');
    else if (selected.maxSerial) tags.push(`<span class="chip purple">Numbered /${selected.maxSerial} • ${D.PARALLELS[selected.parallel].name}</span>`);
    if (selected.auto) tags.push('<span class="chip green">✍ Signed Autograph</span>');
    if (selected.relic) tags.push(`<span class="chip blue">◈ ${selected.relic.type}</span>`);
    if (selected.insert) tags.push(`<span class="chip">Special Insert: ${R.esc(selected.insert)}</span>`);
    if (p.icon) tags.push('<span class="chip">👑 Legend / Icon</span>');
    if (!tags.length) tags.push(`<span class="chip blue">${selected.baseTier === 'rare' ? 'Holo Rare' : selected.baseTier === 'epic' ? 'Gold Epic' : 'Player Card'}</span>`);

    const isPinned = state.showcase.includes(selected.uid);
    const copiesSorted = [...copies].sort((a, b) => (a.serial || 0) - (b.serial || 0));
    const copiesRows = copiesSorted.map(c => {
      const sel = c.uid === selected.uid;
      return `<div class="copy-row" style="${sel ? 'border:1px solid rgba(245,197,66,0.65);' : 'border:1px solid transparent;'}">
        <span>${c.serial != null ? '<b style="color:#fde047">#' + E.formatSerial(c.serial, c.maxSerial) + '</b>' : 'Standard'} ${state.showcase.includes(c.uid) ? '⭐' : ''}</span>
        <div style="display:flex;gap:6px;align-items:center;">
          ${!sel ? `<button class="btn btn-ghost btn-sm" data-action="select-copy" data-uid="${c.uid}">View</button>` : '<span style="font-size:11px;color:var(--gold);font-weight:700;">Selected</span>'}
          <button class="btn btn-ghost btn-sm" data-action="sell-specific" data-uid="${c.uid}">Sell +${fmt(E.cardValue(c))}</button>
        </div>
      </div>`;
    }).join('');

    const insertObj = selected.insert ? D.INSERTS.find(i => i.name === selected.insert) : null;
    const extraLine = selected.maxSerial != null
      ? (selected.maxSerial === 1 ? 'One-of-a-kind — no other copy of this exact edition exists.' : `Serial #${selected.serial} out of ${selected.maxSerial} printed`)
      : (insertObj ? insertObj.tagline : `${p.name} • ${p.club}`);

    openModal(`
      <div class="card-detail-layout">
        <div class="detail-card-col">
          <div class="tilt-wrap">${R.cardHTML(selected)}</div>
          <div class="binder-item-caption">${E.cardLabel(selected)}</div>
        </div>
        <div class="detail-info-col">
          <h2 class="detail-title">${R.esc(p.name)}</h2>
          <div class="detail-sub">${p.flag} ${R.esc(p.nation)} • ${R.esc(p.club)} • ${p.pos} • OVR ${p.rating}</div>
          <div class="detail-tags">${tags.join('')}</div>
          <div class="detail-info-rows">
            <div class="detail-info-row"><span>${serialTxt ? 'Serial Stamp' : 'Edition'}</span><span>${serialTxt ? '#' + serialTxt : 'Unnumbered'}</span></div>
            <div class="detail-info-row"><span>Value (sell price)</span><span style="color:#fde047">🪙 ${fmt(val)} coins</span></div>
            <div class="detail-info-row"><span>Copies owned of this card</span><span>${copies.length}</span></div>
          </div>
          <div class="section-sub" style="margin-bottom:10px;">${R.esc(extraLine)}</div>
          <div class="modal-actions">
            <button class="btn btn-primary" data-action="pin" data-uid="${selected.uid}">${isPinned ? '✓ Pinned to Showcase (unpin)' : '★ Pin to Showcase'}</button>
            <button class="btn btn-ghost" data-action="sell-selected" data-uid="${selected.uid}">Sell Selected (+${fmt(val)})</button>
          </div>
          ${copies.length > 1 ? `
          <div class="copies-box">
            <div class="copies-title">Your ${copies.length} copies (click View to switch serials)</div>
            <div class="copies-list">${copiesRows}</div>
          </div>` : ''}
        </div>
      </div>
    `);
  }

  function sellSpecificCopy(uid, btn) {
    const card = findCardByUid(uid);
    if (!card) return;
    const val = E.cardValue(card);
    const doSell = () => {
      state.cards = state.cards.filter(c => c.uid !== uid);
      state.showcase = state.showcase.filter(u => u !== uid);
      state.coins += val;
      state.lifetime.coinsFromSales = (state.lifetime.coinsFromSales || 0) + val;
      SFX.coin();
      saveState(true);
      toast(`Sold ${D.playerMap[card.playerId].name} for +${fmt(val)} coins.`, 'success');
      updateHeader();
      renderGroupModal();
      if (currentTab === 'binder' && !modalOpen) renderBinder();
    };
    if (val >= 25000 || card.maxSerial === 1) {
      confirmArm(btn, btn.textContent, `Confirm sell for ${fmt(val)}?`, doSell, 3500);
    } else {
      doSell();
    }
  }

  $('modal-body').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const uid = btn.dataset.uid;

    if (action === 'select-copy') {
      if (modalCtx) { modalCtx.selectedUid = uid; renderGroupModal(); }
    } else if (action === 'sell-specific') {
      sellSpecificCopy(uid, btn);
    } else if (action === 'sell-selected') {
      sellSpecificCopy(uid, btn);
    } else if (action === 'pin') {
      const idx = state.showcase.indexOf(uid);
      if (idx >= 0) {
        state.showcase.splice(idx, 1);
        toast('Removed from your Showcase.', 'info');
      } else {
        if (state.showcase.length >= 5) state.showcase.pop();
        state.showcase.unshift(uid);
        toast('Pinned to your Trophy Showcase! ★', 'gold');
      }
      SFX.coin();
      saveState(true);
      renderGroupModal();
      renderStoreIfVisible();
    } else if (action === 'claim-ms') {
      claimMilestone(btn.dataset.id);
    }
  });

  function renderStoreIfVisible() {
    if (currentTab === 'store') renderStore();
  }

  // ---------------- Milestones ----------------
  function milestoneGoalNum(m) { return m.goal === 'ALL_ICONS' ? D.ICONS.length : m.goal; }
  function getMsState(m) {
    const val = m.metric(state);
    const goal = milestoneGoalNum(m);
    const claimed = state.milestonesClaimed.includes(m.id);
    return { val, goal, claimed, ready: !claimed && val >= goal };
  }
  function countReadyMilestones() {
    let n = 0;
    for (const m of D.MILESTONES) if (getMsState(m).ready) n++;
    return n;
  }

  function renderMilestones() {
    const cards = D.MILESTONES.map(m => {
      const s = getMsState(m);
      const pct = Math.min(100, (s.val / s.goal) * 100);
      const cls = s.claimed ? 'ms-claimed' : s.ready ? 'ms-ready' : '';
      return `<div class="milestone-card ${cls}">
        <div class="ms-head">
          <div class="ms-name">${s.claimed ? '✓ ' : ''}${R.esc(m.name)}</div>
          <div class="ms-reward">+${fmt(m.reward)} coins</div>
        </div>
        <div class="ms-desc">${R.esc(m.desc)}</div>
        <div class="ms-bar"><div style="width:${pct}%"></div></div>
        <div class="ms-progress-row">
          <span>${fmt(Math.min(s.val, s.goal))} / ${fmt(s.goal)}</span>
          ${s.claimed ? '<span style="color:var(--green)">Claimed</span>' : s.ready ? `<button class="btn btn-green btn-sm" data-action="claim-ms" data-id="${m.id}">Claim Reward</button>` : '<span>In progress</span>'}
        </div>
      </div>`;
    }).join('');
    $('milestones-grid').innerHTML = cards;
    const claimedCount = state.milestonesClaimed.length;
    $('ms-summary').textContent = `${claimedCount} / ${D.MILESTONES.length} milestones claimed • Unclaimed rewards: ${countReadyMilestones()}`;
  }

  $('milestones-grid').addEventListener('click', e => {
    const btn = e.target.closest('[data-action="claim-ms"]');
    if (btn) claimMilestone(btn.dataset.id);
  });

  function claimMilestone(id) {
    const m = D.MILESTONES.find(x => x.id === id);
    if (!m) return false;
    const s = getMsState(m);
    if (!s.ready) return false;
    state.milestonesClaimed.push(m.id);
    state.coins += m.reward;
    SFX.milestone();
    Confetti.burst(window.innerWidth / 2, 120, 60, Confetti.PALETTES.green);
    toast(`🏆 Milestone unlocked: ${m.name} (+${fmt(m.reward)} coins)!`, 'gold');
    saveState(true);
    updateHeader();
    renderMilestones();
    return true;
  }

  $('btn-claim-all-ms').addEventListener('click', () => {
    let claimed = 0, totalCoins = 0;
    for (const m of D.MILESTONES) {
      if (getMsState(m).ready) {
        state.milestonesClaimed.push(m.id);
        state.coins += m.reward;
        totalCoins += m.reward;
        claimed++;
      }
    }
    if (claimed) {
      SFX.milestone();
      Confetti.burst(window.innerWidth / 2, 120, 80, Confetti.PALETTES.green);
      toast(`Claimed ${claimed} milestone rewards for +${fmt(totalCoins)} coins!`, 'gold');
      saveState(true);
      updateHeader();
      renderMilestones();
    } else {
      toast('No milestone rewards ready to claim yet.', 'info');
    }
  });

  // ---------------- Stats & Save Management ----------------
  function renderStats() {
    const lt = state.lifetime;
    const players = new Set(state.cards.map(c => c.playerId));
    const stats = [
      ['Packs Opened', fmt(state.packsOpened || 0)],
      ['Total Cards Pulled', fmt(lt.totalPulled || state.cards.length)],
      ['Signed Autos Pulled', fmt(lt.auto || 0)],
      ['Relics & Patches Pulled', fmt(lt.relic || 0)],
      ['Numbered Parallels Pulled', fmt(lt.numbered || 0)],
      ['1/1 Cards Pulled', fmt(lt.oneofone || 0)],
      ['Icon / Legend Cards Pulled', fmt(lt.iconPull || 0)],
      ['Coins Earned Selling', fmt(lt.coinsFromSales || 0)],
      ['Unique Players Owned', `${players.size} / ${D.PLAYERS.length}`],
      ['1/1 Editions Discovered', `${Object.keys(state.claimedOneOfOnes).length} / ${D.PLAYERS.length * 3}`]
    ];
    $('lifetime-stats-grid').innerHTML = stats.map(([label, val]) => `
      <div class="stat-box"><div class="stat-box-label">${label}</div><div class="stat-box-val">${val}</div></div>
    `).join('');

    if (!state.bestPulls.length) {
      $('best-pulls-list').innerHTML = '<div style="color:var(--muted);font-size:13px;">Open a pack to start your legacy!</div>';
    } else {
      $('best-pulls-list').innerHTML = state.bestPulls.map((b, i) => {
        const p = D.playerMap[b.playerId];
        if (!p) return '';
        return `<div class="history-item">
          <div class="history-left">
            <span style="font-weight:900;color:var(--gold);width:24px;">#${i + 1}</span>
            <span class="h-dot" style="background:${glowColor(b.glow)}"></span>
            <div>
              <div class="h-name">${p.flag} ${R.esc(p.name)} ${b.serialTxt ? `<span style="color:#fde047;font-family:monospace"> #${b.serialTxt}</span>` : ''}</div>
              <div class="h-label">${R.esc(b.label)} • Score ${b.score}</div>
            </div>
          </div>
          <span class="h-time">${b.time ? timeAgo(b.time) : ''}</span>
        </div>`;
      }).join('');
    }

    $('history-list').innerHTML = state.history.length ? state.history.map(h => {
      const p = D.playerMap[h.playerId];
      if (!p) return '';
      return `<div class="history-item">
        <div class="history-left">
          <span class="h-dot" style="background:${glowColor(h.glow)}"></span>
          <div>
            <div class="h-name">${p.flag} ${R.esc(p.name)}</div>
            <div class="h-label">${R.esc(h.label)}${h.serialTxt ? ' • #' + h.serialTxt : ''}</div>
          </div>
        </div>
        <span class="h-time">${timeAgo(h.time)}</span>
      </div>`;
    }).join('') : '<div style="color:var(--muted);font-size:13px;">Your notable pulls will appear here.</div>';
  }

  $('btn-export-save').addEventListener('click', () => {
    saveState(true);
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pitch-kings-save.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Save file downloaded!', 'success');
  });

  $('btn-copy-save').addEventListener('click', async () => {
    const txt = JSON.stringify(state);
    try {
      await navigator.clipboard.writeText(txt);
      toast('Save JSON copied to clipboard!', 'success');
    } catch (err) {
      openModal(`<h2>Your Save JSON</h2><p class="section-sub">Select all and copy manually:</p><textarea style="width:100%;height:260px;background:#0b1222;color:#e2e8f0;border:1px solid #334155;border-radius:10px;padding:10px;">${R.esc(txt)}</textarea>`);
    }
  });

  $('btn-import-trigger').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.cards) || typeof parsed.coins !== 'number') throw new Error('Invalid save file');
        const hydrated = hydrateState(parsed);
        localStorage.setItem(SAVE_KEY, JSON.stringify(hydrated));
        toast('Save imported! Reloading...', 'success');
        setTimeout(() => location.reload(), 600);
      } catch (err) {
        toast('Could not import save: invalid JSON or save format.', 'error');
      }
      $('import-file').value = '';
    };
    reader.readAsText(file);
  });

  $('btn-reset-save').addEventListener('click', e => {
    const btn = e.currentTarget;
    confirmArm(btn, 'Reset Game', '⚠️ Click again to ERASE everything!', () => {
      try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
      state = E.createInitialState();
      saveState(true);
      binderUI.filter = 'all'; binderUI.search = ''; binderUI.nation = 'all'; binderUI.dupsOnly = false;
      $('binder-search').value = ''; $('binder-nation').value = 'all';
      document.querySelectorAll('#binder-filters .filter-pill').forEach(p => p.classList.toggle('active', p.dataset.filter === 'all'));
      switchTab('store');
      updateHeader();
      toast('Game reset! Fresh 35,000 coins & free rewards are ready.', 'gold');
    }, 5000);
  });

  // ---------------- Help & Roster Modals ----------------
  $('btn-help').addEventListener('click', () => {
    SFX.click();
    const packRows = D.PACKS.map(p => {
      const g = p.guarantees.length
        ? { pro: 'Final card Epic+', elite: 'Final card: Numbered/Relic/Auto/1/1', vault: '1 Auto/Relic + 2 Numbered' }[p.id] || ''
        : '—';
      return `<tr><td><b>${p.name}</b> (${fmt(p.price)} coins, ${p.count} cards)</td><td style="text-align:right">${g}</td></tr>`;
    }).join('');
    openModal(`
      <h2 style="margin-top:0;">⚽ How to Play &amp; Card Types</h2>
      <div class="section-sub" style="margin-bottom:16px;">Open packs, build your binder, complete milestones, and chase the rarest cards in world football.</div>
      <div class="detail-info-rows">
        <div class="detail-info-row"><span>⚪ Player Cards (Base / Holo Rare / Gold Epic)</span><span>Core cards of 165 stars &amp; icons</span></div>
        <div class="detail-info-row"><span>💜 Special Inserts</span><span>12 themed designs: Galáctico, Supernova, Wonderkid &amp; more</span></div>
        <div class="detail-info-row"><span>✍ Signed Autographs</span><span>On-card signature strips. Can also be numbered or patch autos!</span></div>
        <div class="detail-info-row"><span>🔢 Numbered Parallels</span><span>Gold /99, Sapphire /49, Ruby /25, Emerald /10, Amethyst /5</span></div>
        <div class="detail-info-row"><span>🧵 Relics &amp; Patches</span><span>Match-Worn Jersey, 2-Color Patch &amp; Jumbo Patch fabric windows</span></div>
        <div class="detail-info-row"><span>💎 1/1 Black Gold</span><span>True one-of-one! Base 1/1, Signed 1/1, or Patch 1/1 — once pulled, that specific 1/1 is claimed forever in your save</span></div>
      </div>
      <h3>Pack Guarantees</h3>
      <table class="odds-table">${packRows}</table>
      <h3 style="margin-top:18px;">Never run out of coins</h3>
      <p class="section-sub" style="line-height:1.6;">
        • <b>Free Starter Pack</b> every 3 minutes (plus an immediate one when you start!).<br/>
        • <b>Vault Coin Bonus</b>: 15,000 free coins every 12 hours.<br/>
        • <b>Club Bailout</b>: claim 10,000 coins whenever your balance drops below 1,500.<br/>
        • <b>Sell duplicates</b> in the Binder for instant coins, and <b>claim Milestones</b> for huge rewards.<br/>
        • Save progress is stored automatically in your browser on this localhost server.
      </p>
    `);
  });

  let rosterScope = 'all';
  function openRosterModal() {
    const renderList = () => {
      const q = ($('roster-search') ? $('roster-search').value : '').trim().toLowerCase();
      const ownedIds = new Set(state.cards.map(c => c.playerId));
      const list = D.PLAYERS.filter(p => {
        if (rosterScope === 'current' && p.icon) return false;
        if (rosterScope === 'icon' && !p.icon) return false;
        if (q && !(`${p.name} ${p.club} ${p.nation}`.toLowerCase().includes(q))) return false;
        return true;
      });
      $('roster-list').innerHTML = list.map(p => `
        <div style="display:flex;align-items:center;gap:10px;background:rgba(30,41,59,0.55);padding:9px 12px;border-radius:10px;">
          <div style="width:30px;height:34px;flex-shrink:0;">${R.crestSVG(p)}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:800;font-size:13.5px;">${p.flag} ${R.esc(p.name)} ${ownedIds.has(p.id) ? '<span style="color:#4ade80;font-size:11px;">✓ Owned</span>' : ''}</div>
            <div style="font-size:11.5px;color:var(--muted);">${R.esc(p.club)} • ${p.pos}</div>
          </div>
          <div style="font-weight:900;color:var(--gold);font-size:17px;">${p.rating}</div>
        </div>`).join('');
      $('roster-count').textContent = `Showing ${list.length} of ${D.PLAYERS.length} players (${D.CURRENT.length} current stars, ${D.ICONS.length} legends)`;
    };
    openModal(`
      <h2 style="margin-top:0;">🌍 Player Roster</h2>
      <div class="section-sub" style="margin-bottom:12px;" id="roster-count"></div>
      <div class="binder-row" style="margin-bottom:12px;">
        <input id="roster-search" class="search-input" placeholder="Search players, clubs or nations..." />
      </div>
      <div class="filter-pills" id="roster-scope-pills" style="margin-bottom:14px;">
        <button class="filter-pill ${rosterScope === 'all' ? 'active' : ''}" data-scope="all">All (${D.PLAYERS.length})</button>
        <button class="filter-pill ${rosterScope === 'current' ? 'active' : ''}" data-scope="current">Current Stars (${D.CURRENT.length})</button>
        <button class="filter-pill ${rosterScope === 'icon' ? 'active' : ''}" data-scope="icon">Legends (${D.ICONS.length})</button>
      </div>
      <div id="roster-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;max-height:52vh;overflow-y:auto;padding-right:4px;"></div>
    `);
    $('roster-search').addEventListener('input', renderList);
    $('roster-scope-pills').addEventListener('click', e => {
      const b = e.target.closest('[data-scope]');
      if (!b) return;
      rosterScope = b.dataset.scope;
      document.querySelectorAll('#roster-scope-pills .filter-pill').forEach(x => x.classList.toggle('active', x === b));
      renderList();
    });
    renderList();
  }
  $('btn-store-roster').addEventListener('click', () => { SFX.click(); openRosterModal(); });

  // ---------------- Boot ----------------
  renderPackShop();
  initBinderControls();
  updateHeader();
  renderStore();
  saveState(true);
})();
