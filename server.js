// Online rooms. The server owns the game state and dice; clients only send intentions. No dependencies.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const E = require('./engine.js');
const rooms = new Map(), TOP = process.env.TOP_FILE || path.join(__dirname, 'top.json');
let top = []; try { top = JSON.parse(fs.readFileSync(TOP)); } catch {}
const rnd = () => crypto.randomInt(0, 2 ** 30) / 2 ** 30;
const clean = (x, n) => String(x ?? '').replace(/[<>&"'\u0000-\u001f]/g, '').trim().slice(0, n);
const weekStart = () => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); return d - ((d.getUTCDay() + 6) % 7) * 864e5; };
const leaders = () => {
  const m = {}; top.filter(w => w.at >= weekStart()).forEach(w => m[w.name] = (m[w.name] || 0) + 1);
  return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 10);
};

const RATE = process.env.RATE_FILE || path.join(__dirname, 'ratings.json');
let ratings = {}; try { ratings = JSON.parse(fs.readFileSync(RATE)); } catch {}
const ratingList = () => Object.values(ratings).sort((a, b) => b.r - a.r).slice(0, 10).map(x => [x.name, x.r, x.wins, x.games]);
const TURN_MS = +process.env.TURN_MS || 60000;
function arm(room) { // time limit for the human whose decision it is
  const s = room.state;
  room.deadline = s && s.winner === null && !s.players[E.actor(s)].ai ? Date.now() + (s.auction ? 15000 : TURN_MS) : 0;
}
function timeout(room) {
  const s = room.state, id = E.actor(s), seat = room.seats[id];
  if (s.auction) E.fold(s);
  else if (s.offer) E.answer(s, false);
  else if (s.debts.length) E.aiStep(s, rnd);
  else if (s.buy !== null) E.pass(s);
  else if (s.phase === 'roll') E.roll(s, rnd);
  else E.end(s);
  // three missed decisions in a row: the computer plays until the player returns
  if (++seat.missed >= 3) s.players[id].ai = true;
}
function view(room, me) {
  let state = null;
  if (room.state) { const { decks, ...rest } = room.state; state = rest; } // never reveal card order
  return { code: room.code, me, seats: room.seats.map(s => ({ name: s.name, ai: s.ai })), state, chat: room.chat, v: room.v, deadline: room.deadline ? Math.max(0, room.deadline - Date.now()) : 0, top: leaders(), ratings: ratingList() };
}
function changed(room) {
  room.v++;
  const s = room.state;
  if (s && s.winner !== null && !room.recorded) {
    room.recorded = true;
    const w = room.seats[s.winner];
    const humans = room.seats.filter(x => !x.ai);
    if (humans.length > 1) {
      humans.forEach(x => {
        const e = ratings[x.pid] ||= { name: x.name, r: 1000, games: 0, wins: 0 };
        e.name = x.name; e.games++; if (x === w) { e.wins++; e.r += 20; } else e.r = Math.max(0, e.r - 10);
      });
      fs.writeFile(RATE, JSON.stringify(ratings), () => {});
      if (!w.ai) { top.push({ name: w.name, at: Date.now() }); fs.writeFile(TOP, JSON.stringify(top), () => {}); }
    }
  }
}
// AI moves and auction timeouts
function tick() {
  for (const [code, room] of rooms) {
    if (Date.now() - room.seen > 6 * 3600e3) { rooms.delete(code); continue; }
    const s = room.state; if (!s || s.winner !== null) continue;
    if (s.players[E.actor(s)].ai) { if (E.aiStep(s, rnd)) { arm(room); changed(room); } }
    else if (room.deadline && Date.now() > room.deadline) { timeout(room); arm(room); changed(room); }
  }
}

function handle(m) {
  if (m.op === 'create') {
    if (rooms.size >= 500) return { error: 'full' };
    let code; do code = String(crypto.randomInt(100000, 1000000)); while (rooms.has(code));
    rooms.set(code, { code, seats: [], chat: [], state: null, v: 0, seen: Date.now() });
    return handle({ op: 'join', code, name: m.name, pid: m.pid });
  }
  const room = rooms.get(String(m.code));
  if (!room) return { error: 'noroom' };
  room.seen = Date.now();
  let me = room.seats.findIndex(s => s.token && s.token === m.token);
  if (me >= 0 && room.state && room.state.players[me].ai) { // the player came back
    room.state.players[me].ai = false; room.seats[me].missed = 0; arm(room); changed(room);
  }
  if (m.op === 'join') {
    if (me < 0 && !room.state && room.seats.length < 6) {
      const token = crypto.randomUUID();
      me = room.seats.push({ name: clean(m.name, 14) || 'P' + (room.seats.length + 1), token, ai: false, missed: 0, pid: crypto.createHash('sha256').update(String(m.pid || token)).digest('hex') }) - 1;
      changed(room);
      return { ...view(room, me), token };
    }
    return view(room, me); // reconnect or spectator
  }
  if (m.op === 'poll') return view(room, me);
  if (me < 0) return { error: 'denied' };
  if (m.op === 'ai' && me === 0 && !room.state && room.seats.length < 6) { room.seats.push({ name: 'AI ' + room.seats.length, ai: true }); changed(room); }
  else if (m.op === 'start' && me === 0 && !room.state && room.seats.length > 1) { room.state = E.newGame(room.seats, rnd); room.state.level = 2; arm(room); changed(room); }
  else if (m.op === 'act' && room.state) { if (!E.act(room.state, me, m.move, rnd)) return { ...view(room, me), rejected: true }; room.seats[me].missed = 0; arm(room); changed(room); }
  else if (m.op === 'chat') { const text = clean(m.text, 120); if (text) { room.chat.push([room.seats[me].name, text]); room.chat = room.chat.slice(-30); changed(room); } }
  return view(room, me);
}

function createServer() {
  const timer = setInterval(tick, 700);
  const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.end();
    if (req.method === 'POST' && req.url === '/api') {
      let body = '';
      req.on('data', c => { body += c; if (body.length > 5000) req.destroy(); });
      req.on('end', () => {
        let out; try { out = handle(JSON.parse(body)); } catch { out = { error: 'bad' }; }
        res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(out));
      });
      return;
    }
    fs.readFile(path.join(__dirname, 'www', 'index.html'), (err, data) => {
      res.writeHead(err ? 404 : 200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(data || 'run: node build.js');
    });
  });
  server.on('close', () => clearInterval(timer));
  return server;
}
module.exports = { createServer, handle, rooms, tick };
if (require.main === module) createServer().listen(process.env.PORT || 8080, () => console.log('http://localhost:' + (process.env.PORT || 8080)));
