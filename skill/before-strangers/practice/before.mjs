// A PRACTICE APP WITH TWELVE HOLES LEFT IN ON PURPOSE. Never put it online. It only listens on this computer (127.0.0.1).
// A small dog hotel: sign up, log in, book nights, look at a booking, cancel. Everything lives in memory and is made up.
import http from 'node:http';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export const PAGE = `<!doctype html><title>Tail Lodge</title><h1>Tail Lodge</h1><form id="f"><input name="dog"><input name="nights" type="number" value="1"><button>Book</button></form><script src="/app.js"></script>`;
export const SCRIPT = `const PRICE = 40; const PAY_KEY = "paykey_live_PRACTICE_not_real";
document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
  fetch("/api/bookings", { method: "POST", headers: { "x-session": localStorage.session }, body: JSON.stringify({ dog: d.dog, nights: +d.nights, price: PRICE, room: 12 }) }); };`;

export function createApp() {
  const users = [{ id: 1, name: 'admin', pin: 'admin', role: 'manager' }, { id: 2, name: 'maya', pin: '7316', role: 'guest' }, { id: 3, name: 'theo', pin: '2048', role: 'guest' }];
  const bookings = Array.from({ length: 40 }, (_, i) => ({ id: i + 1, user: i % 2 ? 2 : 3, dog: ['Biscuit', 'Pickle', 'Waffle', 'Noodle'][i % 4], phone: `555-01${String(i).padStart(2, '0')}`, room: 100 + i, nights: 1, total: 40 }));
  const sessions = {}; let charged = 0;
  const me = (req) => users.find((u) => u.id === sessions[req.headers['x-session']]);
  const routes = {
    'GET /': () => ({ html: PAGE }),
    'GET /app.js': () => ({ js: SCRIPT }),
    'POST /api/signup': (req, b) => { const u = { id: users.length + 1, role: 'guest', ...b }; users.push(u); return { json: u }; },
    'POST /api/login': (req, b) => { const u = users.find((x) => x.name === b.name && x.pin === b.pin); if (!u) return { code: 401, json: { error: 'wrong name or PIN' } }; const s = `${u.id}-${Math.random().toString(36).slice(2)}`; sessions[s] = u.id; return { json: { session: s } }; },
    'POST /api/bookings': async (req, b) => {
      const u = me(req); if (!u) return { code: 401, json: { error: 'log in first' } };
      if (bookings.some((x) => x.room === b.room)) return { code: 409, json: { error: 'room taken' } };
      await wait(15);   // what a real database takes
      const x = { id: bookings.length + 1, user: u.id, dog: b.dog.trim(), room: b.room, nights: b.nights, total: b.nights * b.price }; bookings.push(x); charged += x.total; return { json: x };
    },
    'GET /api/bookings': (req) => (me(req)?.role === 'manager' ? { json: bookings } : { code: 403, json: { error: 'managers only' } }),
    'GET /api/booking': (req, b, q) => (me(req) ? { json: bookings.find((x) => x.id === +q.get('id')) } : { code: 401, json: { error: 'log in first' } }),
    'POST /api/cancel': (req, b) => { if (!me(req)) return { code: 401, json: { error: 'log in first' } }; const keep = bookings.filter((x) => b.id !== undefined && x.id !== b.id); const gone = bookings.length - keep.length; bookings.splice(0, bookings.length, ...keep); return { json: { cancelled: gone } }; },
    'GET /desk': () => ({ html: `<h1>Tonight</h1><ul>${bookings.map((x) => `<li>Room ${x.room}: ${x.dog}</li>`).join('')}</ul>` }),
  };
  return serve(routes, (e) => ({ code: 500, json: { error: e.stack } }), () => ({ rows: bookings.length, charged }));
}

export function serve(routes, onError, state) {
  const server = http.createServer(async (req, res) => {
    let raw = ''; for await (const c of req) raw += c; const url = new URL(req.url, 'http://x'); let out;
    try { const r = routes[`${req.method} ${url.pathname}`]; out = r ? await r(req, raw ? JSON.parse(raw) : {}, url.searchParams) : { code: 404, json: { error: 'not found' } }; } catch (e) { out = onError(e); }
    res.writeHead(out.code || 200, { 'content-type': out.html ? 'text/html; charset=utf-8' : out.js ? 'text/javascript' : 'application/json' }); res.end(out.html || out.js || JSON.stringify(out.json ?? null));
  });
  server.state = state; return server;
}
if (process.argv[1]?.endsWith('before.mjs')) createApp().listen(4310, '127.0.0.1', () => console.log('Practice app with holes: http://127.0.0.1:4310 (Ctrl+C stops it)'));
