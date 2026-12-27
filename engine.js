// Sarmoya: Tajikistan — rules engine (no DOM). State is plain JSON, so saving is trivial.
const E = (() => {
  const START = 15000, SALARY = 2000, BAIL = 500, LOAN_MAX = 2000, RATE = 0.1;
  const GROUPS = ['#8b5a2b', '#5bc0eb', '#d6418a', '#f08a24', '#d62828', '#e9c716', '#1f9d55', '#1d4ed8'];
  const HOUSE = [500, 500, 1000, 1000, 1500, 1500, 2000, 2000];
  const S = (n, g, price, rent, i) => ({ t: 'street', n, g, price, rent, i });
  const R = n => ({ t: 'station', n, price: 2000, i: '🚉' });
  const U = (n, i) => ({ t: 'utility', n, price: 1500, i });
  const X = (t, n, i, amount) => ({ t, n, i, amount });
  const TILES = [
    X('start', 'Оғоз', '➡️'),
    S('Ваҳдат', 0, 600, [20,100,300,900,1600,2500], '🌿'), X('chest', 'Хазина', '💰'),
    S('Турсунзода', 0, 600, [40,200,600,1800,3200,4500], '🏭'), X('tax', 'Андоз', '🧾', 2000),
    R('Истгоҳи Душанбе'),
    S('Исфара', 1, 1000, [60,300,900,2700,4000,5500], '🍑'), X('chance', 'Шанс', '❓'),
    S('Истаравшан', 1, 1000, [60,300,900,2700,4000,5500], '🕌'),
    S('Панҷакент', 1, 1200, [80,400,1000,3000,4500,6000], '🏺'),
    X('jail', 'Зиндон / Меҳмон', '🔒'),
    S('Бохтар', 2, 1400, [100,500,1500,4500,6250,7500], '🌾'), U('Нерӯгоҳи Норак', '⚡'),
    S('Кӯлоб', 2, 1400, [100,500,1500,4500,6250,7500], '🏛️'),
    S('Хоруғ', 2, 1600, [120,600,1800,5000,7000,9000], '🏔️'), R('Истгоҳи Хуҷанд'),
    S('Норак', 3, 1800, [140,700,2000,5500,7500,9500], '🌊'), X('chest', 'Хазина', '💰'),
    S('Роғун', 3, 1800, [140,700,2000,5500,7500,9500], '🏗️'),
    S('Хуҷанд', 3, 2000, [160,800,2200,6000,8000,10000], '🏰'),
    X('rest', 'Истироҳат', '🎡'),
    S('Қалъаи Ҳисор', 4, 2200, [180,900,2500,7000,8750,10500], '🏯'), X('chance', 'Шанс', '❓'),
    S('Искандаркӯл', 4, 2200, [180,900,2500,7000,8750,10500], '🏞️'),
    S('Роҳи Помир', 4, 2400, [200,1000,3000,7500,9250,11000], '🛣️'), R('Истгоҳи Бохтар'),
    S('Кӯҳҳои Помир', 5, 2600, [220,1100,3300,8000,9750,11500], '⛰️'),
    S('Боғи Рӯдакӣ', 5, 2600, [220,1100,3300,8000,9750,11500], '🌳'), U('Нерӯгоҳи Роғун', '💧'),
    S('Наврӯзгоҳ', 5, 2800, [240,1200,3600,8500,10250,12000], '🌷'),
    X('gojail', 'Ба зиндон!', '👮'),
    S('Осорхонаи миллӣ', 6, 3000, [260,1300,3900,9000,11000,12750], '🖼️'),
    S('Китобхонаи миллӣ', 6, 3000, [260,1300,3900,9000,11000,12750], '📚'), X('chest', 'Хазина', '💰'),
    S('Майдони Сомонӣ', 6, 3200, [280,1500,4500,10000,12000,14000], '🗿'), R('Истгоҳи Кӯлоб'),
    X('chance', 'Шанс', '❓'),
    S('Парчами миллӣ', 7, 3500, [350,1750,5000,11000,13000,15000], '🇹🇯'), X('tax', 'Андози боигарӣ', '💎', 1000),
    S('Қасри миллат', 7, 4000, [500,2000,6000,14000,17000,20000], '🏛️'),
  ];
  // [text, kind, value]
  const CARDS = {
    chance: [
      ['1000 сомонӣ бурд кардед', 'money', 1000], ['500 сомонӣ ҷарима супоред', 'money', -500],
      ['Ба оғози бозӣ равед', 'goto', 0], ['Ба Қасри миллат равед', 'goto', 39],
      ['Ба Боғи Рӯдакӣ равед', 'goto', 27], ['Ба Хуҷанд равед', 'goto', 19],
      ['Ба Бохтар равед', 'goto', 11], ['Ба Истгоҳи Душанбе равед', 'goto', 5],
      ['3 хона ба қафо равед', 'back', 3], ['Ба зиндон равед', 'jail'],
      ['Корти озодшавӣ аз зиндон', 'free'], ['Ба ҳар бозигар 100 сомонӣ диҳед', 'each', -100],
      ['Таъмир: 250 барои ҳар хона, 1000 барои меҳмонхона', 'repair', [250, 1000]],
      ['Даромади сармоягузорӣ: 1500', 'money', 1500], ['Ҷарима барои суръат: 150', 'money', -150],
      ['Ба Роҳи Помир равед', 'goto', 24], ['Ба нерӯгоҳи Норак равед', 'goto', 12],
      ['Мукофоти Наврӯз: 500', 'money', 500], ['Таъмири мошин: 300', 'money', -300],
      ['Ба Искандаркӯл равед', 'goto', 23],
    ],
    chest: [
      ['Аз бонк мукофот гиред: 2000', 'money', 2000], ['Хатои бонк ба фоидаи шумо: 750', 'money', 750],
      ['Пули духтур: 500', 'money', -500], ['Аз ҳар бозигар 200 сомонӣ гиред', 'each', 200],
      ['Корти озодшавӣ аз зиндон', 'free'], ['Ба зиндон равед', 'jail'],
      ['Баргардонидани андоз: 200', 'money', 200], ['Суғурта расид: 1000', 'money', 1000],
      ['Пули таҳсил: 500', 'money', -500], ['Фурӯши саҳмия: 500', 'money', 500],
      ['Ҳосили боғ: 250', 'money', 250], ['Мерос гирифтед: 1000', 'money', 1000],
      ['Пули беморхона: 1000', 'money', -1000], ['Ба оғози бозӣ равед', 'goto', 0],
      ['Таъмир: 400 барои ҳар хона, 1150 барои меҳмонхона', 'repair', [400, 1150]],
      ['Ҷоизаи озмун: 100', 'money', 100], ['Хидмати машваратӣ: 250', 'money', 250],
      ['Тӯи дӯст: тӯҳфа 300', 'money', -300], ['Ба Ваҳдат равед', 'goto', 1],
      ['Ба осорхона равед', 'goto', 31],
    ],
  };

  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function newGame(list, rnd = Math.random) {
    if (list.length < 2 || list.length > 6) throw new Error('2-6 players');
    return {
      players: list.map((p, id) => ({ id, name: p.name, ai: !!p.ai, cash: START, pos: 0, jail: 0, free: 0, loan: 0, out: false })),
      own: TILES.map(() => null), houses: TILES.map(() => 0), mort: TILES.map(() => false),
      decks: { chance: shuffle([...Array(20).keys()], rnd), chest: shuffle([...Array(20).keys()], rnd) },
      turn: 0, phase: 'roll', doubles: 0, again: false, dice: [1, 1], buy: null, auction: null,
      debts: [], log: [], winner: null, offer: null, n: 0, asked: -1, refused: {},
    };
  }
  const cur = s => s.players[s.turn];
  const alive = s => s.players.filter(p => !p.out);
  const log = (s, ...m) => { s.log.unshift(m); s.log.length = Math.min(s.log.length, 200); };
  const group = g => TILES.map((t, i) => t.g === g ? i : -1).filter(i => i >= 0);
  const hasSet = (s, id, g) => group(g).every(i => s.own[i] === id);

  function rent(s, i, roll) {
    const t = TILES[i], o = s.own[i];
    if (o === null || s.mort[i]) return 0;
    const count = type => TILES.filter((x, j) => x.t === type && s.own[j] === o).length;
    if (t.t === 'station') return 250 * 2 ** (count('station') - 1);
    if (t.t === 'utility') return roll * (count('utility') === 2 ? 100 : 40);
    if (s.houses[i]) return t.rent[s.houses[i]];
    return t.rent[0] * (hasSet(s, o, t.g) ? 2 : 1);
  }

  // Money owed: paid at once if possible, else queued until the debtor raises it or goes bankrupt.
  // from / to: player id, or null for the bank.
  function pay(s, from, to, amt, why) {
    if (amt <= 0) return;
    const p = s.players[from];
    if (p.cash >= amt && !s.debts.some(d => d.from === from)) {
      p.cash -= amt; if (to !== null) s.players[to].cash += amt;
      log(s, 'paid', p.name, amt, why);
    } else s.debts.push({ from, to, amt, why });
  }
  function settle(s) {
    const d = s.debts[0];
    if (!d || s.players[d.from].cash < d.amt) return false;
    s.debts.shift(); s.players[d.from].cash -= d.amt;
    if (d.to !== null) s.players[d.to].cash += d.amt;
    log(s, 'settled', s.players[d.from].name, d.amt);
    return true;
  }

  function sendJail(s, p) { p.pos = 10; p.jail = 1; s.again = false; log(s, 'jailed', p.name); }
  function moveTo(s, p, pos, forward = true) {
    if (forward && pos < p.pos) {
      p.cash += SALARY; log(s, 'salary', p.name, SALARY);
      if (p.loan) pay(s, p.id, null, Math.ceil(p.loan * RATE), 'interest');
    }
    p.pos = pos;
  }
  function land(s, roll, rnd) {
    const p = cur(s), i = p.pos, t = TILES[i];
    if (['street', 'station', 'utility'].includes(t.t)) {
      if (s.own[i] === null) s.buy = i;
      else if (s.own[i] !== p.id) pay(s, p.id, s.own[i], rent(s, i, roll), ['rent', i]);
    } else if (t.t === 'tax') pay(s, p.id, null, t.amount, ['tile', i]);
    else if (t.t === 'gojail') sendJail(s, p);
    else if (t.t === 'chance' || t.t === 'chest') draw(s, t.t, roll, rnd);
  }
  function draw(s, deck, roll, rnd) {
    const p = cur(s), k = s.decks[deck].shift();
    s.decks[deck].push(k);
    const [, kind, v] = CARDS[deck][k];
    s.card = [deck, k]; log(s, 'card', p.name, deck, k);
    const others = alive(s).filter(o => o !== p);
    if (kind === 'money') v > 0 ? p.cash += v : pay(s, p.id, null, -v, 'card');
    else if (kind === 'each') others.forEach(o => v > 0 ? pay(s, o.id, p.id, v, 'card') : pay(s, p.id, o.id, -v, 'card'));
    else if (kind === 'jail') sendJail(s, p);
    else if (kind === 'free') p.free++;
    else if (kind === 'goto') { moveTo(s, p, v); land(s, roll, rnd); }
    else if (kind === 'back') { moveTo(s, p, (p.pos - v + 40) % 40, false); land(s, roll, rnd); }
    else if (kind === 'repair') {
      const sum = s.houses.reduce((a, h, i) => s.own[i] === p.id ? a + (h === 5 ? v[1] : h * v[0]) : a, 0);
      pay(s, p.id, null, sum, 'repair');
    }
  }

  function roll(s, rnd = Math.random, forced) {
    if (s.phase !== 'roll' || s.debts.length) return false;
    const p = cur(s);
    const d = forced || [1 + Math.floor(rnd() * 6), 1 + Math.floor(rnd() * 6)];
    const dbl = d[0] === d[1], n = d[0] + d[1];
    s.dice = d; s.card = null; s.phase = 'act'; s.again = false;
    if (p.jail) {
      if (dbl) p.jail = 0;               // leaves jail, no extra turn
      else if (p.jail < 3) { p.jail++; return true; }
      else { p.jail = 0; pay(s, p.id, null, BAIL, 'bail'); }
    } else if (dbl) {
      if (++s.doubles === 3) { sendJail(s, p); return true; }
      s.again = true;
    }
    moveTo(s, p, (p.pos + n) % 40);
    land(s, n, rnd);
    return true;
  }
  function bail(s, useCard) {
    const p = cur(s);
    if (!p.jail || s.phase !== 'roll') return false;
    if (useCard) { if (!p.free) return false; p.free--; }
    else { if (p.cash < BAIL) return false; p.cash -= BAIL; }
    p.jail = 0; return true;
  }

  function buy(s) {
    const i = s.buy, p = cur(s);
    if (i === null || s.debts.length || p.cash < TILES[i].price) return false;
    p.cash -= TILES[i].price; s.own[i] = p.id; s.buy = null;
    log(s, 'bought', p.name, i);
    return true;
  }
  function pass(s) { // decline -> auction, everyone (including the decliner) may bid
    if (s.buy === null || s.debts.length) return false;
    const n = s.players.length;
    const order = [...Array(n).keys()].map(k => (s.turn + 1 + k) % n).filter(id => !s.players[id].out);
    s.auction = { tile: s.buy, bid: 0, leader: null, order }; s.buy = null;
    return true;
  }
  // The bidder is always order[0].
  function bid(s, amount) {
    const a = s.auction; if (!a) return false;
    const id = a.order[0];
    if (!Number.isInteger(amount) || amount <= a.bid || amount > s.players[id].cash) return false;
    a.bid = amount; a.leader = id; a.order.push(a.order.shift());
    closeAuction(s); return true;
  }
  function fold(s) { if (!s.auction) return false; s.auction.order.shift(); closeAuction(s); return true; }
  function closeAuction(s) {
    const a = s.auction;
    if (a.order.length === 0) s.auction = null;
    else if (a.order.length === 1 && a.leader === a.order[0]) {
      s.players[a.leader].cash -= a.bid; s.own[a.tile] = a.leader; s.auction = null;
      log(s, 'won', s.players[a.leader].name, a.tile, a.bid);
    }
  }

  const supply = s => ({ houses: 32 - s.houses.reduce((a, h) => a + (h < 5 ? h : 0), 0), hotels: 12 - s.houses.filter(h => h === 5).length });
  function canBuild(s, id, i) {
    const t = TILES[i], h = s.houses[i];
    return t.t === 'street' && s.own[i] === id && hasSet(s, id, t.g) && h < 5 &&
      group(t.g).every(j => !s.mort[j] && s.houses[j] >= h) &&
      s.players[id].cash >= HOUSE[t.g] && (h === 4 ? supply(s).hotels > 0 : supply(s).houses > 0) && !s.debts.length;
  }
  function build(s, id, i) {
    if (!canBuild(s, id, i)) return false;
    s.players[id].cash -= HOUSE[TILES[i].g]; s.houses[i]++; return true;
  }
  function canSell(s, id, i) {
    const t = TILES[i];
    return s.own[i] === id && s.houses[i] > 0 && group(t.g).every(j => s.houses[j] <= s.houses[i]) &&
      (s.houses[i] < 5 || supply(s).houses >= 4);
  }
  function sell(s, id, i) {
    if (!canSell(s, id, i)) return false;
    s.houses[i]--; s.players[id].cash += HOUSE[TILES[i].g] / 2; return true;
  }
  function mortgage(s, id, i) {
    const t = TILES[i];
    if (s.own[i] !== id || s.mort[i] || (t.t === 'street' && group(t.g).some(j => s.houses[j]))) return false;
    s.mort[i] = true; s.players[id].cash += t.price / 2; return true;
  }
  function redeem(s, id, i) {
    const cost = Math.round(TILES[i].price * 0.55);
    if (s.own[i] !== id || !s.mort[i] || s.players[id].cash < cost || s.debts.length) return false;
    s.mort[i] = false; s.players[id].cash -= cost; return true;
  }
  function borrow(s, id, amt) {
    const p = s.players[id];
    if (p.out || amt <= 0 || p.loan + amt > LOAN_MAX) return false;
    p.loan += amt; p.cash += amt; log(s, 'loan', p.name, amt); return true;
  }
  function repay(s, id, amt) {
    const p = s.players[id], x = Math.min(amt, p.loan);
    if (x <= 0 || p.cash < x || s.debts.length) return false;
    p.loan -= x; p.cash -= x; return true;
  }
  // offer = { from, to, give: [tiles], get: [tiles], cash }  cash > 0 means `from` pays `to`
  function validTrade(s, o) {
    const free = i => TILES[i].t !== 'street' || group(TILES[i].g).every(j => !s.houses[j]);
    const a = s.players[o.from], b = s.players[o.to];
    return !!a && !!b && a !== b && !a.out && !b.out && !s.debts.length && !s.auction &&
      (o.give.length + o.get.length) > 0 && Number.isInteger(o.cash) &&
      o.give.every(i => s.own[i] === o.from && free(i)) && o.get.every(i => s.own[i] === o.to && free(i)) &&
      a.cash >= o.cash && b.cash >= -o.cash;
  }
  function trade(s, o) { // call only after both sides agreed
    if (!validTrade(s, o)) return false;
    o.give.forEach(i => s.own[i] = o.to); o.get.forEach(i => s.own[i] = o.from);
    s.players[o.from].cash -= o.cash; s.players[o.to].cash += o.cash;
    log(s, 'traded', s.players[o.from].name, s.players[o.to].name); return true;
  }

  function bankrupt(s) {
    const d = s.debts[0]; if (!d) return false;
    const p = s.players[d.from];
    // buildings are sold to the bank at half price first
    s.own.forEach((o, i) => { if (o === p.id && s.houses[i]) { p.cash += s.houses[i] * HOUSE[TILES[i].g] / 2; s.houses[i] = 0; } });
    if (d.to !== null) s.players[d.to].cash += p.cash;
    s.own.forEach((o, i) => { if (o === p.id) { s.own[i] = d.to; if (d.to === null) s.mort[i] = false; } });
    if (d.to !== null) s.players[d.to].free += p.free;
    Object.assign(p, { out: true, cash: 0, loan: 0, free: 0, jail: 0 });
    s.debts = s.debts.filter(x => x.from !== p.id && x.to !== p.id);
    log(s, 'broke', p.name);
    const left = alive(s);
    s.offer = null;
    if (left.length === 1) { s.winner = left[0].id; s.phase = 'over'; s.buy = s.auction = null; s.debts = []; }
    else if (p.id === s.turn) { s.buy = null; s.again = false; s.phase = 'act'; end(s); }
    return true;
  }
  function end(s) {
    if (s.phase !== 'act' || s.buy !== null || s.auction || s.debts.length) return false;
    s.card = null; s.phase = 'roll';
    if (s.again && !cur(s).out) { s.again = false; return true; }
    s.doubles = 0; s.again = false; s.n++;
    do s.turn = (s.turn + 1) % s.players.length; while (cur(s).out);
    return true;
  }


  const actor = s => s.offer ? s.offer.to : s.debts.length ? s.debts[0].from : s.auction ? s.auction.order[0] : s.turn;
  const value = ids => ids.reduce((a, i) => a + TILES[i].price, 0);
  // Would an AI accept? Completing the other side's colour set costs extra.
  function aiAccepts(s, o) {
    const completes = o.give.length === 0 && o.get.some(i => TILES[i].t === 'street' && group(TILES[i].g).every(j => j === i || s.own[j] === o.from));
    return value(o.give) + o.cash >= value(o.get) * (completes ? 1.5 : 1.2);
  }
  function aiOffer(s) {
    const p = cur(s), reserve = [200, 600, 1200, 1800][s.level ?? 1];
    for (let g = 0; g < 8; g++) {
      const miss = group(g).filter(i => s.own[i] !== p.id);
      if (miss.length !== 1) continue;
      const i = miss[0], o = { from: p.id, to: s.own[i], give: [], get: [i], cash: Math.round(TILES[i].price * 1.6) };
      if (o.to === null || p.cash - o.cash < reserve || s.n - (s.refused[p.id + ':' + i] ?? -99) < 20) continue;
      if (validTrade(s, o)) return o;
    }
    return null;
  }
  function answer(s, yes) {
    const o = s.offer; if (!o) return false;
    s.offer = null;
    if (yes && trade(s, o)) return true;
    o.get.forEach(i => s.refused[o.from + ':' + i] = s.n);
    log(s, 'refused', s.players[o.to].name);
    return true;
  }
  const tileList = x => Array.isArray(x) && x.length <= 40 && new Set(x).size === x.length && x.every(i => Number.isInteger(i) && i >= 0 && i < 40 && TILES[i].price);
  // The single entry point for every human move (local and server): only the player whose decision it is may act.
  function act(s, id, m, rnd = Math.random) {
    if (!m || s.winner !== null || id !== actor(s)) return false;
    if (s.offer) return m.type === 'accept' ? answer(s, true) : m.type === 'reject' ? answer(s, false) : false;
    const v = m.v;
    switch (m.type) {
      case 'roll': return roll(s, rnd);
      case 'bail': return bail(s, false);
      case 'card': return bail(s, true);
      case 'buy': return buy(s);
      case 'pass': return pass(s);
      case 'bid': return bid(s, v);
      case 'fold': return fold(s);
      case 'end': return end(s);
      case 'settle': return settle(s);
      case 'bankrupt': return bankrupt(s);
      case 'borrow': return borrow(s, id, 500);
      case 'repay': return repay(s, id, 500);
      case 'build': case 'sell': case 'mortgage': case 'redeem':
        return tileList([v]) && { build, sell, mortgage, redeem }[m.type](s, id, v);
      case 'offer': {
        const o = m.offer;
        if (!o || id !== s.turn || s.auction || !tileList(o.give) || !tileList(o.get)) return false;
        const c = { from: id, to: o.to, give: [...o.give], get: [...o.get], cash: o.cash };
        if (!validTrade(s, c)) return false;
        s.offer = c; return true;
      }
    }
    return false;
  }

  // AI: one action per call. level 0 (easy) .. 3 (professional) controls cash reserve and appetite.
  function aiStep(s, rnd = Math.random) {
    if (s.winner !== null) return false;
    if (s.offer) return answer(s, aiAccepts(s, s.offer));
    const level = s.level ?? 1, reserve = [200, 600, 1200, 1800][level];
    const worth = (id, i) => {
      const t = TILES[i];
      let v = t.price * [0.8, 1, 1.1, 1.2][level];
      if (t.t === 'street' && level > 1 && group(t.g).filter(j => j !== i).every(j => s.own[j] === id)) v *= 1.6;
      return Math.floor(v / 10) * 10;
    };
    const raise = id => {
      const mine = s.own.map((o, i) => o === id ? i : -1).filter(i => i >= 0);
      return mine.some(i => sell(s, id, i)) || mine.some(i => mortgage(s, id, i)) || borrow(s, id, Math.min(500, LOAN_MAX - s.players[id].loan));
    };
    if (s.debts.length) return settle(s) || raise(s.debts[0].from) || bankrupt(s);
    if (s.auction) {
      const id = s.auction.order[0], next = s.auction.bid + 100;
      return next <= Math.min(worth(id, s.auction.tile), s.players[id].cash - reserve / 2) ? bid(s, next) : fold(s);
    }
    const p = cur(s);
    if (s.buy !== null) return (p.cash - TILES[s.buy].price >= reserve && buy(s)) || pass(s);
    if (p.loan && p.cash > reserve + p.loan + 1000 && repay(s, p.id, p.loan)) return true;
    for (let i = 0; i < 40; i++) {
      if (s.mort[i] && s.own[i] === p.id && p.cash > reserve + TILES[i].price && redeem(s, p.id, i)) return true;
      if (canBuild(s, p.id, i) && p.cash - HOUSE[TILES[i].g] >= reserve) return build(s, p.id, i);
    }
    if (s.phase === 'roll' && level > 0 && s.asked !== s.n) { s.asked = s.n; const o = aiOffer(s); if (o) { s.offer = o; return true; } }
    if (s.phase === 'roll') { if (p.jail && p.cash > reserve + BAIL) bail(s, p.free > 0); return roll(s, rnd); }
    return end(s);
  }

  return { TILES, CARDS, GROUPS, HOUSE, START, SALARY, BAIL, LOAN_MAX, newGame, cur, rent, roll, bail, buy, pass, bid, fold,
    build, sell, canBuild, canSell, mortgage, redeem, borrow, repay, validTrade, trade, settle, bankrupt, end, aiStep, supply, actor, act, aiAccepts, answer };
})();
if (typeof module !== 'undefined') module.exports = E;
