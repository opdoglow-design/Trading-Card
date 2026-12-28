# ⚽ Pitch Kings — Football Card Vault Simulator

A browser-based football (soccer) trading card pack-opening game that runs **localhost-only**.

## Run it

```bash
cd /public/football-cards
node server.js
# or: npm start
```

Open **http://localhost:3000** in your browser.

To use a different port: `PORT=8080 node server.js` (macOS/Linux) or `$env:PORT=8080; node server.js` (PowerShell).

The server binds only to loopback (`127.0.0.1` and `::1`), so it is **not exposed to your LAN/Wi-Fi network**.

## What's inside

- **165 players across 43 nations**: 131 current world stars (Messi, Ronaldo, Mbappé, Haaland, Bellingham, Vinícius Jr, Lamine Yamal, Salah, Kane, Saka, Musiala, Wirtz, Kvaratskhelia, Osimhen, Son, Kubo, Pulisic, Davies…) + **34 legends** (Pelé, Maradona, Cruyff, Zidane, Ronaldinho, Ronaldo Nazário, Henry, Maldini, Buffon…).
- **All card types & combos**:
  - Base Player Cards, Holo Rares, Gold Epics
  - **Special Inserts**: Galáctico, Supernova, Wonderkid, Maestro, Ballon d'Or, Iconic Moment, Dynasty, Street King, Centurion, Treble Winner, Samba Gold, Platinum Club
  - **Signed Autographs** with unique generated signature art
  - **Numbered Parallels**: Gold `/99`, Sapphire `/49`, Ruby `/25`, Emerald `/10`, Amethyst `/5` (with real serial stamps `#07/25`)
  - **Relics & Patches**: Match-Worn Jersey, 2-Color Patch, Jumbo Patch fabric swatches in club kit patterns
  - **1/1 Black Gold**: Base 1/1, Signed 1/1, and Patch 1/1 — tracked per player so each specific 1/1 edition you pull is unique in your save
  - Combo chase cards: **Signed Numbered Autos**, **Auto Patch Relics**, **Numbered Special Inserts**, **1/1 Autographs**, **1/1 Patch Autos**
- **4 pack types**: Starter Pack, Pro Pack (guaranteed Epic+), Elite Pack (guaranteed Hit slot), Vault Hobby Box (guaranteed Auto or Relic + 2 Numbered parallels).
- Pack-rip animation, 3D card flips with rarity auras & confetti, synthesized Web Audio sound effects (no external audio files).
- **Binder** with filters (Player, Special, Signed, Numbered, Relic, 1/1, Legends), search, nation filter, sorting, 3D tilt cards, individual serial inspection, and duplicate selling.
- **Coin economy**: starting 35,000 coins, free pack every 3 minutes, 15,000-coin bonus every 12 hours, bailout grant, milestone rewards.
- **Auto-save** in `localStorage`, plus export/import `.json` save backups in **Stats & Save**.
