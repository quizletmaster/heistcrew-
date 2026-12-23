/* ---------- roles, difficulty, daily twists, store ---------- */
const ROLES = [
  { id: 'hacker', name: 'HACKER', col: '#2fe6c8', abil: 'BLACKOUT', cd: 30, does: 'CAMERAS AND LASERS GO DARK FOR 8 SECONDS', sees: 'SEES CAMERAS AND LASERS THROUGH WALLS', perk: 'HACKS LOCKS AND TERMINALS FAST' },
  { id: 'lookout', name: 'LOOKOUT', col: '#ffd23a', abil: 'RUBBER DUCK', cd: 13, does: 'THROW A SQUEAKY DUCK THAT GUARDS GO TO CHECK', sees: 'SEES GUARDS THROUGH WALLS', perk: 'GUARDS TAKE LONGER TO SPOT YOU' },
  { id: 'cracker', name: 'SAFECRACKER', col: '#ff6a5e', abil: 'CONFETTI POP', cd: 32, does: 'DAZES EVERY GUARD CLOSE TO YOU FOR 5 SECONDS', sees: 'SEES LOOT THROUGH WALLS', perk: 'EASIER DIALS ON SAFES AND VAULTS' },
  { id: 'driver', name: 'DRIVER', col: '#7a9bff', abil: 'CALL THE VAN', cd: 16, does: 'THE VAN DRIVES TO THE PICKUP SPOT NEAREST YOU', sees: 'MOVES FASTER THAN ANYONE ELSE', perk: 'CARRIES HALF AS MUCH AGAIN' }
];
const DIFFS = [{ name: 'EASY', det: 0.52, guards: 2, time: 1.2, pay: 1, quota: 0.8, chase: 68, loud: 110, hunt: 0.3, cop: 26, col: '#5be37a' }, { name: 'NORMAL', det: 0.9, guards: 4, time: 1, pay: 1.5, quota: 1, chase: 76, loud: 90, hunt: 0.5, cop: 19, col: '#ffd23a' }, { name: 'HARD', det: 1.25, guards: 6, time: 0.9, pay: 2.2, quota: 1.15, chase: 83, loud: 75, hunt: 0.75, cop: 14, col: '#ff6a5e' }];
const TWISTS = [
  { name: 'NO TWIST', txt: 'A NORMAL NIGHT' }, { name: 'LIGHTS OUT', txt: 'THE POWER IS OUT. BRING YOUR EYES.' }, { name: 'PAYDAY', txt: 'EVERYTHING IS WORTH 40% MORE' },
  { name: 'JUMPY GUARDS', txt: 'GUARDS HEAR TWICE AS FAR' }, { name: 'RUSH JOB', txt: 'LESS TIME, 25% MORE PAY' }, { name: 'LASER SHOW', txt: 'LASERS STAY ON LONGER' }
];
const COMMS = ['GUARD!', 'WAIT', 'GO GO GO', 'HELP ME', 'VAULT OPEN', 'TO THE VAN'];
const ITEMS = [
  { id: 'smoke', tab: 'GEAR', name: 'SMOKE BOMB', cost: 60, use: 1, max: 5, txt: 'PRESS F TO DROP A CLOUD GUARDS CANNOT SEE THROUGH. ONE USE EACH.' },
  { id: 'key', tab: 'GEAR', name: 'CUFF KEY', cost: 90, use: 1, max: 5, txt: 'CAUGHT? HOLD E TO SLIP OUT OF THE CUFFS. ONE USE EACH.' },
  { id: 'shoes', tab: 'GEAR', name: 'SOFT SNEAKERS', cost: 350, txt: 'RUNNING MAKES HALF AS MUCH NOISE. YOURS FOR GOOD.' },
  { id: 'bigbag', tab: 'GEAR', name: 'BIG BAG', cost: 500, txt: 'CARRY 40% MORE LOOT PER TRIP. YOURS FOR GOOD.' },
  { id: 'classic', tab: 'OUTFITS', name: 'NIGHT SHIFT', cost: 0, txt: 'BEANIE, MASK AND A HOODIE IN YOUR ROLE COLOR.' },
  { id: 'tux', tab: 'OUTFITS', name: 'BLACK TIE', cost: 250, txt: 'A SHARP SUIT FOR A SHARP JOB.' },
  { id: 'panda', tab: 'OUTFITS', name: 'PANDA', cost: 400, txt: 'NOBODY SUSPECTS THE PANDA.' },
  { id: 'robot', tab: 'OUTFITS', name: 'ROBOT', cost: 600, txt: 'BEEP. BOOP. BANK.' },
  { id: 'astro', tab: 'OUTFITS', name: 'ASTRONAUT', cost: 800, txt: 'ONE SMALL STEP INTO THE VAULT.' },
  { id: 'gold', tab: 'OUTFITS', name: 'SOLID GOLD', cost: 2000, txt: 'NOT SUBTLE. NOT EVEN A LITTLE.' },
  { id: 'black', tab: 'VANS', name: 'MIDNIGHT VAN', cost: 0, txt: 'PLAIN, QUIET, DEPENDABLE.' },
  { id: 'taco', tab: 'VANS', name: 'TACO TRUCK', cost: 450, txt: 'THE PERFECT COVER. SMELLS GREAT TOO.' },
  { id: 'flame', tab: 'VANS', name: 'HOT FLAMES', cost: 700, txt: 'FLAMES MAKE IT FASTER. PROBABLY.' }
];
const OUTFITS = ITEMS.filter(i => i.tab === 'OUTFITS').map(i => i.id), VANS = ITEMS.filter(i => i.tab === 'VANS').map(i => i.id);
const owns = id => !!SAVE.own[id] || (ITEMS.find(i => i.id === id) || {}).cost === 0;

/* ---------- loot ----------  weight fills your bag; a normal bag holds 60 */
const LOOT = { $: { n: 'CASH', lo: 1600, hi: 3400, w: 6, t: 0.5 }, J: { n: 'TREASURE', lo: 5000, hi: 9000, w: 11, t: 1.1 }, S: { n: 'SAFE', lo: 6500, hi: 12000, w: 14, t: 0 }, G: { n: 'GOLD', lo: 8000, hi: 11000, w: 22, t: 0.8 } };

/* ---------- maps ----------
   Rooms are [x, y, w, h, floor, light 0-1, light colour, rows of things, doors]. x,y,w,h is the inside; walls go around it.
   Things: $ cash  J treasure  S safe  G gold  K possible keycard spot  T terminal  H hiding locker  L laser
           a-f guard route points (one letter per guard)  n desk  k counter  r tall shelf  t card table  s slot machine
           u sofa  p plant  i statue  z crate  x glass case  m cash machine  w vending machine  v server rack
   Doors: side letter (n e s w) + offset + type. + normal, E electronic lock, V vault. */
const WARM = '#ffd9a0', COOL = '#a8c8ff', PINK = '#ff7ad8', GOLD = '#ffe08a', WHITE = '#e8f0ff', TEAL = '#7affe0', RED = '#ff8a7a';
const MAPS = [
  {
    id: 'bank', name: 'MAPLE ST. SAVINGS', stars: 1, blurb: 'A SMALL TOWN BANK. A GREAT FIRST JOB.', W: 46, H: 31, time: 240, sign: ['SAVINGS', '#7dff9a', 14.5, 22],
    wall: ['#3b4a6b', '#8a7f9e', '#5d5478'], rooms: [
      [5, 4, 8, 3, 'K', .8, WARM, ['wnn  p H', '', '$     a'], 's3+'],
      [14, 4, 6, 3, 'O', .45, WARM, ['r r rH', '', 'K   z$'], 's2+'],
      [21, 4, 14, 3, 'V', 1, GOLD, ['G G S GG S G G', '', ' G          G'], 's6V'],
      [5, 8, 30, 2, 'C', .55, WARM, ['  b   p            L      L  b', 'p             a    L      L   '], 'e0+'],
      [5, 11, 20, 4, 'C', .6, COOL, ['nn  nn     nn   nn H', '$       d    $     $', '', 'd                  '], 'n9+ s0+'],
      [26, 11, 9, 4, 'O', .7, COOL, ['T  p  vvH', '', ' nn   K', '     c  '], 'n2E'],
      [5, 16, 20, 6, 'M', .85, WARM, ['', '  a             a  p', 'p   uu       uu', '', ' i     e        e  i', 'mm                m'], 's9+ s10+'],
      [26, 16, 9, 6, 'W', .7, WARM, ['r  J  rr', '', '  nn$   ', ' c     S', '      c ', 'p  uu  H'], 'w3+']
    ], put: [[7, 15, 'kkkkkkkkkkkkkkkk'], [7, 22, '%%%%'], [19, 22, '%%%%'], [29, 22, '%%%']],
    cams: [[31, 10, 's'], [16, 10, 's'], [30, 7, 's']], vans: [[17, 27], [40, 9]], lamps: [[8, 24], [24, 24], [37, 5], [37, 18], [4, 1], [20, 1]]
  },
  {
    id: 'casino', name: 'LUCKY LOBSTER CASINO', stars: 2, blurb: 'BRIGHT LIGHTS, BUSY FLOOR, FAT VAULT.', W: 59, H: 36, time: 260, sign: ['LUCKY LOBSTER', '#ff5fa8', 21.5, 27],
    wall: ['#4a2f5e', '#7a3f78', '#4f2858'], rooms: [
      [8, 7, 12, 7, 'W', .6, PINK, ['rr rr rr rr', '', 'kkkkkkkk  $', '        a', ' u  u  u   ', '', 'p    a    H'], 's5+ w3+'],
      [21, 7, 15, 7, 'C', .5, PINK, ['  J   ii   J', '', ' uu uu  uu uu', '', ' uu uu  uu uu', 'e            e', 'H             p'], 's7+ w3+'],
      [8, 15, 28, 12, 'R', .8, GOLD, ['p                          p', ' ss ss ss      b      ss ss', '        $                 ', ' ss ss ss   tt   tt   ss ss', 'b                $        b', '            tt   tt', ' ss ss ss             ss ss', '    $                      ', ' ss ss ss   tt   tt   ss ss', '            c       c', 'p                         p', 'H   mm              mm    '], 's13+ s14+'],
      [37, 15, 13, 6, 'R', .55, PINK, ['H uu   uu   p', '', ' d  tt    d J', '    tt', '', 'S  uu   uu  $'], 'w2+'],
      [37, 22, 13, 5, 'O', .8, COOL, ['nn nn nn nn S', '$  $  $', '', ' c        c', 'T  zz   zz  H'], 'w2E'],
      [37, 11, 13, 3, 'K', .6, WARM, ['w   L    L  p', '  d L    L', 'K   L    L  H'], 'w1E s9+ e1+'],
      [37, 6, 13, 4, 'V', 1, GOLD, ['G G G S G G G', '', '', 'G  J     J  G'], 's5V']
    ], put: [[10, 27, '%%%%%'], [27, 27, '%%%%%'], [50, 17, '|%%%']],
    cams: [[14, 14, 's'], [30, 14, 's'], [44, 10, 's'], [43, 21, 's'], [7, 21, 'e']], vans: [[22, 32], [55, 12], [3, 11]], lamps: [[12, 28], [32, 28], [47, 28], [53, 6], [3, 5], [3, 20], [54, 20]]
  },
  {
    id: 'museum', name: 'MUSEUM OF SHINY THINGS', stars: 3, blurb: 'LASERS, STATUES, AND ONE VERY OLD LIZARD.', W: 60, H: 39, time: 270, sign: ['MUSEUM', '#ffe08a', 29.5, 30],
    wall: ['#3a4258', '#a89a86', '#6e6458'], rooms: [
      [24, 14, 12, 16, 'M', .8, WHITE, ['LLLLLLLLLLLL', 'a          a', '', 'i          i', '', '', '', 'i          i', '', '', '', 'i          i', '', '', ' a        a', 'p          p'], 's5+ s6+'],
      [6, 20, 17, 10, 'W', .55, WARM, ['J  J  J    J  J J', '', 'b               b', '    uu     uu', '        x', '        $', '    uu     uu', 'b               b', '', 'H  J    J    J  p'], 'e4+'],
      [37, 20, 17, 10, 'M', .5, TEAL, ['H  L         L  p', '   L  x J x  L', 'c  L         L  c', '   LLLLLLLLLLL', '', '  x J x   x J x', '', 'c               c', '  J  x  $  x  J', 'p               H'], 'w4+'],
      [6, 9, 17, 10, 'O', .5, GOLD, ['i  x J x   x J x', '', ' d            d', 'i   zz      zz  i', '', '', '    J   i   J', '', ' d            d', 'H i         i  p'], 'e6+ s8+ w4+'],
      [37, 9, 17, 10, 'C', .5, RED, ['i i   i i i i i H', '', ' e           e', '   x J x x J x', '', '', '   x x x x $ x', '', ' e           e', 'p i i i  i i i i'], 'w6+ s8+'],
      [24, 5, 12, 8, 'V', 1, GOLD, ['G  J    J  G', '', '   S    S', 'G          G', '     JJ', 'G          G', '', '  G      G'], 's5V'],
      [15, 5, 8, 3, 'O', .8, COOL, ['Tvv nn H', '     f', '  K  '], 's3E'],
      [37, 5, 10, 3, 'O', .4, WARM, ['zz r r r H', '', 'K zz   $'], 's4+ e1+']
    ], put: [[26, 30, '%%'], [32, 30, '%%'], [9, 30, '%%%'], [16, 30, '%%%'], [41, 30, '%%%'], [48, 30, '%%%']], dino: [30, 21],
    cams: [[33, 13, 's'], [11, 19, 's'], [43, 19, 's'], [10, 8, 's'], [48, 8, 's']], vans: [[31, 35], [53, 4], [2, 15]], lamps: [[24, 32], [37, 32], [10, 32], [50, 32], [50, 6], [2, 8], [2, 22]]
  },
  {
    id: 'tower', name: 'BYTE TOWER', stars: 4, blurb: 'GLASS WALLS AND CAMERAS EVERYWHERE.', W: 58, H: 41, time: 280, sign: ['BYTE', '#5fd0ff', 27.5, 34],
    wall: ['#2c3e5c', '#6f8fb0', '#41597a'], rooms: [
      [12, 12, 32, 15, 'C', .5, COOL, ['a                              a', '', '  p                          p', '', '', '', '', 'b                              b', '', '', '', '', '  p                          p', '', 'a       H             H        a'], ''],
      [18, 16, 9, 7, 'O', .6, TEAL, ['vv v  vv', '       L', 'vv vv  L', '     c L', 'vv vv  L', '       L', 'T     vv'], 'n4E', 1],
      [28, 16, 10, 7, 'V', 1, GOLD, ['G G S G G', '', '', '    J  J  ', '', '', 'G G S G G'], 'w3V', 1],
      [6, 6, 10, 5, 'C', .6, WARM, ['nn    nnH', '$      $', '', ' nn   nn', 'p'], 's4+ n4+'],
      [17, 6, 10, 5, 'C', .6, COOL, ['nn nn nn', '  d  $  d', '', 'nn nn nn', '         K'], 's4+'],
      [28, 6, 10, 5, 'C', .6, COOL, ['r r r r  H', '', ' tt  tt', ' tt  tt $', 'p'], 's4+'],
      [39, 6, 11, 5, 'W', .7, WARM, ['  J  J  r r', '', '  nn     S', '   $  d', 'p uu   uu H'], 's4+'],
      [6, 12, 5, 7, 'C', .5, COOL, ['p', '', ' tt', ' tt$', ' tt', '', 'H'], 'e3+'],
      [6, 20, 5, 7, 'K', .8, WARM, ['w w H', '', '', ' tt', '', 'K', 'p   $'], 'e3+'],
      [45, 12, 5, 7, 'C', .5, COOL, ['r r r', '', '    $', ' nn', '', '', 'H   p'], 'w3+'],
      [45, 20, 5, 7, 'O', .8, COOL, ['T vv', '', '', ' nn', '   d', 'K', 'H  z'], 'w3E'],
      [20, 28, 16, 6, 'M', .9, WHITE, ['p              p', '  e          e', ' uu   kkkk  uu', '', '  e          e', 'p              p'], 's7+ s8+ n7+ n8+'],
      [6, 28, 13, 6, 'O', .4, WARM, ['r r r r', 'r r r r   $', '', 'r r r r  zz', 'r r r r  zz', '    $     H'], 'n8+'],
      [37, 28, 13, 6, 'W', .7, GOLD, ['J  r r  r J', '', '    nn   f', 'S   $', '         f', 'p uu   uu H'], 'n4E e2+']
    ], put: [[7, 11, '%%'], [12, 11, '%%%'], [18, 11, '%%'], [23, 11, '%%%'], [29, 11, '%%'], [34, 11, '%%%'], [40, 11, '%%'], [45, 11, '%%%'], [11, 13, '|%'], [11, 17, '|%'], [44, 13, '|%'], [44, 17, '|%'], [21, 34, '%%%%%'], [30, 34, '%%%%%']],
    cams: [[20, 11, 's'], [37, 11, 's'], [16, 27, 'n'], [39, 27, 'n'], [30, 15, 'n'], [24, 23, 's'], [25, 27, 's']], vans: [[29, 37], [54, 30], [10, 2]], lamps: [[18, 36], [40, 36], [52, 24], [52, 35], [16, 3], [30, 3], [3, 20]]
  },
  {
    id: 'reserve', name: 'THE GOLD RESERVE', stars: 5, blurb: 'TWO VAULTS. NOBODY HAS EVER PULLED IT OFF.', W: 65, H: 41, time: 300, sign: ['GOLD RESERVE', '#ffd23a', 31.5, 34],
    wall: ['#4a4436', '#9a8a60', '#66593a'], rooms: [
      [22, 28, 20, 6, 'M', .9, GOLD, ['p  i    i   i   i  p', '', ' a                a', '   uu          uu', '', 'i   a          a   i'], 's9+ s10+'],
      [22, 22, 20, 5, 'O', .7, WHITE, ['H  nn    L     nn  p', '     L       L', '  b  L       L   b', '     L       L', '$  zz    L       zz'], 's10E'],
      [6, 22, 15, 12, 'K', .6, WARM, ['H H H H     w w', '', ' uu   uu    c', '', ' uu   uu    $', '', 'c', '', ' tt   tt   tt', ' tt   tt   tt', '         c', '$   K        p'], 'e3+ e8+ w6+'],
      [43, 22, 15, 12, 'O', .5, COOL, ['zz  zz  zz    H', 'zz  zz  zz', '', '  d          d', '', 'zz    zz    zz', 'zz    zz    $', '', '  d          d', '', 'zz  zz   zz  K', 'zz $zz   zz   H'], 'w3+ w8+ e6+'],
      [6, 18, 52, 3, 'C', .45, RED, ['H        L       L       L   p     L         L     H', ' e       L       L   b   L         L    b    L    e', 'p        L       L       L         L         L     p'], ''],
      [6, 12, 10, 5, 'O', .8, COOL, ['T vv vv  H', '', ' nn   nn', '   f    ', 'K        f'], 's5E'],
      [17, 10, 12, 7, 'O', .7, '#ff9a50', ['zz  J   J zz', '', '   ii   ii', 'c          c', '   ii   ii', '', 'H    $     p'], 's5+'],
      [30, 6, 16, 11, 'V', 1, GOLD, ['GG GG GG  GG GG', '', 'S              S', '   GG      GG', '', '       JJ', '', '   GG      GG', '', '', 'S     L   L    S'], 's7V'],
      [47, 10, 11, 7, 'W', .7, WARM, ['r r J r r J', '', '  nn   nn', ' $   d   $', '', 'S       d', 'p uu   uu H'], 's5+'],
      [17, 4, 12, 5, 'V', .9, TEAL, ['J J  J  J J', '', 'S          S', '', 'J J      J J'], 's5V']
    ], put: [[24, 34, '%%%%%'], [35, 34, '%%%%%'], [13, 21, '+'], [50, 21, '+'], [31, 21, '+']],
    cams: [[26, 21, 's'], [37, 21, 's'], [15, 17, 's'], [44, 17, 's'], [28, 27, 's'], [48, 21, 's'], [38, 5, 's']], vans: [[32, 37], [61, 28], [2, 27]], lamps: [[20, 36], [45, 36], [60, 20], [60, 35], [2, 20], [2, 35], [10, 8], [50, 6]]
  },
  {
    // A train at speed. Rooms are carriages; "decks" are open walkways outside them; everything else is thin air.
    id: 'train', name: 'THE SNOWCAP EXPRESS', stars: 4, blurb: 'IT DOES NOT STOP. MIND THE TUNNELS ON THE CATWALK.', W: 94, H: 23, time: 270, sign: ['SNOWCAP EXPRESS', '#7ae0ff', 30, 13], train: 1,
    wall: ['#8a2f42', '#c2ccde', '#4e1a28'], spawn: [4, 10], cops: [4, 9],
    decks: [[3, 7, 3, 8, 'P'], [19, 8, 1, 6, 'P'], [36, 8, 1, 6, 'P'], [53, 8, 1, 6, 'P'], [66, 8, 1, 5, 'P'], [3, 14, 62, 1, 'Y']],
    cars: [[6, 18], [20, 35], [37, 52], [54, 65], [67, 82]], loco: 83,
    rooms: [
      [7, 6, 11, 7, 'W', .8, WARM, ['r  nn  uu H', '', '  a      b', '', ' tt     $', ' tt   a', 'p  $   b  w'], 'w3+ e3+ s5+'],
      [21, 6, 14, 7, 'C', .75, GOLD, ['tt J tt J  rrH', '', 'uu  uu  uu   $', ' c          c', '', 'uu  uu  uu  kk', 'tt  tt  tt   p'], 'w3+ e3+ s11+'],
      [38, 10, 14, 3, 'C', .6, WARM, ['   d       d  ', ' b          b', 'p        uu  p'], 'w1+ e1+ s6+'],
      [38, 6, 4, 3, 'W', .55, WARM, ['H  u', '', '$  u'], 's1+', 1],
      [43, 6, 4, 3, 'W', .55, WARM, ['S  u', '   u', '  $'], 's1+', 1],
      [48, 6, 4, 3, 'W', .55, WARM, ['J  H', 'u', 'u  $'], 's1+', 1],
      [55, 6, 10, 7, 'O', .75, COOL, ['Tvv  rrr H', '      L', '  e   L', '      L  K', 'zz    L', ' f    L zz', '  $   L zz'], 'w5E s4E e3+'],
      [68, 6, 14, 7, 'V', 1, GOLD, ['GG GG  GG GG S', '', '     JJ      G', '', '     JJ      G', '', 'GG GG  GG GG S'], 'w3V']
    ],
    put: [[8, 5, '%%%'], [13, 5, '%%%'], [22, 5, '%'], [26, 5, '%%'], [39, 5, '%%'], [44, 5, '%%'], [8, 13, '%%%'], [14, 13, '%%'], [22, 13, '%%%'], [27, 13, '%%%'], [39, 13, '%%%'], [47, 13, '%%%']],
    cams: [[31, 5, 's'], [46, 9, 's'], [58, 5, 's'], [63, 5, 's'], [75, 5, 's']], vans: [[8, 16], [36, 16], [61, 16]], lamps: [], bulbs: [[4, 8], [19, 10], [36, 10], [53, 10], [66, 9], [12, 14], [32, 14], [44, 14], [59, 14]]
  }
];
