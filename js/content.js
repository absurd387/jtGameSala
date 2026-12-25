// Content: tweak shops, prices, gear, enemies and kids here.
window.CONTENT = {
  dash: false, // hidden for now to keep the controls simple; true brings back the button, the Shift key and the help text
  mall: false, // chapter one stays outdoors; true opens the doors of Thiso Mall
  weapons: {
    stick:   { n: 'Bamboo stick', vn: 'Gậy tre', dmg: 14, range: 66, arc: 1.9, rate: .36, kb: 190 },
    bat:     { n: 'Baseball bat', vn: 'Gậy bóng chày', dmg: 23, range: 68, arc: 2.0, rate: .4, kb: 380 },
    cleaver: { n: 'Kitchen cleaver', vn: 'Dao phay', dmg: 20, range: 58, arc: 1.8, rate: .22, kb: 120 },
    pole:    { n: 'Shoulder pole', vn: 'Đòn gánh', dmg: 27, range: 98, arc: 2.9, rate: .48, kb: 320 },
    machete: { n: 'Garden machete', vn: 'Dao phát', dmg: 38, range: 82, arc: 2.2, rate: .32, kb: 230 },
  },
  // Food: hp / en restored, buff = [name, seconds]
  food: {
    banhmi:  { n: 'Bánh mì thịt', i: '🥖', d: '+45 health, +30 energy', p: 15, hp: 45, en: 30 },
    cafe:    { n: 'Cà phê sữa đá', i: '🥤', d: 'Full energy, fast feet for 40s', p: 12, en: 999, buff: ['speed', 40] },
    trasua:  { n: 'Trà sữa', i: '🧋', d: '+25 health, energy refills faster for 60s', p: 14, hp: 25, buff: ['focus', 60] },
    pho:     { n: 'Phở bò', i: '🍜', d: 'Full health, slow healing for 45s', p: 30, hp: 999, en: 50, buff: ['regen', 45] },
    comtam:  { n: 'Cơm tấm', i: '🍛', d: '+80 health, stronger hits for 40s', p: 32, hp: 80, buff: ['rage', 40] },
    bunca:   { n: 'Bún cá', i: '🍲', d: 'Full health, slow healing for 45s', p: 30, hp: 999, en: 50, buff: ['regen', 45] },
    double:  { n: 'Double phin', i: '☕', d: 'Full energy, energy refills faster for 90s', p: 18, en: 999, buff: ['focus', 90] },
    grill:   { n: 'Grilled plate', i: '🍽️', d: 'Full health, stronger hits for 40s', p: 40, hp: 999, buff: ['rage', 40] },
    aid:     { n: 'First aid kit', i: '🩹', d: 'Full health', p: 22, hp: 999 },
    sushi:   { n: 'Sushi platter', i: '🍣', d: '+90 health, slow healing for 45s', p: 36, hp: 90, buff: ['regen', 45] },
    matcha:  { n: 'Iced matcha', i: '🍵', d: 'Full energy, energy refills faster for 60s', p: 15, en: 999, buff: ['focus', 60] },
    coconut: { n: 'Dừa tươi', i: '🥥', d: '+30 health, +60 energy', p: 10, hp: 30, en: 60 },
  },
  // Order in which shop buildings claim a plot. Chosen by trial so each lands as near its real address as possible.
  plots: 'starbucks trungnguyen acb highlands_2 familymart cubes vpbank xedap familymart_2 ecoffee shinhan ncb runhub sacombank highlands_3 familymart_3 seven besocafe lahaye everyhalf highlands_4 highlands bunca tuna vietcombank pharmacity banhmi highlands_5 vietinbank'.split(' '),
  // Coins in a bank stay yours when you fall. All branches share one account.
  banks: {
    sacombank: { n: 'Sacombank', c: '#2c6db5' }, vietcombank: { n: 'Vietcombank', c: '#0c7a43' }, vietinbank: { n: 'VietinBank', c: '#2c5a9c' },
    acb: { n: 'ACB', c: '#2b4f9c' }, shinhan: { n: 'Shinhan Bank', c: '#2f55b5' }, vpbank: { n: 'VPBank', c: '#2f8f5a' }, ncb: { n: 'NCB', c: '#a5332f' },
  },
  gear: {
    shoes:  { n: 'Running shoes', i: '👟', d: 'Move 12% faster, always', p: 60 },
    gloves: { n: 'Riding gloves', i: '🧤', d: '+20% damage, always', p: 90 },
    helmet: { n: 'Bike helmet', i: '⛑️', d: 'Take 15% less damage, always', p: 75 },
    linen:  { n: 'Quilted linen shirt', i: '👕', d: 'Take 25% less damage. Still breathable.', p: 110 },
    charm:  { n: 'Lotus charm', i: '🪷', d: 'Spin attack costs less energy', p: 80 },
  },
  // Real places outdoors, plain names only. Dishes and prices are made up. Positions: docs/shops.md
  shops: {
    banhmi:    { k: 'bakery', n: 'Bánh Mì 362', c: '#d9572f', i: '🥖', food: ['banhmi', 'cafe'], weapons: { pole: 95 } },
    highlands: { k: 'coffee', wall: '#7d4a38', n: 'Highlands Coffee', c: '#a8232b', i: '☕', food: ['cafe', 'banhmi'] },
    trungnguyen: { k: 'coffee', wall: '#3a2a24', n: 'Trung Nguyên Legend', c: '#5a3a2a', i: '☕', food: ['double', 'cafe'] },
    ecoffee:   { k: 'coffee', wall: '#d9b38a', n: 'Trung Nguyên E-Coffee', c: '#a5562b', i: '☕', food: ['double', 'cafe'] },
    starbucks: { k: 'coffee', wall: '#4a5a50', n: 'Starbucks', c: '#1f7a55', i: '☕', food: ['cafe', 'trasua'] },
    lahaye:    { k: 'resto', n: 'La Haye', c: '#2f5f7a', i: '🍽️', food: ['grill', 'coconut'] },
    familymart: { k: 'mart', n: 'FamilyMart', c: '#2f8f6a', i: '🏪', food: ['banhmi', 'coconut', 'cafe'] },
    seven:     { k: 'mart', n: '7-Eleven', c: '#13805a', i: '🏪', food: ['banhmi', 'trasua', 'coconut'], gear: ['charm'] },
    pharmacity: { k: 'pharma', n: 'Pharmacity', c: '#2c6db5', i: '🩹', food: ['aid'] },
    besocafe:  { k: 'coffee', wall: '#d5dbe2', n: 'BESO Cafe', c: '#2b3340', i: '🤖', food: ['trasua', 'cafe'] },
    bunca:     { k: 'eatery', n: 'Bún Cá Sala', c: '#b8442f', i: '🍲', food: ['bunca', 'coconut'] },
    everyhalf: { k: 'coffee', wall: '#e9dfcd', n: 'Every Half', c: '#2f3f36', i: '☕', food: ['cafe', 'banhmi'] },
    cubes:     { k: 'coffee', wall: '#aeb4ba', n: 'Cubes Asia', c: '#33323b', i: '☕', food: ['cafe', 'coconut'] },
    tokyodeli: { k: 'sushi', n: 'Tokyo Deli', c: '#d8232f', i: '🍣', food: ['sushi', 'matcha'] },
    xedap:     { k: 'bikes', n: 'Xedap.vn', c: '#1c5fb0', i: '🚲', gear: ['helmet', 'gloves'] },
    tuna:      { k: 'bikes', n: 'TUNA TRI HUB', c: '#17395c', i: '🏅', weapons: { bat: 45 } },
    runhub:    { k: 'running', n: 'Thế Giới Chạy Bộ', c: '#e4572e', i: '🏃', gear: ['shoes'] },
    // Inside the mall, only used when mall is true. Cleaver, machete, linen shirt, cơm tấm and phở are kept for chapter two
    ngosaigon: { n: 'Ngo Saigon', c: '#a8472b', i: '🍛', food: ['comtam', 'pho', 'trasua'] },
    muji:      { n: 'MUJI', c: '#7f1d2b', i: '🔪', weapons: { cleaver: 55 } },
    jysk:      { n: 'JYSK', c: '#1c3f7a', i: '🪴', weapons: { machete: 190 } },
    uniqlo:    { n: 'UNIQLO', c: '#d3222a', i: '👕', gear: ['linen'] },
  },
  flowers: {
    sala: { n: 'Sala blossom', d: 'Health restored', w: 4 },
    sen:  { n: 'Lotus', d: 'Shield for 12s', w: 3, buff: ['shield', 12] },
    giay: { n: 'Bougainvillea', d: 'Double damage for 15s', w: 3, buff: ['power', 15] },
    su:   { n: 'Frangipani', d: 'Zombies slowed for 12s', w: 3, buff: ['slow', 12] },
    mai:  { n: 'Golden mai', d: '+15 max health, forever' },
  },
  enemies: {
    walker: { hp: 36, sp: 62, dmg: 9, r: 26, xp: 8, coin: 3, s: 1, w: 50 },
    lady:   { hp: 30, sp: 78, dmg: 8, r: 26, xp: 8, coin: 3, s: .97, w: 28 },
    jogger: { hp: 26, sp: 150, dmg: 7, r: 24, xp: 10, coin: 4, s: .97, w: 24 }, // marathon runner: the fast one, often in a small pack
    rider:  { hp: 48, sp: 112, dmg: 13, r: 28, xp: 14, coin: 6, s: 1.02, w: 14, charge: 1 }, // cyclist: lines up, then sprints at you
    guard:  { hp: 130, sp: 48, dmg: 20, r: 34, xp: 26, coin: 12, s: 1.25, w: 8, heavy: 1 },
    boss:   { hp: 3000, sp: 80, dmg: 24, r: 52, xp: 400, coin: 200, s: 1.95, heavy: 1, boss: 1 },
  },
  // Bim the bulldog: sleeps at its place on the map (tools/build-map.mjs), wakes when a zombie comes within "near", never strays past "leash"
  bim: { near: 210, leash: 430, sp: 275, dmg: 14 },
  kids: [
    { id: 'kidPark', n: 'Bống', at: 'canal-side park' }, { id: 'kidTrack', n: 'Tí', at: 'running track' },
    { id: 'kidVilla', n: 'Na', at: 'villa lanes' }, { id: 'kidEast', n: 'Bin', at: 'east shophouses' },
    { id: 'kidRiver', n: 'Su', at: 'riverside' }, { id: 'kidMall', n: 'Cà Rốt', at: 'Beso square' },
  ],
};
