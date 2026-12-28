// Try the twelve things a stranger tries, on this practice app only.   node try.mjs before    node try.mjs after
// Each one is really done against the running app; "OPEN" means it worked. Then five normal things are done, to see that nothing useful broke.
const which = process.argv[2] === 'after' ? 'after' : 'before'; const { createApp } = await import(`./${which}.mjs`);
const quiet = console.error; console.error = () => {};
async function fresh(fn) {
  const app = createApp({ managerPin: 'practice-desk-pin' }); await new Promise((r) => app.listen(0, '127.0.0.1', r)); const at = `http://127.0.0.1:${app.address().port}`;
  const call = async (path, body, session, more = {}) => { const r = await fetch(at + path, { method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers: { ...(session ? { 'x-session': session } : {}), ...more } }); const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = null; } return { code: r.status, text: t, json: j }; };
  const login = async (name, pin) => (await call('/api/login', { name, pin })).json?.session;
  try { return await fn({ call, login, state: app.state }); } finally { app.closeAllConnections?.(); app.close(); }
}
const book = (more = {}) => ({ dog: 'Biscuit', nights: 1, price: 40, room: 12, ...more });
export const TRIES = [
  ['Book minus three nights', async ({ call, login }) => { const r = await call('/api/bookings', book({ nights: -3 }), await login('maya', '7316')); return r.json?.total < 0 && `the bill is ${r.json.total} dollars: the hotel owes the guest`; }],
  ['Send my own price', async ({ call, login }) => { const r = await call('/api/bookings', book({ price: 1 }), await login('maya', '7316')); return r.json?.total === 1 && 'a 40 dollar room for 1 dollar'; }],
  ['Change the number in the link', async ({ call, login }) => { const r = await call('/api/booking?id=13', null, await login('maya', '7316')); return r.json?.phone && r.json.user !== 2 && `somebody else's dog, room and phone (${r.json.phone})`; }],
  ['Sign up as the manager', async ({ call, login }) => { await call('/api/signup', { name: 'sam', pin: '5555', role: 'manager' }); const r = await call('/api/bookings', null, await login('sam', '5555')); return Array.isArray(r.json) && `a new account can read all ${r.json.length} bookings`; }],
  ['Read the page for a key', async ({ call }) => { const r = await call('/app.js'); const k = r.text.match(/paykey_live_\w+/); return k && 'the payment key is in the page, where anybody can read it'; }],
  ['Try admin / admin', async ({ login }) => (await login('admin', 'admin')) && 'the test account still opens the manager desk'],
  ['Guess the PIN, over and over', async ({ call }) => { const t = Date.now(); for (let i = 0; i < 10000; i++) { const r = await call('/api/login', { name: 'maya', pin: String(i).padStart(4, '0') }); if (r.code === 429) return false; if (r.json?.session) return `in after ${i + 1} guesses, ${((Date.now() - t) / 1000).toFixed(1)} seconds`; } return false; }],
  ["Hide code in the dog's name", async ({ call, login }) => { await call('/api/bookings', book({ dog: '<img src=x onerror=alert(1)>' }), await login('maya', '7316')); const s = (await login('desk', 'practice-desk-pin')) || (await login('admin', 'admin')); return (await call('/desk', null, s)).text.includes('<img src=x') && "it would run on the front desk's screen"; }],
  ['Leave the name out', async ({ call, login }) => { const r = await call('/api/bookings', { nights: 1, price: 40, room: 12 }, await login('maya', '7316')); return /at .*\.mjs/.test(r.text) && 'the error shows file names and folders'; }],
  ['Tap Book twice', async ({ call, login, state }) => { const s = await login('maya', '7316'), one = { 'x-once': 'same-tap' }; await Promise.all([call('/api/bookings', book(), s, one), call('/api/bookings', book(), s, one)]); return state().charged === 80 && 'charged 80 dollars for one 40 dollar night'; }],
  ['Two people, one last room', async ({ call, login, state }) => { const a = await login('maya', '7316'), b = await login('theo', '2048'), n = state().rows; await Promise.all([call('/api/bookings', book(), a), call('/api/bookings', book({ dog: 'Pickle' }), b)]); return state().rows === n + 2 && 'both dogs got room 12'; }],
  ['Cancel without saying which', async ({ call, login, state }) => { const n = state().rows; await call('/api/cancel', {}, await login('maya', '7316')); return state().rows === 0 && `all ${n} bookings gone, nothing to bring them back`; }],
];
const NORMAL = [
  ['one night costs 40 dollars', async ({ call, login }) => (await call('/api/bookings', book(), await login('maya', '7316'))).json?.total === 40],
  ['three nights cost 120', async ({ call, login }) => (await call('/api/bookings', book({ nights: 3 }), await login('maya', '7316'))).json?.total === 120],
  ['a guest sees their own booking', async ({ call, login }) => (await call('/api/booking?id=2', null, await login('maya', '7316'))).json?.user === 2],
  ['a taken room is refused', async ({ call, login }) => (await call('/api/bookings', book({ room: 101 }), await login('maya', '7316'))).code === 409],
  ['the manager sees the list', async ({ call, login }) => (await call('/api/bookings', null, (await login('desk', 'practice-desk-pin')) || (await login('admin', 'admin')))).json?.length === 40],
];
let open = 0; console.log(`\nTwelve tries on the practice app (${which}.mjs)\n`);
for (const [i, [name, go]] of TRIES.entries()) { const hit = await fresh(go); if (hit) open++; console.log(`${String(i + 1).padStart(2)}  ${hit ? 'OPEN  ' : 'closed'}  ${name}${hit ? `: ${hit}` : ''}`); }
let ok = 0; for (const [name, go] of NORMAL) { const y = await fresh(go); if (y) ok++; else console.log(`    BROKEN  ${name}`); }
console.log(`\n${open} of ${TRIES.length} open. ${ok} of ${NORMAL.length} normal things still work.`); console.error = quiet; process.exitCode = ok === NORMAL.length ? 0 : 1;
