/* =========================================================
   PITCH KINGS — Data: Clubs, Players, Icons, Inserts, Packs
   ========================================================= */
(function (root) {
  'use strict';

  // club: [primaryColor, secondaryColor, crestBg, shortCode, pattern]
  // pattern: 'solid' | 'stripes' | 'halves'
  const CLUBS_RAW = {
    'Arsenal': ['#ef0107', '#ffffff', '#9f0308', 'ARS', 'solid'],
    'Aston Villa': ['#670e36', '#95bfe5', '#670e36', 'AVL', 'solid'],
    'Brighton': ['#0057b8', '#ffffff', '#0057b8', 'BHA', 'stripes'],
    'Chelsea': ['#034694', '#ffffff', '#034694', 'CHE', 'solid'],
    'Crystal Palace': ['#1b458f', '#c4122e', '#1b458f', 'CRY', 'stripes'],
    'Everton': ['#003399', '#ffffff', '#003399', 'EVE', 'solid'],
    'Fulham': ['#ffffff', '#000000', '#111111', 'FUL', 'solid'],
    'Liverpool': ['#c8102e', '#f6eb61', '#c8102e', 'LIV', 'solid'],
    'Manchester City': ['#6cabdd', '#ffffff', '#6cabdd', 'MCI', 'solid'],
    'Manchester United': ['#da291c', '#fbe122', '#da291c', 'MUN', 'solid'],
    'Newcastle United': ['#241f20', '#ffffff', '#241f20', 'NEW', 'stripes'],
    'Nottingham Forest': ['#dd0000', '#ffffff', '#dd0000', 'NFO', 'solid'],
    'Tottenham Hotspur': ['#ffffff', '#132257', '#132257', 'TOT', 'solid'],
    'West Ham United': ['#7a263a', '#1bb1e7', '#7a263a', 'WHU', 'solid'],
    'Wolverhampton': ['#fdb913', '#231f20', '#231f20', 'WOL', 'solid'],
    'Brentford': ['#e30613', '#ffffff', '#e30613', 'BRE', 'stripes'],
    'Leicester City': ['#003090', '#fdba12', '#003090', 'LEI', 'solid'],

    'Real Madrid': ['#ffffff', '#febe10', '#00529f', 'RMA', 'solid'],
    'Barcelona': ['#a50044', '#004d98', '#004d98', 'BAR', 'stripes'],
    'Atletico Madrid': ['#cb3524', '#ffffff', '#cb3524', 'ATM', 'stripes'],
    'Athletic Club': ['#ee2523', '#ffffff', '#ee2523', 'ATH', 'stripes'],
    'Real Sociedad': ['#0067b1', '#ffffff', '#0067b1', 'RSO', 'stripes'],
    'Villarreal': ['#ffe667', '#005187', '#ffe667', 'VIL', 'solid'],
    'Real Betis': ['#0bb363', '#ffffff', '#0bb363', 'BET', 'stripes'],

    'Inter Milan': ['#0068a8', '#111111', '#0068a8', 'INT', 'stripes'],
    'AC Milan': ['#fb090b', '#111111', '#fb090b', 'MIL', 'stripes'],
    'Juventus': ['#ffffff', '#111111', '#111111', 'JUV', 'stripes'],
    'Napoli': ['#12a0d7', '#003c82', '#12a0d7', 'NAP', 'solid'],
    'Atalanta': ['#00579d', '#111111', '#00579d', 'ATA', 'stripes'],
    'AS Roma': ['#8e1f2f', '#f0bc42', '#8e1f2f', 'ROM', 'solid'],

    'Bayern Munich': ['#dc052d', '#ffffff', '#0066b2', 'BAY', 'solid'],
    'Bayer Leverkusen': ['#e32221', '#111111', '#e32221', 'B04', 'solid'],
    'Borussia Dortmund': ['#fde100', '#111111', '#111111', 'BVB', 'solid'],
    'RB Leipzig': ['#dd0741', '#ffffff', '#001f5b', 'RBL', 'solid'],

    'Paris Saint-Germain': ['#004170', '#da291c', '#004170', 'PSG', 'solid'],
    'Monaco': ['#e51b22', '#ffffff', '#e51b22', 'MON', 'halves'],
    'Marseille': ['#2faee0', '#ffffff', '#2faee0', 'OM', 'solid'],
    'Lille': ['#e01e13', '#1c2b4a', '#e01e13', 'LIL', 'solid'],

    'Galatasaray': ['#a90432', '#fdb912', '#a90432', 'GAL', 'halves'],
    'Fenerbahce': ['#ffed00', '#003366', '#003366', 'FEN', 'stripes'],
    'Benfica': ['#e83030', '#ffffff', '#e83030', 'BEN', 'solid'],
    'Porto': ['#003c91', '#ffffff', '#003c91', 'POR', 'stripes'],
    'Sporting CP': ['#008057', '#ffffff', '#008057', 'SCP', 'stripes'],
    'Ajax': ['#d2122e', '#ffffff', '#d2122e', 'AJA', 'solid'],
    'PSV': ['#ee2737', '#ffffff', '#ee2737', 'PSV', 'stripes'],

    'Al Nassr': ['#ffcc00', '#1b49a4', '#1b49a4', 'NAS', 'solid'],
    'Al Hilal': ['#0044aa', '#ffffff', '#0044aa', 'HIL', 'solid'],
    'Al Ahli': ['#0b7a3e', '#ffffff', '#0b7a3e', 'AHL', 'solid'],
    'Al Ittihad': ['#f7d117', '#111111', '#111111', 'ITT', 'stripes'],

    'Inter Miami': ['#f7b5cd', '#231f20', '#f7b5cd', 'MIA', 'solid'],
    'LAFC': ['#1b1b1b', '#c39e6d', '#1b1b1b', 'LFC', 'solid'],
    'Atlanta United': ['#a29061', '#111111', '#111111', 'ATL', 'stripes'],
    'Santos': ['#ffffff', '#111111', '#111111', 'SAN', 'stripes'],
    'Flamengo': ['#c52613', '#111111', '#c52613', 'FLA', 'stripes'],
    'Palmeiras': ['#006437', '#ffffff', '#006437', 'PAL', 'solid'],
    'León': ['#006633', '#ffffff', '#006633', 'LEO', 'solid'],
    'Lens': ['#ffcd00', '#d6001c', '#d6001c', 'RCL', 'stripes'],
    'Dynamo Moscow': ['#003b8e', '#ffffff', '#003b8e', 'DYN', 'solid']
  };

  const CLUBS = {};
  for (const [name, v] of Object.entries(CLUBS_RAW)) {
    CLUBS[name] = { name, c1: v[0], c2: v[1], crest: v[2], short: v[3], pattern: v[4] };
  }

  // [id, name, club, nation, flag, pos, rating, num, look(optional)]
  // look: [skinIdx 0..6, hairHex, style, beard(0/1)]
  const CURRENT_RAW = [
    // Argentina
    ['messi', 'Lionel Messi', 'Inter Miami', 'Argentina', '🇦🇷', 'RW', 89, 10, [1, '#4a2c18', 'short', 1]],
    ['lautaro', 'Lautaro Martínez', 'Inter Milan', 'Argentina', '🇦🇷', 'ST', 89, 10, [1, '#141414', 'short', 1]],
    ['julian', 'Julián Álvarez', 'Atletico Madrid', 'Argentina', '🇦🇷', 'ST', 87, 19, [1, '#3a2416', 'curly', 1]],
    ['enzo', 'Enzo Fernández', 'Chelsea', 'Argentina', '🇦🇷', 'CM', 85, 8, [1, '#5b3b23', 'short', 0]],
    ['macallister', 'Alexis Mac Allister', 'Liverpool', 'Argentina', '🇦🇷', 'CM', 86, 10, [1, '#8a4b24', 'short', 1]],
    ['romero', 'Cristian Romero', 'Tottenham Hotspur', 'Argentina', '🇦🇷', 'CB', 86, 17, [2, '#141414', 'short', 1]],
    ['lisandro', 'Lisandro Martínez', 'Manchester United', 'Argentina', '🇦🇷', 'CB', 84, 6, [2, '#1b1410', 'long', 1]],
    ['emi', 'Emiliano Martínez', 'Aston Villa', 'Argentina', '🇦🇷', 'GK', 87, 23, [1, '#2b1d12', 'short', 1]],
    ['depaul', 'Rodrigo De Paul', 'Inter Miami', 'Argentina', '🇦🇷', 'CM', 83, 7, [1, '#1b1410', 'bun', 1]],

    // Portugal
    ['ronaldo', 'Cristiano Ronaldo', 'Al Nassr', 'Portugal', '🇵🇹', 'ST', 86, 7, [1, '#17120e', 'slick', 0]],
    ['bruno', 'Bruno Fernandes', 'Manchester United', 'Portugal', '🇵🇹', 'CAM', 88, 8, [1, '#23170f', 'short', 1]],
    ['bernardo', 'Bernardo Silva', 'Manchester City', 'Portugal', '🇵🇹', 'RW', 88, 20, [2, '#1b1410', 'curly', 1]],
    ['leao', 'Rafael Leão', 'AC Milan', 'Portugal', '🇵🇹', 'LW', 86, 10, [4, '#111111', 'fade', 0]],
    ['ruben', 'Rúben Dias', 'Manchester City', 'Portugal', '🇵🇹', 'CB', 88, 4, [1, '#1b1410', 'short', 1]],
    ['vitinha', 'Vitinha', 'Paris Saint-Germain', 'Portugal', '🇵🇹', 'CM', 88, 17, [1, '#1b1410', 'curly', 1]],
    ['neves', 'João Neves', 'Paris Saint-Germain', 'Portugal', '🇵🇹', 'CM', 86, 87, [1, '#3a2416', 'curly', 0]],
    ['nmendes', 'Nuno Mendes', 'Paris Saint-Germain', 'Portugal', '🇵🇹', 'LB', 87, 25, [4, '#111111', 'fade', 0]],

    // France
    ['mbappe', 'Kylian Mbappé', 'Real Madrid', 'France', '🇫🇷', 'ST', 91, 9, [4, '#111111', 'fade', 0]],
    ['dembele', 'Ousmane Dembélé', 'Paris Saint-Germain', 'France', '🇫🇷', 'RW', 90, 10, [5, '#111111', 'curly', 1]],
    ['griezmann', 'Antoine Griezmann', 'Atletico Madrid', 'France', '🇫🇷', 'ST', 87, 7, [0, '#b78b4d', 'slick', 1]],
    ['saliba', 'William Saliba', 'Arsenal', 'France', '🇫🇷', 'CB', 88, 2, [5, '#111111', 'buzz', 1]],
    ['tchouameni', 'Aurélien Tchouaméni', 'Real Madrid', 'France', '🇫🇷', 'CDM', 86, 14, [5, '#111111', 'fade', 1]],
    ['camavinga', 'Eduardo Camavinga', 'Real Madrid', 'France', '🇫🇷', 'CM', 85, 6, [5, '#111111', 'curly', 0]],
    ['maignan', 'Mike Maignan', 'AC Milan', 'France', '🇫🇷', 'GK', 87, 16, [5, '#111111', 'bald', 1]],
    ['theo', 'Theo Hernández', 'Al Hilal', 'France', '🇫🇷', 'LB', 86, 19, [1, '#3b2415', 'short', 1]],
    ['olise', 'Michael Olise', 'Bayern Munich', 'France', '🇫🇷', 'RW', 88, 17, [2, '#3b2b1f', 'afro', 0]],
    ['doue', 'Désiré Doué', 'Paris Saint-Germain', 'France', '🇫🇷', 'LW', 85, 14, [4, '#111111', 'curly', 0]],

    // England
    ['bellingham', 'Jude Bellingham', 'Real Madrid', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'CAM', 90, 5, [4, '#111111', 'fade', 0]],
    ['kane', 'Harry Kane', 'Bayern Munich', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'ST', 90, 9, [0, '#5c3a1e', 'short', 1]],
    ['saka', 'Bukayo Saka', 'Arsenal', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'RW', 88, 7, [5, '#111111', 'buzz', 0]],
    ['foden', 'Phil Foden', 'Manchester City', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'CAM', 87, 47, [0, '#5b4024', 'fade', 0]],
    ['palmer', 'Cole Palmer', 'Chelsea', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'CAM', 89, 20, [0, '#7c542e', 'short', 0]],
    ['rice', 'Declan Rice', 'Arsenal', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'CDM', 87, 41, [0, '#5b3b23', 'short', 1]],
    ['trent', 'Trent Alexander-Arnold', 'Real Madrid', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'RB', 87, 12, [2, '#1b1410', 'fade', 0]],
    ['rashford', 'Marcus Rashford', 'Barcelona', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'LW', 84, 14, [3, '#111111', 'short', 1]],
    ['mainoo', 'Kobbie Mainoo', 'Manchester United', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'CM', 82, 37, [4, '#111111', 'curly', 0]],

    // Norway
    ['haaland', 'Erling Haaland', 'Manchester City', 'Norway', '🇳🇴', 'ST', 91, 9, [0, '#e6c878', 'bun', 1]],
    ['odegaard', 'Martin Ødegaard', 'Arsenal', 'Norway', '🇳🇴', 'CAM', 88, 8, [0, '#a87c48', 'short', 1]],
    ['sorloth', 'Alexander Sørloth', 'Atletico Madrid', 'Norway', '🇳🇴', 'ST', 84, 9, [0, '#7c542e', 'short', 1]],

    // Brazil
    ['vini', 'Vinícius Júnior', 'Real Madrid', 'Brazil', '🇧🇷', 'LW', 90, 7, [5, '#111111', 'fade', 0]],
    ['rodrygo', 'Rodrygo', 'Real Madrid', 'Brazil', '🇧🇷', 'RW', 86, 11, [3, '#111111', 'curly', 0]],
    ['raphinha', 'Raphinha', 'Barcelona', 'Brazil', '🇧🇷', 'RW', 89, 11, [3, '#1b1410', 'fade', 1]],
    ['endrick', 'Endrick', 'Real Madrid', 'Brazil', '🇧🇷', 'ST', 82, 16, [4, '#111111', 'buzz', 0]],
    ['brunog', 'Bruno Guimarães', 'Newcastle United', 'Brazil', '🇧🇷', 'CM', 86, 39, [2, '#2b1d12', 'short', 1]],
    ['martinelli', 'Gabriel Martinelli', 'Arsenal', 'Brazil', '🇧🇷', 'LW', 85, 11, [2, '#1b1410', 'curly', 0]],
    ['alisson', 'Alisson Becker', 'Liverpool', 'Brazil', '🇧🇷', 'GK', 89, 1, [1, '#3a2416', 'short', 1]],
    ['neymar', 'Neymar Jr', 'Santos', 'Brazil', '🇧🇷', 'LW', 86, 10, [2, '#d8b878', 'curly', 1]],
    ['marquinhos', 'Marquinhos', 'Paris Saint-Germain', 'Brazil', '🇧🇷', 'CB', 86, 5, [3, '#111111', 'short', 1]],
    ['estevao', 'Estêvão', 'Chelsea', 'Brazil', '🇧🇷', 'RW', 82, 41, [3, '#111111', 'curly', 0]],

    // Spain
    ['yamal', 'Lamine Yamal', 'Barcelona', 'Spain', '🇪🇸', 'RW', 89, 10, [2, '#1b1410', 'curly', 0]],
    ['pedri', 'Pedri', 'Barcelona', 'Spain', '🇪🇸', 'CM', 88, 8, [1, '#2b1d12', 'curly', 0]],
    ['gavi', 'Gavi', 'Barcelona', 'Spain', '🇪🇸', 'CM', 84, 6, [1, '#3a2416', 'curly', 0]],
    ['rodri', 'Rodri', 'Manchester City', 'Spain', '🇪🇸', 'CDM', 91, 16, [1, '#23170f', 'short', 1]],
    ['nico', 'Nico Williams', 'Athletic Club', 'Spain', '🇪🇸', 'LW', 87, 10, [3, '#111111', 'short', 0]],
    ['olmo', 'Dani Olmo', 'Barcelona', 'Spain', '🇪🇸', 'CAM', 85, 20, [1, '#4a2c18', 'short', 1]],
    ['cubarsi', 'Pau Cubarsí', 'Barcelona', 'Spain', '🇪🇸', 'CB', 84, 5, [1, '#2b1d12', 'short', 0]],
    ['fabian', 'Fabián Ruiz', 'Paris Saint-Germain', 'Spain', '🇪🇸', 'CM', 86, 8, [1, '#2b1d12', 'short', 1]],

    // Africa
    ['salah', 'Mohamed Salah', 'Liverpool', 'Egypt', '🇪🇬', 'RW', 89, 11, [2, '#1b1410', 'afro', 1]],
    ['marmoush', 'Omar Marmoush', 'Manchester City', 'Egypt', '🇪🇬', 'ST', 85, 7, [2, '#1b1410', 'curly', 1]],
    ['hakimi', 'Achraf Hakimi', 'Paris Saint-Germain', 'Morocco', '🇲🇦', 'RB', 88, 2, [2, '#1b1410', 'curly', 1]],
    ['brahim', 'Brahim Díaz', 'Real Madrid', 'Morocco', '🇲🇦', 'CAM', 84, 21, [2, '#1b1410', 'curly', 1]],
    ['bono', 'Yassine Bounou', 'Al Hilal', 'Morocco', '🇲🇦', 'GK', 85, 1, [2, '#1b1410', 'short', 1]],
    ['osimhen', 'Victor Osimhen', 'Galatasaray', 'Nigeria', '🇳🇬', 'ST', 88, 9, [6, '#111111', 'fade', 1]],
    ['lookman', 'Ademola Lookman', 'Atalanta', 'Nigeria', '🇳🇬', 'LW', 85, 11, [5, '#111111', 'curly', 1]],
    ['mane', 'Sadio Mané', 'Al Nassr', 'Senegal', '🇸🇳', 'LW', 85, 10, [6, '#111111', 'fade', 1]],
    ['koulibaly', 'Kalidou Koulibaly', 'Al Hilal', 'Senegal', '🇸🇳', 'CB', 85, 3, [6, '#111111', 'buzz', 1]],
    ['kudus', 'Mohammed Kudus', 'Tottenham Hotspur', 'Ghana', '🇬🇭', 'RW', 84, 20, [5, '#111111', 'short', 0]],
    ['amad', 'Amad Diallo', 'Manchester United', 'Ivory Coast', '🇨🇮', 'RW', 83, 16, [5, '#111111', 'curly', 0]],
    ['mbeumo', 'Bryan Mbeumo', 'Manchester United', 'Cameroon', '🇨🇲', 'RW', 84, 19, [5, '#111111', 'buzz', 1]],
    ['mahrez', 'Riyad Mahrez', 'Al Ahli', 'Algeria', '🇩🇿', 'RW', 85, 7, [2, '#1b1410', 'short', 1]],
    ['wissa', 'Yoane Wissa', 'Newcastle United', 'DR Congo', '🇨🇩', 'ST', 83, 9, [6, '#111111', 'curly', 1]],

    // Netherlands & Belgium
    ['vvd', 'Virgil van Dijk', 'Liverpool', 'Netherlands', '🇳🇱', 'CB', 88, 4, [3, '#1b1410', 'bun', 1]],
    ['gakpo', 'Cody Gakpo', 'Liverpool', 'Netherlands', '🇳🇱', 'LW', 86, 18, [3, '#111111', 'short', 1]],
    ['dejong', 'Frenkie de Jong', 'Barcelona', 'Netherlands', '🇳🇱', 'CM', 87, 21, [0, '#c99b56', 'short', 0]],
    ['xavi_simons', 'Xavi Simons', 'Tottenham Hotspur', 'Netherlands', '🇳🇱', 'CAM', 84, 7, [3, '#111111', 'curly', 0]],
    ['dumfries', 'Denzel Dumfries', 'Inter Milan', 'Netherlands', '🇳🇱', 'RB', 84, 2, [5, '#111111', 'buzz', 1]],
    ['kdb', 'Kevin De Bruyne', 'Napoli', 'Belgium', '🇧🇪', 'CAM', 90, 7, [0, '#b54e28', 'short', 1]],
    ['courtois', 'Thibaut Courtois', 'Real Madrid', 'Belgium', '🇧🇪', 'GK', 89, 1, [0, '#5b3b23', 'short', 1]],
    ['doku', 'Jérémy Doku', 'Manchester City', 'Belgium', '🇧🇪', 'RW', 85, 11, [5, '#111111', 'afro', 0]],

    // Italy
    ['donnarumma', 'Gianluigi Donnarumma', 'Manchester City', 'Italy', '🇮🇹', 'GK', 89, 25, [1, '#1b1410', 'curly', 1]],
    ['barella', 'Nicolò Barella', 'Inter Milan', 'Italy', '🇮🇹', 'CM', 87, 23, [1, '#23170f', 'short', 1]],
    ['bastoni', 'Alessandro Bastoni', 'Inter Milan', 'Italy', '🇮🇹', 'CB', 86, 95, [1, '#23170f', 'short', 1]],
    ['dimarco', 'Federico Dimarco', 'Inter Milan', 'Italy', '🇮🇹', 'LB', 85, 32, [1, '#23170f', 'short', 1]],
    ['tonali', 'Sandro Tonali', 'Newcastle United', 'Italy', '🇮🇹', 'CM', 85, 8, [1, '#23170f', 'short', 1]],
    ['calafiori', 'Riccardo Calafiori', 'Arsenal', 'Italy', '🇮🇹', 'CB', 83, 33, [1, '#23170f', 'curly', 1]],
    ['chiesa', 'Federico Chiesa', 'Liverpool', 'Italy', '🇮🇹', 'RW', 84, 14, [1, '#3a2416', 'short', 1]],

    // Germany
    ['musiala', 'Jamal Musiala', 'Bayern Munich', 'Germany', '🇩🇪', 'CAM', 88, 42, [2, '#1b1410', 'curly', 0]],
    ['wirtz', 'Florian Wirtz', 'Liverpool', 'Germany', '🇩🇪', 'CAM', 89, 7, [0, '#5b3b23', 'short', 1]],
    ['kimmich', 'Joshua Kimmich', 'Bayern Munich', 'Germany', '🇩🇪', 'CM', 88, 6, [0, '#6b4728', 'short', 1]],
    ['neuer', 'Manuel Neuer', 'Bayern Munich', 'Germany', '🇩🇪', 'GK', 87, 1, [0, '#7c542e', 'short', 1]],
    ['havertz', 'Kai Havertz', 'Arsenal', 'Germany', '🇩🇪', 'ST', 84, 29, [0, '#3a2416', 'short', 1]],
    ['rudiger', 'Antonio Rüdiger', 'Real Madrid', 'Germany', '🇩🇪', 'CB', 86, 22, [6, '#111111', 'buzz', 1]],
    ['adeyemi', 'Karim Adeyemi', 'Borussia Dortmund', 'Germany', '🇩🇪', 'LW', 83, 27, [3, '#111111', 'curly', 0]],

    // Croatia / Balkans
    ['modric', 'Luka Modrić', 'AC Milan', 'Croatia', '🇭🇷', 'CM', 86, 14, [0, '#b98f52', 'long', 0]],
    ['gvardiol', 'Joško Gvardiol', 'Manchester City', 'Croatia', '🇭🇷', 'CB', 85, 24, [0, '#5b3b23', 'curly', 1]],
    ['vlahovic', 'Dušan Vlahović', 'Juventus', 'Serbia', '🇷🇸', 'ST', 84, 9, [1, '#23170f', 'short', 0]],
    ['sesko', 'Benjamin Šeško', 'Manchester United', 'Slovenia', '🇸🇮', 'ST', 84, 30, [0, '#7c542e', 'short', 0]],
    ['oblak', 'Jan Oblak', 'Atletico Madrid', 'Slovenia', '🇸🇮', 'GK', 88, 13, [0, '#6b4728', 'short', 1]],

    // Nordics / Turkey / Caucasus / Poland
    ['isak', 'Alexander Isak', 'Liverpool', 'Sweden', '🇸🇪', 'ST', 88, 9, [3, '#111111', 'fade', 1]],
    ['gyokeres', 'Viktor Gyökeres', 'Arsenal', 'Sweden', '🇸🇪', 'ST', 87, 14, [0, '#a87c48', 'short', 1]],
    ['hojlund', 'Rasmus Højlund', 'Napoli', 'Denmark', '🇩🇰', 'ST', 82, 9, [0, '#8a5f30', 'short', 0]],
    ['guler', 'Arda Güler', 'Real Madrid', 'Türkiye', '🇹🇷', 'CAM', 85, 15, [1, '#23170f', 'short', 0]],
    ['calhanoglu', 'Hakan Çalhanoğlu', 'Inter Milan', 'Türkiye', '🇹🇷', 'CDM', 86, 20, [1, '#1b1410', 'short', 1]],
    ['kvara', 'Khvicha Kvaratskhelia', 'Paris Saint-Germain', 'Georgia', '🇬🇪', 'LW', 87, 7, [1, '#1b1410', 'curly', 1]],
    ['alaba', 'David Alaba', 'Real Madrid', 'Austria', '🇦🇹', 'CB', 85, 4, [4, '#111111', 'short', 1]],
    ['lewandowski', 'Robert Lewandowski', 'Barcelona', 'Poland', '🇵🇱', 'ST', 88, 9, [0, '#6b4728', 'short', 1]],

    // Asia
    ['son', 'Son Heung-min', 'LAFC', 'South Korea', '🇰🇷', 'LW', 86, 7, [1, '#141414', 'slick', 0]],
    ['kim', 'Kim Min-jae', 'Bayern Munich', 'South Korea', '🇰🇷', 'CB', 86, 3, [1, '#141414', 'short', 0]],
    ['lee', 'Lee Kang-in', 'Paris Saint-Germain', 'South Korea', '🇰🇷', 'CAM', 83, 19, [1, '#141414', 'short', 0]],
    ['kubo', 'Takefusa Kubo', 'Real Sociedad', 'Japan', '🇯🇵', 'RW', 84, 14, [1, '#141414', 'short', 0]],
    ['mitoma', 'Kaoru Mitoma', 'Brighton', 'Japan', '🇯🇵', 'LW', 83, 22, [1, '#141414', 'buzz', 0]],
    ['kamada', 'Daichi Kamada', 'Crystal Palace', 'Japan', '🇯🇵', 'CAM', 82, 18, [1, '#141414', 'short', 0]],
    ['aldawsari', 'Salem Al-Dawsari', 'Al Hilal', 'Saudi Arabia', '🇸🇦', 'LW', 83, 29, [2, '#141414', 'short', 1]],

    // Concacaf
    ['pulisic', 'Christian Pulisic', 'AC Milan', 'United States', '🇺🇸', 'RW', 86, 11, [0, '#5b3b23', 'short', 0]],
    ['mckennie', 'Weston McKennie', 'Juventus', 'United States', '🇺🇸', 'CM', 83, 16, [4, '#111111', 'short', 1]],
    ['balogun', 'Folarin Balogun', 'Monaco', 'United States', '🇺🇸', 'ST', 82, 9, [4, '#111111', 'fade', 0]],
    ['davies', 'Alphonso Davies', 'Bayern Munich', 'Canada', '🇨🇦', 'LB', 85, 19, [6, '#111111', 'curly', 0]],
    ['jdavid', 'Jonathan David', 'Juventus', 'Canada', '🇨🇦', 'ST', 84, 10, [5, '#111111', 'buzz', 0]],
    ['santi', 'Santiago Giménez', 'AC Milan', 'Mexico', '🇲🇽', 'ST', 83, 7, [2, '#1b1410', 'short', 1]],
    ['lozano', 'Hirving Lozano', 'PSV', 'Mexico', '🇲🇽', 'RW', 83, 11, [2, '#1b1410', 'short', 1]],
    ['edson', 'Edson Álvarez', 'Fenerbahce', 'Mexico', '🇲🇽', 'CDM', 82, 4, [2, '#141414', 'short', 1]],

    // South America (other)
    ['valverde', 'Federico Valverde', 'Real Madrid', 'Uruguay', '🇺🇾', 'CM', 88, 8, [1, '#23170f', 'short', 0]],
    ['darwin', 'Darwin Núñez', 'Al Hilal', 'Uruguay', '🇺🇾', 'ST', 84, 9, [2, '#1b1410', 'short', 1]],
    ['araujo', 'Ronald Araújo', 'Barcelona', 'Uruguay', '🇺🇾', 'CB', 86, 4, [3, '#111111', 'buzz', 1]],
    ['luisdiaz', 'Luis Díaz', 'Bayern Munich', 'Colombia', '🇨🇴', 'LW', 86, 14, [3, '#111111', 'afro', 0]],
    ['james', 'James Rodríguez', 'León', 'Colombia', '🇨🇴', 'CAM', 82, 10, [1, '#23170f', 'short', 1]],
    ['caicedo', 'Moisés Caicedo', 'Chelsea', 'Ecuador', '🇪🇨', 'CDM', 87, 25, [4, '#111111', 'buzz', 1]],
    ['hincapie', 'Piero Hincapié', 'Arsenal', 'Ecuador', '🇪🇨', 'CB', 84, 3, [2, '#141414', 'short', 1]],
    ['pais', 'Kendry Páez', 'Chelsea', 'Ecuador', '🇪🇨', 'CAM', 78, 45, [2, '#141414', 'curly', 0]],

    // Oceania
    ['cwood', 'Chris Wood', 'Nottingham Forest', 'New Zealand', '🇳🇿', 'ST', 82, 9, [0, '#6b4728', 'short', 1]],
    ['mryan', 'Mat Ryan', 'Lens', 'Australia', '🇦🇺', 'GK', 81, 1, [0, '#5b3b23', 'short', 1]]
  ];

  // Legends / Icons
  const ICONS_RAW = [
    ['pele', 'Pelé', 'Santos', 'Brazil', '🇧🇷', 'ST', 98, 10, [4, '#111111', 'short', 0]],
    ['maradona', 'Diego Maradona', 'Napoli', 'Argentina', '🇦🇷', 'CAM', 97, 10, [2, '#141414', 'curly', 1]],
    ['cruyff', 'Johan Cruyff', 'Ajax', 'Netherlands', '🇳🇱', 'ST', 96, 14, [0, '#8a4b24', 'long', 0]],
    ['beckenbauer', 'Franz Beckenbauer', 'Bayern Munich', 'Germany', '🇩🇪', 'CB', 96, 5, [0, '#a87c48', 'short', 0]],
    ['zidane', 'Zinedine Zidane', 'Real Madrid', 'France', '🇫🇷', 'CAM', 96, 5, [1, '#23170f', 'bald', 0]],
    ['ronaldinho', 'Ronaldinho', 'Barcelona', 'Brazil', '🇧🇷', 'LW', 96, 10, [4, '#111111', 'long', 0]],
    ['r9', 'Ronaldo Nazário', 'Real Madrid', 'Brazil', '🇧🇷', 'ST', 97, 9, [3, '#111111', 'buzz', 0]],
    ['henry', 'Thierry Henry', 'Arsenal', 'France', '🇫🇷', 'ST', 94, 14, [5, '#111111', 'bald', 1]],
    ['maldini', 'Paolo Maldini', 'AC Milan', 'Italy', '🇮🇹', 'CB', 95, 3, [1, '#1b1410', 'slick', 0]],
    ['iniesta', 'Andrés Iniesta', 'Barcelona', 'Spain', '🇪🇸', 'CM', 93, 8, [0, '#a86f32', 'bald', 1]],
    ['xavi', 'Xavi Hernández', 'Barcelona', 'Spain', '🇪🇸', 'CM', 93, 6, [1, '#1b1410', 'short', 1]],
    ['buffon', 'Gianluigi Buffon', 'Juventus', 'Italy', '🇮🇹', 'GK', 94, 1, [1, '#23170f', 'short', 1]],
    ['casillas', 'Iker Casillas', 'Real Madrid', 'Spain', '🇪🇸', 'GK', 92, 1, [1, '#23170f', 'short', 1]],
    ['yashin', 'Lev Yashin', 'Dynamo Moscow', 'Russia', '🇷🇺', 'GK', 95, 1, [0, '#1b1410', 'short', 0]],
    ['zlatan', 'Zlatan Ibrahimović', 'AC Milan', 'Sweden', '🇸🇪', 'ST', 93, 11, [1, '#3a2416', 'long', 1]],
    ['kaka', 'Kaká', 'AC Milan', 'Brazil', '🇧🇷', 'CAM', 94, 22, [1, '#23170f', 'short', 1]],
    ['bale', 'Gareth Bale', 'Real Madrid', 'Wales', '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'RW', 92, 11, [0, '#5b3b23', 'bun', 1]],
    ['beckham', 'David Beckham', 'Manchester United', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'RW', 93, 7, [0, '#a87c48', 'slick', 0]],
    ['rooney', 'Wayne Rooney', 'Manchester United', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'ST', 92, 10, [0, '#7c4a24', 'short', 1]],
    ['gerrard', 'Steven Gerrard', 'Liverpool', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'CM', 92, 8, [0, '#6b4728', 'short', 1]],
    ['lampard', 'Frank Lampard', 'Chelsea', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'CM', 92, 8, [0, '#5b3b23', 'short', 0]],
    ['drogba', 'Didier Drogba', 'Chelsea', 'Ivory Coast', '🇨🇮', 'ST', 91, 11, [6, '#111111', 'buzz', 1]],
    ['etoo', "Samuel Eto'o", 'Barcelona', 'Cameroon', '🇨🇲', 'ST', 92, 9, [6, '#111111', 'short', 0]],
    ['rcarlos', 'Roberto Carlos', 'Real Madrid', 'Brazil', '🇧🇷', 'LB', 92, 6, [4, '#111111', 'buzz', 0]],
    ['cafu', 'Cafu', 'AC Milan', 'Brazil', '🇧🇷', 'RB', 93, 2, [4, '#111111', 'buzz', 1]],
    ['sramos', 'Sergio Ramos', 'Real Madrid', 'Spain', '🇪🇸', 'CB', 92, 4, [1, '#23170f', 'long', 1]],
    ['puyol', 'Carles Puyol', 'Barcelona', 'Spain', '🇪🇸', 'CB', 92, 5, [1, '#5b3b23', 'long', 1]],
    ['vanbasten', 'Marco van Basten', 'AC Milan', 'Netherlands', '🇳🇱', 'ST', 94, 9, [0, '#6b4728', 'short', 0]],
    ['bergkamp', 'Dennis Bergkamp', 'Arsenal', 'Netherlands', '🇳🇱', 'ST', 92, 10, [0, '#8a4b24', 'short', 0]],
    ['eusebio', 'Eusébio', 'Benfica', 'Portugal', '🇵🇹', 'ST', 94, 13, [4, '#111111', 'short', 0]],
    ['platini', 'Michel Platini', 'Juventus', 'France', '🇫🇷', 'CAM', 94, 10, [1, '#23170f', 'slick', 0]],
    ['baggio', 'Roberto Baggio', 'Juventus', 'Italy', '🇮🇹', 'CAM', 93, 10, [1, '#23170f', 'long', 0]],
    ['puskas', 'Ferenc Puskás', 'Real Madrid', 'Hungary', '🇭🇺', 'ST', 95, 10, [1, '#23170f', 'slick', 0]],
    ['rivaldo', 'Rivaldo', 'Barcelona', 'Brazil', '🇧🇷', 'LW', 92, 11, [4, '#111111', 'short', 1]]
  ];

  function buildPlayer(raw, isIcon) {
    const [id, name, club, nation, flag, pos, rating, num, look] = raw;
    return { id, name, club, nation, flag, pos, rating, num, icon: isIcon, look: look || null };
  }

  const PLAYERS = [
    ...CURRENT_RAW.map(r => buildPlayer(r, false)),
    ...ICONS_RAW.map(r => buildPlayer(r, true))
  ];

  // Special inserts — unique themed artwork
  const INSERTS = [
    { name: 'Galáctico', colors: ['#0b1d51', '#f5c542', '#3b82f6'], motif: 'star', tagline: 'Only the chosen few shine among galaxies' },
    { name: 'Supernova', colors: ['#2e1065', '#f97316', '#ec4899'], motif: 'burst', tagline: 'An explosive force of nature' },
    { name: 'Wonderkid', colors: ['#042f2e', '#22d3ee', '#a3e635'], motif: 'bolt', tagline: 'The next generational talent' },
    { name: 'Maestro', colors: ['#2e1065', '#c084fc', '#fbbf24'], motif: 'crown', tagline: 'Conductor of the beautiful game' },
    { name: "Ballon d'Or", colors: ['#1a1305', '#f7d358', '#fff3b0'], motif: 'trophy', tagline: 'Football’s ultimate individual honour' },
    { name: 'Iconic Moment', colors: ['#450a0a', '#ef4444', '#fef3c7'], motif: 'flame', tagline: 'A memory etched into history forever' },
    { name: 'Dynasty', colors: ['#022c22', '#10b981', '#fcd34d'], motif: 'crown', tagline: 'Built to dominate an era' },
    { name: 'Street King', colors: ['#18181b', '#fb923c', '#f43f5e'], motif: 'bolt', tagline: 'From concrete cages to the world stage' },
    { name: 'Centurion', colors: ['#450a0a', '#dc2626', '#eab308'], motif: 'shield', tagline: 'A century of battles won' },
    { name: 'Treble Winner', colors: ['#0f172a', '#38bdf8', '#facc15'], motif: 'trophy', tagline: 'Three crowns. One legendary season.' },
    { name: 'Samba Gold', colors: ['#064e3b', '#facc15', '#16a34a'], motif: 'star', tagline: 'Joy, rhythm and pure Brazilian magic' },
    { name: 'Platinum Club', colors: ['#0f172a', '#e2e8f0', '#7dd3fc'], motif: 'diamond', tagline: 'Reserved for the world’s elite' }
  ];

  const PARALLELS = {
    standard: { name: 'Base', maxSerial: null, c1: '#94a3b8', c2: '#475569' },
    holo: { name: 'Silver Holo', maxSerial: null, c1: '#7dd3fc', c2: '#2563eb' },
    gold: { name: 'Gold Holo', maxSerial: null, c1: '#fde047', c2: '#b45309' },
    gold99: { name: 'Gold', maxSerial: 99, c1: '#fcd34d', c2: '#92400e' },
    sapphire49: { name: 'Sapphire', maxSerial: 49, c1: '#60a5fa', c2: '#1e3a8a' },
    ruby25: { name: 'Ruby', maxSerial: 25, c1: '#f87171', c2: '#991b1b' },
    emerald10: { name: 'Emerald', maxSerial: 10, c1: '#34d399', c2: '#065f46' },
    amethyst5: { name: 'Amethyst', maxSerial: 5, c1: '#c084fc', c2: '#581c87' },
    blackgold: { name: 'Black Gold', maxSerial: 1, c1: '#f7d358', c2: '#111111' }
  };

  const NUM_PARALLEL_POOL = [
    ['gold99', 58],
    ['sapphire49', 25],
    ['ruby25', 11],
    ['emerald10', 4.5],
    ['amethyst5', 1.5]
  ];

  const AUTO_NUM_POOL = [
    ['sapphire49', 42],
    ['ruby25', 33],
    ['emerald10', 17],
    ['amethyst5', 8]
  ];

  const PACKS = [
    {
      id: 'starter',
      name: 'Starter Pack',
      subtitle: 'Grassroots Series',
      price: 1500,
      count: 5,
      badge: '5 Cards',
      accent: ['#64748b', '#e2e8f0'],
      tagline: 'Five cards per pack with a chance at any hit in the game.',
      weights: { base: 5400, rare: 2600, epic: 1050, special: 550, numbered: 250, relic: 100, auto: 48, oneofone: 2 },
      guarantees: []
    },
    {
      id: 'pro',
      name: 'Pro Pack',
      subtitle: 'Continental Series',
      price: 4500,
      count: 6,
      badge: 'Guaranteed Epic+',
      accent: ['#1d4ed8', '#93c5fd'],
      tagline: 'Six cards. The final card is a guaranteed Epic, Special, or better.',
      weights: { base: 4200, rare: 3000, epic: 1500, special: 750, numbered: 350, relic: 120, auto: 75, oneofone: 5 },
      guarantees: ['epicPlusSlot']
    },
    {
      id: 'elite',
      name: 'Elite Pack',
      subtitle: 'Champions Series',
      price: 10000,
      count: 6,
      badge: 'Guaranteed Hit',
      accent: ['#7e22ce', '#f0abfc'],
      tagline: 'Six cards. Your final card is a guaranteed Numbered, Relic, Auto, or 1/1 hit.',
      weights: { base: 2400, rare: 3200, epic: 2100, special: 1250, numbered: 700, relic: 220, auto: 120, oneofone: 10 },
      guarantees: ['hitSlot']
    },
    {
      id: 'vault',
      name: 'Vault Hobby Box',
      subtitle: 'Museum Collection',
      price: 25000,
      count: 10,
      badge: '1 Auto/Relic + 2 Numbered',
      accent: ['#b45309', '#fde047'],
      tagline: 'Ten cards. 1 guaranteed Signed Auto or Relic + 2 guaranteed Numbered parallels.',
      weights: { base: 1600, rare: 2800, epic: 2400, special: 1750, numbered: 950, relic: 300, auto: 190, oneofone: 10 },
      guarantees: ['autoRelicSlot', 'twoNumbered']
    }
  ];

  // Special slot odds (for pack guarantee slots)
  const HIT_SLOT_WEIGHTS = { numbered: 4500, relic: 2800, auto: 2500, oneofone: 200 };
  const AUTO_RELIC_WEIGHTS = { auto: 5600, relic: 4400 };
  const EPIC_PLUS_SLOT_WEIGHTS = { epic: 5600, special: 2400, numbered: 1400, relic: 400, auto: 190, oneofone: 10 };

  const SKIN_TONES = ['#f7d6bd', '#ecc09c', '#d7a17b', '#b98058', '#925b3d', '#6b4029', '#4a2a1b'];

  const MILESTONES = [
    { id: 'first_pack', name: 'First Rip', desc: 'Open your first pack', reward: 2000, goal: 1, metric: s => s.packsOpened },
    { id: 'pack_25', name: 'Pack Enthusiast', desc: 'Open 25 packs', reward: 10000, goal: 25, metric: s => s.packsOpened },
    { id: 'pack_100', name: 'Vault Tycoon', desc: 'Open 100 packs', reward: 40000, goal: 100, metric: s => s.packsOpened },
    { id: 'first_auto', name: 'Signed, Sealed…', desc: 'Pull your first Signed Autograph card', reward: 8000, goal: 1, metric: s => s.lifetime.auto || 0 },
    { id: 'auto_10', name: 'Ink Collector', desc: 'Pull 10 Signed Autograph cards', reward: 35000, goal: 10, metric: s => s.lifetime.auto || 0 },
    { id: 'first_relic', name: 'Relic Hunter', desc: 'Pull your first Jersey or Patch Relic', reward: 6000, goal: 1, metric: s => s.lifetime.relic || 0 },
    { id: 'relic_15', name: 'Kit Room Curator', desc: 'Pull 15 Relic cards', reward: 30000, goal: 15, metric: s => s.lifetime.relic || 0 },
    { id: 'first_num', name: 'Serial Numbered', desc: 'Pull your first Numbered card (/99 or lower)', reward: 3000, goal: 1, metric: s => s.lifetime.numbered || 0 },
    { id: 'low_serial', name: 'Low Number Club', desc: 'Pull a card numbered /10, /5, or 1/1', reward: 25000, goal: 1, metric: s => s.lifetime.lowSerial || 0 },
    { id: 'one_of_one', name: 'ONE OF ONE', desc: 'Pull a true 1/1 card', reward: 100000, goal: 1, metric: s => s.lifetime.oneofone || 0 },
    { id: 'special_5', name: 'Insert Artist', desc: 'Own 5 different Special Insert designs (unique players)', reward: 10000, goal: 5, metric: s => uniqueCount(s, c => c.baseTier === 'special', c => c.insert + '|' + c.playerId) },
    { id: 'icon_1', name: 'Meet a Legend', desc: 'Pull any Icon / Legend card', reward: 8000, goal: 1, metric: s => s.lifetime.iconPull || 0 },
    { id: 'icon_10', name: 'Hall of Fame', desc: 'Own 10 different Icons / Legends (any card type)', reward: 50000, goal: 10, metric: s => uniquePlayersOwned(s, p => p.icon) },
    { id: 'nations_15', name: 'World Tour', desc: 'Own cards from players of 15 different nations', reward: 15000, goal: 15, metric: s => uniqueNationsOwned(s) },
    { id: 'players_50', name: 'Rising Collector', desc: 'Own 50 different players (any card type)', reward: 12000, goal: 50, metric: s => uniquePlayersOwned(s) },
    { id: 'players_100', name: 'Elite Binder', desc: 'Own 100 different players (any card type)', reward: 35000, goal: 100, metric: s => uniquePlayersOwned(s) },
    { id: 'icon_full', name: 'Immortals Complete', desc: 'Own at least 1 card of every Icon / Legend', reward: 250000, goal: 'ALL_ICONS', metric: s => uniquePlayersOwned(s, p => p.icon) }
  ];

  function uniquePlayersOwned(s, filter) {
    const seen = new Set();
    for (const c of s.cards) {
      if (!filter || filter(GAME_DATA.playerMap[c.playerId])) seen.add(c.playerId);
    }
    return seen.size;
  }
  function uniqueNationsOwned(s) {
    const seen = new Set();
    for (const c of s.cards) {
      const p = GAME_DATA.playerMap[c.playerId];
      if (p) seen.add(p.nation);
    }
    return seen.size;
  }
  function uniqueCount(s, filterFn, keyFn) {
    const seen = new Set();
    for (const c of s.cards) if (filterFn(c)) seen.add(keyFn(c));
    return seen.size;
  }

  const GAME_DATA = {
    CLUBS,
    PLAYERS,
    CURRENT: PLAYERS.filter(p => !p.icon),
    ICONS: PLAYERS.filter(p => p.icon),
    playerMap: Object.fromEntries(PLAYERS.map(p => [p.id, p])),
    INSERTS,
    PARALLELS,
    NUM_PARALLEL_POOL,
    AUTO_NUM_POOL,
    PACKS,
    HIT_SLOT_WEIGHTS,
    AUTO_RELIC_WEIGHTS,
    EPIC_PLUS_SLOT_WEIGHTS,
    SKIN_TONES,
    MILESTONES
  };

  root.GAME_DATA = GAME_DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = GAME_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
