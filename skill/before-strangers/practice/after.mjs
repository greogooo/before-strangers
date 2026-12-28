// The same dog hotel with the twelve holes closed. Each fix is marked with the number try.mjs uses. Still a practice app: don't put it online.
import crypto from 'node:crypto';
import { PAGE, serve } from './before.mjs';
const PRICE = 40, MAX_NIGHTS = 30, TRIES = 5, REST = 15 * 60e3;
const SCRIPT = `document.getElementById("f").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const b = e.target.querySelector("button"); b.disabled = true;
  fetch("/api/bookings", { method: "POST", headers: { "x-session": localStorage.session, "x-once": crypto.randomUUID() }, body: JSON.stringify({ dog: d.dog, nights: +d.nights, room: 12 }) }).finally(() => { b.disabled = false; }); };`;   // 5: the pay key lives in process.env.PAY_KEY on the server, never here
const text = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const hash = (pin, salt = crypto.randomBytes(16).toString('hex')) => `${salt}:${crypto.scryptSync(pin, salt, 32).toString('hex')}`;
const same = (pin, h) => crypto.timingSafeEqual(Buffer.from(hash(pin, h.split(':')[0])), Buffer.from(h));

export function createApp({ managerPin = crypto.randomBytes(9).toString('base64url') } = {}) {
  const users = [{ id: 1, name: 'desk', pin: hash(managerPin), role: 'manager' }, { id: 2, name: 'maya', pin: hash('7316'), role: 'guest' }, { id: 3, name: 'theo', pin: hash('2048'), role: 'guest' }];   // 6: no admin/admin
  const bookings = Array.from({ length: 40 }, (_, i) => ({ id: i + 1, user: i % 2 ? 2 : 3, dog: ['Biscuit', 'Pickle', 'Waffle', 'Noodle'][i % 4], phone: `555-01${String(i).padStart(2, '0')}`, room: 100 + i, nights: 1, total: 40 }));
  const sessions = {}, wrong = {}, once = {}; let charged = 0;
  const me = (req) => users.find((u) => u.id === sessions[req.headers['x-session']]);
  const live = () => bookings.filter((x) => !x.cancelled);
  const no = (code, error) => ({ code, json: { error } });
  const routes = {
    'GET /': () => ({ html: PAGE }),
    'GET /app.js': () => ({ js: SCRIPT }),
    'POST /api/signup': (req, b) => {
      if (typeof b.name !== 'string' || !b.name.trim() || typeof b.pin !== 'string' || b.pin.length < 4) return no(400, 'a name and a PIN of 4 or more, please');
      if (users.some((x) => x.name === b.name)) return no(409, 'that name is taken');
      const u = { id: users.length + 1, name: b.name, pin: hash(b.pin), role: 'guest' }; users.push(u); return { json: { id: u.id, name: u.name, role: u.role } };   // 4: only the two fields we asked for
    },
    'POST /api/login': (req, b) => {
      const w = (wrong[b.name] ||= { n: 0, at: 0 }); if (w.n >= TRIES && Date.now() - w.at < REST) return no(429, 'too many tries, wait 15 minutes');   // 7
      const u = users.find((x) => x.name === b.name); if (!u || !same(String(b.pin), u.pin)) { w.n += 1; w.at = Date.now(); return no(401, 'wrong name or PIN'); }
      delete wrong[b.name]; const s = crypto.randomBytes(24).toString('hex'); sessions[s] = u.id; return { json: { session: s } };
    },
    'POST /api/bookings': (req, b) => {
      const u = me(req); if (!u) return no(401, 'log in first');
      if (!Number.isInteger(b.nights) || b.nights < 1 || b.nights > MAX_NIGHTS) return no(400, `nights must be 1 to ${MAX_NIGHTS}`);   // 1
      if (typeof b.dog !== 'string' || !b.dog.trim() || b.dog.length > 60) return no(400, "your dog's name, please"); if (!Number.isInteger(b.room)) return no(400, 'pick a room');
      const key = req.headers['x-once'] && `${u.id}:${req.headers['x-once']}`; if (key && once[key]) return { json: once[key] };   // 10: the same tap gets the same answer
      if (live().some((x) => x.room === b.room)) return no(409, 'room taken');   // 11: checked and saved in one step, nothing waits in between (a database does this with a unique rule)
      const x = { id: bookings.length + 1, user: u.id, dog: b.dog.trim(), room: b.room, nights: b.nights, total: b.nights * PRICE }; bookings.push(x); charged += x.total; if (key) once[key] = x; return { json: x };   // 2: our price
    },
    'GET /api/bookings': (req) => (me(req)?.role === 'manager' ? { json: live() } : no(403, 'managers only')),
    'GET /api/booking': (req, b, q) => { const u = me(req); if (!u) return no(401, 'log in first'); const x = live().find((y) => y.id === +q.get('id')); return x && (x.user === u.id || u.role === 'manager') ? { json: x } : no(404, 'no such booking'); },   // 3
    'POST /api/cancel': (req, b) => { const u = me(req); if (!u) return no(401, 'log in first'); const x = Number.isInteger(b.id) && live().find((y) => y.id === b.id && (y.user === u.id || u.role === 'manager')); if (!x) return no(404, 'no such booking'); x.cancelled = Date.now(); return { json: { cancelled: 1 } }; },   // 12: one at a time, yours only, and kept
    'POST /api/undo': (req, b) => { const u = me(req); const x = u && bookings.find((y) => y.id === b.id && y.cancelled && (y.user === u.id || u.role === 'manager')); if (!x || live().some((y) => y.room === x.room)) return no(404, 'nothing to bring back'); delete x.cancelled; return { json: x }; },
    'GET /desk': (req) => (me(req)?.role === 'manager' ? { html: `<h1>Tonight</h1><ul>${live().map((x) => `<li>Room ${x.room}: ${text(x.dog)}</li>`).join('')}</ul>` } : no(403, 'managers only')),   // 8
  };
  return serve(routes, (e) => { console.error('[kept on the server]', e.message); return no(500, 'Something went wrong. We have a note of it.'); }, () => ({ rows: live().length, charged }));   // 9
}
if (process.argv[1]?.endsWith('after.mjs')) createApp().listen(4311, '127.0.0.1', () => console.log('Practice app, holes closed: http://127.0.0.1:4311 (Ctrl+C stops it)'));
