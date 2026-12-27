const test = require('node:test'), assert = require('node:assert'), E = require('./engine.js');
const game = (n = 3) => E.newGame(Array.from({ length: n }, (_, i) => ({ name: 'P' + i })));

test('board and cards', () => {
  assert.equal(E.TILES.length, 40);
  assert.equal(E.TILES.filter(t => t.t === 'street').length, 22);
  assert.equal(E.CARDS.chance.length + E.CARDS.chest.length, 40);
});
test('buy and rent', () => {
  const s = game(); E.roll(s, Math.random, [1, 2]); assert(E.buy(s)); assert.equal(s.players[0].cash, 14400);
  E.end(s); E.roll(s, Math.random, [1, 2]);
  assert.equal(s.players[1].cash, 14960); assert.equal(s.players[0].cash, 14440);
});
test('three doubles -> jail; double leaves jail', () => {
  const s = game(2);
  for (let k = 0; k < 3; k++) { s.buy = null; s.phase = 'roll'; E.roll(s, Math.random, [5, 5]); }
  assert.equal(s.players[0].pos, 10); assert(s.players[0].jail);
  s.phase = 'roll'; E.roll(s, Math.random, [2, 2]); assert.equal(s.players[0].jail, 0); assert.equal(s.again, false);
});
test('auction', () => {
  const s = game(); E.roll(s, Math.random, [1, 2]); E.pass(s);
  assert(E.bid(s, 100)); assert(!E.bid(s, 100)); assert(E.bid(s, 200)); E.fold(s); E.fold(s);
  assert.equal(s.own[3], 2); assert.equal(s.players[2].cash, 14800);
});
test('even building, hotel, mortgage block', () => {
  const s = game(); s.own[1] = s.own[3] = 0;
  assert(E.build(s, 0, 1)); assert(!E.build(s, 0, 1)); assert(!E.mortgage(s, 0, 3));
  for (let k = 0; k < 4; k++) { E.build(s, 0, 3); E.build(s, 0, 1); }
  E.build(s, 0, 3);
  assert.deepEqual([s.houses[1], s.houses[3]], [5, 5]); assert.equal(E.rent(s, 3, 7), 4500);
});
test('mortgage, loan, trade', () => {
  const s = game(); s.own[5] = 0; s.own[6] = 1;
  assert(E.mortgage(s, 0, 5)); assert.equal(E.rent(s, 5, 7), 0); assert(E.redeem(s, 0, 5));
  assert(E.borrow(s, 0, 2000)); assert(!E.borrow(s, 0, 1)); assert(E.repay(s, 0, 2000));
  assert(E.trade(s, { from: 0, to: 1, give: [5], get: [6], cash: 300 })); assert.equal(s.own[5], 1);
  assert(!E.trade(s, { from: 0, to: 1, give: [5], get: [], cash: 0 }));
});
test('debt -> bankruptcy -> winner', () => {
  const s = game(2); s.own[39] = 1; s.houses[39] = 5; s.players[0].cash = 10; s.players[0].pos = 36;
  E.roll(s, Math.random, [1, 2]); assert.equal(s.debts.length, 1); assert(!E.end(s));
  E.bankrupt(s); assert.equal(s.winner, 1); assert.equal(s.players[1].cash, 15010);
});
test('save/load round trip', () => {
  const s = game(); E.roll(s); assert.deepEqual(JSON.parse(JSON.stringify(s)), s);
});
test('500 AI games never stall or go negative', () => {
  let finished = 0;
  for (let g = 0; g < 500; g++) {
    let seed = g + 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const s = E.newGame(Array.from({ length: 2 + g % 5 }, (_, i) => ({ name: 'A' + i, ai: true })), rnd);
    s.level = g % 4;
    for (let k = 0; k < 20000 && s.winner === null; k++) {
      assert(E.aiStep(s, rnd), `stalled game ${g} phase ${s.phase}`);
      assert(s.players.every(p => p.cash >= 0), 'negative cash');
      const sup = E.supply(s); assert(sup.houses >= 0 && sup.hotels >= 0);
    }
    if (s.winner !== null) finished++;
  }
  console.log('finished games:', finished, '/ 500');
});
test('act(): only the deciding player may move; offers need the other side', () => {
  const s = game(); s.own[1] = 0; s.own[3] = 1;
  assert(!E.act(s, 1, { type: 'roll' }));
  assert(!E.act(s, 0, { type: 'offer', offer: { to: 1, give: [1, 1], get: [3], cash: 0 } }));
  assert(E.act(s, 0, { type: 'offer', offer: { to: 1, give: [], get: [3], cash: 1000 } }));
  assert(!E.act(s, 0, { type: 'accept' })); assert.equal(s.own[3], 1);
  assert(E.act(s, 1, { type: 'accept' })); assert.equal(s.own[3], 0);
});
const L = require('./i18n.js');
test('server: idle player is skipped, then played by the computer until they return', () => {
  const { handle, rooms, tick } = require('./server.js');
  const a = handle({ op: 'create', name: 'A', pid: 'x' }), b = handle({ op: 'join', code: a.code, name: 'B', pid: 'y' });
  handle({ op: 'start', code: a.code, token: a.token });
  const room = rooms.get(a.code);
  for (let k = 0; k < 300 && !room.state.players[0].ai; k++) { if (room.deadline) room.deadline = 1; tick(); }
  assert(room.state.players.some(p => p.ai), 'taken over');
  const i = room.state.players.findIndex(p => p.ai);
  handle({ op: 'poll', code: a.code, token: [a, b][i].token });
  assert.equal(room.state.players[i].ai, false);
});
test('translations are complete', () => {
  for (const l of ['ru', 'en']) {
    assert.equal(L.tiles[l].length, 40);
    for (const d of ['chance', 'chest']) assert.equal(L.cards[l][d].length, E.CARDS[d].length);
  }
  assert(Object.values(L.T).every(v => v.length === 3 && v.every(Boolean)));
});
test('server: rooms, turns enforced, deck hidden, reconnect, chat sanitised', () => {
  const { handle } = require('./server.js');
  const a = handle({ op: 'create', name: 'Ali' }), b = handle({ op: 'join', code: a.code, name: '<b>Vali' });
  assert.equal(b.seats[1].name, 'bVali');
  assert(handle({ op: 'start', code: a.code, token: b.token }).state === null, 'only host starts');
  const s = handle({ op: 'start', code: a.code, token: a.token }).state;
  assert(s && !('decks' in s));
  assert(handle({ op: 'act', code: a.code, token: b.token, move: { type: 'roll' } }).rejected);
  assert(!handle({ op: 'act', code: a.code, token: a.token, move: { type: 'roll' } }).rejected);
  assert.equal(handle({ op: 'act', code: a.code, move: { type: 'end' } }).error, 'denied');
  assert.equal(handle({ op: 'poll', code: a.code, token: b.token }).me, 1);
  assert.equal(handle({ op: 'chat', code: a.code, token: b.token, text: '<img>' }).chat[0][1], 'img');
});
