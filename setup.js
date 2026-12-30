// First-run screens: welcome, questions and plan summary. Returns HTML; app.js handles the taps.
import { PROGRAM, NAMES, LIB, PARTS, bigLift } from './program.js';
import { ageOn, GOALS, MODES, SPLITS, FOCUS, FOCUS_MAX, ANY_WEEK, partsFit, LEVELS, PLACES, KIT, SORE, SPORTS, DAYS, buildPlan, reasons, maxDays, calories, cleanAnswers, poseOf, listOf, sparing, kitOf, ownPlan, ownProblem, OWN_MAX, OWN_EX, OWN_NAME } from './plan.js';
import { matchActivity, matchInjury } from './match.js';
import { sprite } from './sprites.js';
import { DIETS, AVOID } from './meals.js';
import { KINDS, USUAL, problem as cycleProblem } from './cycle.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const chip = (k, v, label, on, extra = '') => `<button class="chip" data-act="q" data-k="${k}" data-v="${v}" aria-pressed="${on}">${extra}<span>${label}</span></button>`;
const one = (d, k, opts) => `<div class="chips">${Object.entries(opts).map(([v, l]) => chip(k, v, l, d[k] === v)).join('')}</div>`;
const many = (d, k, opts) => `<div class="chips two-up">${Object.entries(opts).map(([v, l]) => chip(k, v, l, d[k].includes(v))).join('')}</div>`;
const dayRow = (k, list) => `<div class="days">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button class="chip" data-act="q" data-k="${k}" data-v="${i}" aria-pressed="${list.includes(i)}" aria-label="${DAYS[i]}">${DAYS[i][0]}</button>`).join('')}</div>`;
const field = (d, k, label, ph = '') => `<label>${label}<input data-q="${k}" inputmode="decimal" autocomplete="off" value="${esc(d[k])}" placeholder="${ph}"></label>`;
const num = v => { const n = Number(String(v ?? '').trim().replace(',', '.')); return String(v ?? '').trim() === '' || !isFinite(n) ? null : n; };
export const ownDays = d => [...new Set(d.build.flatMap(w => w.days))];
export const planOf = (d, a = answers(d)) => d.mode === 'own' ? ownPlan(d.build) : buildPlan(a);
export const answers = d => cleanAnswers({ ...d, ...(d.mode === 'own' && { days: ownDays(d) }), age: ageOn(dobOf(d), now()), cm: num(d.cm), kg: num(d.kg), target: num(d.target) });
const now = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const dobOf = d => d.by && d.bm && d.bd ? `${d.by}-${d.bm}-${d.bd}` : '';
export const splitDob = (dob, birthday) => { const [by = '', bm = '', bd = ''] = dob ? dob.split('-') : ['', ...(birthday || '').split('-')]; return { by, bm, bd }; };
// What is wrong with a date of birth, or '' when it is fine.
export const dobProblem = d => { const a = ageOn(dobOf(d), now()); return !dobOf(d) ? 'Pick the day, month and year you were born.' : a === null ? 'That date of birth is not a real date. Check the day.' : a < h18 ? `You need to be ${h18} or over.` : ''; };
// Three lists rather than a calendar, so nobody has to scroll back through decades of months.
export const dobBoxes = (d, attr) => { const p = n => String(n).padStart(2, '0'), y = +now().slice(0, 4), pick = (k, first, l) => `<select ${attr}="${k}" aria-label="${first} of birth"><option value="">${first}</option>${l.map(([v, t]) => `<option value="${v}" ${v === d[k] ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  return `<div class="dob"><p>Date of birth</p><div>${pick('bd', 'Day', [...Array(31)].map((_, i) => [p(i + 1), i + 1]))}${pick('bm', 'Month', MONTHS.map((t, i) => [p(i + 1), t]))}${pick('by', 'Year', [...Array(83)].map((_, i) => [String(y - h18 - i), y - h18 - i]))}</div></div>`; };
const h18 = 18; // accounts are for adults, and the app needs one
export const newSetup = (from = {}) => ({ step: 0, name: '', sex: null, bd: '', bm: '', by: '', cm: '', kg: '', target: '', goal: null, mode: null, level: null, split: 'mix', focus: [], place: null, kit: [], sore: [], hurt: [], own: [], days: [], mins: 45, times: ANY_WEEK, sports: [], sportDays: {}, diet: 'any', avoid: [], cyUse: null, cyKind: null, cyStart: '', cyLen: String(USUAL), pick: null, ...from, build: from.build || [{ name: '', days: [], ex: [] }] });

// "Other": type anything, see straight away what the app makes of it.
export function preview(kind, text, char) {
  if (!text.trim()) return `<p class="dim small">${kind === 'sports' ? 'For example rugby, dancing or rock climbing.' : 'For example tennis elbow or sore left hip.'}</p>`;
  if (kind === 'sports') { const m = matchActivity(text); return `<div class="row">${sprite(m?.pose || 'jacks', 'upperA', char, 96)}<p class="grow">${m ? 'This is how it will look.' : "I don't have a drawing for that yet, so your character will do star jumps."}</p></div>`; }
  const m = matchInjury(text);
  return `<p>${m.areas.length ? `The plan will avoid lifts that load your ${listOf(m.areas)} hardest.` : m.doctor ? "This doesn't change which lifts you get." : NOAREA}</p>${m.doctor ? '<p>Check with a doctor or physio before you start.</p>' : ''}`;
}
export const NOAREA = "I can't tell which part of the body that affects. Add the body part, or tick an area in the list.";
export const otherChip = (kind, o) => `<button class="chip" data-act="other" data-k="${kind}" aria-expanded="${o.kind === kind}" aria-pressed="${o.kind === kind}"><span>Other</span></button>`;
export const otherBox = (kind, o, char) => o.kind !== kind ? '' : `<div class="card stack"><label>${kind === 'sports' ? 'What do you do?' : "What's the injury?"}<input id="other" maxlength="${kind === 'sports' ? 24 : 40}" autocomplete="off" enterkeyhint="done" value="${esc(o.text)}"></label><div id="pv" class="stack" aria-live="polite">${preview(kind, o.text, char)}</div><button class="btn" data-act="addother">Add it</button></div>`;
/* ---------- build your own workouts ---------- */
const REPS = ['3-5', '4-6', '6-8', '6-10', '8-10', '8-12', '10-12', '10-15', '12-15', '12-20', '15-25'];
// Sensible starting sets and reps, which people can then change.
export function ownEx(id, goal) {
  const e = LIB[id], [lo, hi] = e.lo ? [e.lo, e.hi] : e.unit === 'reps' ? [8, 15] : !bigLift(id) ? [10, 15] : { strong: [4, 6], build: [6, 10], lose: [6, 10] }[goal] || [8, 12];
  return { id, sets: 3, lo, hi };
}
const own = (what, i, v, label, on, extra = '') => `<button ${extra || 'class="chip"'} data-act="own" data-do="${what}" data-i="${i}" data-v="${v}" ${on === null ? '' : `aria-pressed="${on}"`}>${label}</button>`;
const ownName = (w, i) => esc(w.name.trim() || `Workout ${i + 1}`);
function ownCard(d, w, i, char) {
  const range = e => `${e.lo}-${e.hi}`, opts = (l, on, t = x => x) => l.map(x => `<option value="${x}" ${x === on ? 'selected' : ''}>${t(x)}</option>`).join('');
  return `<section class="card stack own" id="own-${i}"><label>Workout name<input data-own="${i}" maxlength="${OWN_NAME}" autocomplete="off" autocapitalize="words" value="${esc(w.name)}" placeholder="Workout ${i + 1}"></label>
    <div><p class="dim">Which days?</p><div class="days">${[1, 2, 3, 4, 5, 6, 0].map(x => `<button class="chip" data-act="own" data-do="day" data-i="${i}" data-v="${x}" aria-pressed="${w.days.includes(x)}" aria-label="${DAYS[x]}">${DAYS[x][0]}</button>`).join('')}</div></div>
    ${w.ex.length ? `<ul class="list">${w.ex.map((e, j) => `<li class="item ownex">${sprite(e.id, 'upperA', char, 48)}<div class="grow"><b>${esc(LIB[e.id].name)}</b><div class="two"><label>Sets<select data-act="ownset" data-k="sets" data-i="${i}" data-j="${j}">${opts([...new Set([1, 2, 3, 4, 5, 6, e.sets])].sort((a, b) => a - b), e.sets)}</select></label><label>Reps<select data-act="ownset" data-k="reps" data-i="${i}" data-j="${j}">${opts([...new Set([...REPS, range(e)])].sort((a, b) => parseInt(a) - parseInt(b) || a.split('-')[1] - b.split('-')[1]), range(e), x => x.replace('-', ' to '))}</select></label></div>
      <div class="row">${j ? own('up', i, j, 'Move up', null, `class="link" aria-label="Move ${esc(LIB[e.id].name)} up"`) : ''}${own('cut', i, j, 'Remove', null, `class="link" aria-label="Remove ${esc(LIB[e.id].name)}"`)}</div></div></li>`).join('')}</ul>` : ''}
    ${own('pick', i, 0, w.ex.length ? 'Add or remove exercises' : 'Add exercises', null, 'class="btn"')}${d.build.length > 1 ? own('drop', i, 0, 'Remove this workout', null, 'class="link center"') : ''}</section>`;
}
const buildBody = (d, h) => `<p class="dim">Name each workout, pick its days and choose the exercises.</p>${d.build.map((w, i) => ownCard(d, w, i, h.char)).join('')}${d.build.length < OWN_MAX ? own('add', d.build.length, 0, 'Add another workout', null, 'class="btn"') : ''}`;
function pickView(d, h) {
  const i = d.pick, w = d.build[i], has = new Set(w.ex.map(e => e.id)), a = cleanAnswers(d), kit = kitOf(a), sore = sparing(a);
  return `<div class="stack setup"><h1>${ownName(w, i)}</h1><p class="dim">Tap to add or remove. ${w.ex.length ? `${w.ex.length} of ${OWN_EX} picked.` : 'Four to six is plenty for most people.'}</p>
    ${Object.entries(PARTS).map(([part, ids]) => { const l = ids.filter(id => has.has(id) || LIB[id].needs.every(k => kit.has(k))), n = l.filter(id => has.has(id)).length, on = h.open?.[`pt-${part}`]; return `<details class="card" data-keep="pt-${part}" ${on ? 'open' : ''}><summary>${part}${n ? `: ${n} picked` : ''}</summary><div class="chips">${l.map(id => { const hurt = [...LIB[id].avoid].filter(t => sore.includes(t)); return own('ex', i, id, `${sprite(id, 'upperA', h.char, 48)}<span>${esc(LIB[id].name)}${hurt.length ? `<small>Loads your ${listOf(hurt)}</small>` : ''}</span>`, has.has(id)); }).join('')}</div></details>`; }).join('')}
    ${own('done', i, 0, 'Done', null, 'class="btn main"')}</div>`;
}
const weekList = (a, p) => a.mode === 'moves' && !Object.values(a.sportDays).some(d => d.length) ? `<div class="card"><h2>Any day you like</h2><p>${a.sports.map(s => SPORTS[s].name).join(', ')}</p></div>` : `<ul class="list">${[1, 2, 3, 4, 5, 6, 0].map(i => { const w = p.week[i], s = a.sports.filter(x => a.sportDays[x].includes(i)).map(x => SPORTS[x].name).join(', '); return `<li class="planday" data-s="${w}"><b>${DAYS[i].slice(0, 3)}</b><span class="grow">${w === 'rest' ? (s ? '' : '<span class="dim">Rest</span>') : `<span class="tag">${esc(p.names?.[w] || NAMES[w])}</span><span class="dim small">${p.ex[w].map(e => LIB[e.id].name).join(', ')}</span>`}${s ? `<span class="small">${s}</span>` : ''}</span></li>`; }).join('')}</ul>`;
/* ---------- how the week is split, and which muscles get extra ---------- */
function focusBody(d, a) {
  const n = a.days.length, fits = partsFit(a), parts = fits && d.split === 'parts';
  return `<p class="dim">How should your week be split?</p><div class="chips">${chip('split', 'mix', `${SPLITS.mix}<small>${n < 4 ? 'Whole body every session' : n === 4 ? 'Upper body and lower body days' : 'Upper, lower, push and pull days'}. Suits most people, as most muscles get worked twice a week.</small>`, !parts)}${fits ? chip('split', 'parts', `${SPLITS.parts}<small>${{ 3: 'Chest and triceps, back and biceps, legs and shoulders', 4: 'Chest, back, legs and shoulders days', 5: 'Chest, back, legs, shoulders and arms days' }[Math.min(n, 5)]}.</small>`, parts) : ''}</div>${fits ? '' : `<p class="dim small">${n < 3 ? 'With 3 days or more you can also train a muscle group each day.' : 'Training a muscle group each day needs more equipment, or fewer sore spots, than you have right now.'}</p>`}
    <p class="dim">Anything to focus on? Pick up to ${FOCUS_MAX}, or none.</p>${many(d, 'focus', FOCUS)}<p class="dim small">These get more sets and come earlier in your sessions. Everything else is still trained.</p>`;
}
// The cycle questions, shared by the first-run screens and the page under More. act is what the chips do and attr marks the boxes.
export const cycleOf = d => ({ kind: d.cyKind, start: d.cyStart, len: d.cyLen });
export const cycleFields = (d, act, attr) => `<p class="dim">Your periods are</p><div class="chips">${Object.entries(KINDS).map(([v, l]) => `<button class="chip" data-act="${act}" data-k="cyKind" data-v="${v}" aria-pressed="${d.cyKind === v}"><span>${l}</span></button>`).join('')}</div>
  ${d.cyKind === 'regular' ? `<label>First day of your last period<input type="date" ${attr}="cyStart" max="${now()}" value="${esc(d.cyStart)}"></label><label>Usual cycle length in days<input ${attr}="cyLen" inputmode="numeric" autocomplete="off" maxlength="2" value="${esc(d.cyLen)}"></label><p class="dim small">Count from the first day of one period to the day before the next. Not sure? Leave it at ${USUAL}.</p>` : d.cyKind ? '<p class="dim">Your cycle won’t be guessed. The app asks how you feel before each workout and fits it to that.</p>' : ''}
  <p class="dim small">This only changes workouts. Don’t use it to avoid or plan a pregnancy. If you’re pregnant or have just had a baby, ask your doctor or midwife about training first. See a doctor if your periods stop, change a lot or are very painful.</p>`;
const between = (v, a, b) => v !== null && v >= a && v <= b;
const STEPS = [
  null,
  // First, so the character and everything after it is already in the chosen style. People redoing their plan have the switch under More.
  { title: 'Who are you?', body: d => `<label>Name your character<input data-q="name" maxlength="12" autocomplete="off" autocapitalize="words" value="${esc(d.name)}" placeholder="Player 1"></label>
      <p class="dim">Gender</p>${one(d, 'sex', { m: 'Male', f: 'Female', x: 'Rather not say' })}<p class="dim small">This sets your character's look and helps estimate your calories. You can change the look next.</p>`,
    check: d => !d.sex && 'Pick a gender, or Rather not say.' },
  { title: 'Make it look like you', body: (d, h) => h.look() },
  { title: 'About your body', body: (d, h) => `${dobBoxes(d, 'data-q')}<div class="two">${field(d, 'cm', 'Height (cm)')}${field(d, 'kg', 'Weight (kg)')}</div><p class="dim small">${h.online ? 'Saved on this phone and in your account.' : 'Stays on this phone.'} It is only used to work out your food and starting weights, and to celebrate your birthday.</p>`,
    check: d => dobProblem(d) || (!between(num(d.cm), 120, 230) ? 'Enter your height in cm, 120 to 230.' : !between(num(d.kg), 30, 300) && 'Enter your weight in kg, 30 to 300.') },
  { later: true, title: "What's your main goal?", body: d => `${one(d, 'goal', GOALS)}${d.goal === 'lose' ? field(d, 'target', 'Target weight (kg), if you have one') : ''}`,
    check: d => { if (!d.goal) return 'Pick a goal.'; const t = num(d.target), min = 18.5 * (num(d.cm) / 100) ** 2; if (d.goal === 'lose' && String(d.target).trim()) { if (t === null) return 'Use a number for your target weight.'; if (t >= num(d.kg)) return 'Your target should be below your weight now.'; if (t < min) return `That is below a healthy weight for your height. Try ${Math.ceil(min)} kg or more.`; } return false; } },
  { later: true, title: 'What do you want from +EXP?', body: d => `${one(d, 'mode', MODES)}<p class="dim">${d.mode === 'moves' ? 'Pick things like Pilates or a sport, tick them off, and get meals to match. No gym questions.' : d.mode === 'own' ? 'You choose the exercises, sets, reps and days. The app tracks your weights and tells you when to go up.' : d.mode ? 'Workouts with sets, reps and weights, plus meals and any activities you do.' : ''}</p>`,
    check: d => !d.mode && 'Pick one.' },
  { later: true, lift: true, auto: true, title: 'How long have you been lifting?', body: d => one(d, 'level', LEVELS), check: d => !d.level && 'Pick your experience.' },
  { later: true, lift: true, title: 'Where do you train?', body: d => `${one(d, 'place', PLACES)}${d.place === 'home' ? `<p class="dim">What do you have?</p>${many(d, 'kit', KIT)}` : ''}`,
    check: d => !d.place ? 'Pick where you train.' : d.place === 'home' && !d.kit.length && 'Tick what you have, or choose No equipment.' },
  { later: true, lift: true, auto: true, title: 'Which days can you train?', body: d => `${dayRow('days', d.days)}<p class="dim">${d.days.length ? `${d.days.length} day${d.days.length > 1 ? 's' : ''} a week. ` : ''}${d.level === 'fresh' ? 'Pick 2 to 4. Three is a great start.' : 'Pick 2 to 6. Three or four suits most people.'}</p>
      <p class="dim">How long is a session?</p><div class="chips three-up">${[30, 45, 60].map(m => chip('mins', m, `${m} min`, d.mins === m)).join('')}</div>`,
    check: d => d.days.length < 2 ? 'Pick at least 2 days.' : d.days.length > maxDays(d) && `Pick ${maxDays(d)} days at most.` },
  { later: true, lift: true, title: 'Anything sore or injured?', body: (d, h) => `<div class="chips two-up">${Object.entries(SORE).map(([v, l]) => chip('sore', v, l, d.sore.includes(v))).join('')}${d.hurt.map(x => chip('hurt', esc(x), esc(x), true)).join('')}${otherChip('hurt', h.other)}</div>${otherBox('hurt', h.other, h.char)}<p class="dim">Leave blank if you're fine. ${d.mode === 'own' ? 'The app points out exercises that load these.' : 'The plan will avoid the lifts that load these most.'}</p><p class="dim small">This is general fitness guidance, not medical advice. If you have an injury, a health condition or are pregnant, check with a doctor or physio first, and stop if something hurts.</p>` },
  { later: true, lift: true, cycle: true, title: 'Fit workouts around your cycle?', body: d => `<p class="dim">Each part of your cycle can suggest a different session. How you feel that day always comes first, and easier sessions earn full EXP.</p>${one(d, 'cyUse', { y: 'Yes', n: 'No thanks' })}${d.cyUse === 'y' ? cycleFields(d, 'q', 'data-q') : ''}<p class="dim small">Optional. Your answers stay on this phone.</p>`,
    check: d => d.cyUse === 'y' && cycleProblem(cycleOf(d), now()) },
  { later: true, lift: true, auto: true, title: 'What do you want to work on?', body: d => focusBody(d, answers(d)) },
  { later: true, own: true, title: 'Build your workouts', body: buildBody, check: d => ownProblem(d.build) },
  { later: true, title: d => d.mode === 'moves' ? 'What do you do?' : 'Do you do anything else?', check: d => d.mode === 'moves' && !d.sports.length && 'Pick at least one activity.', body: (d, h) => `<div class="chips two-up">${Object.entries(SPORTS).filter(([k, s]) => !s.own || d.own.includes(s.name) || d.sports.includes(k)).map(([k, s]) => chip('sports', k, s.name, d.sports.includes(k), sprite(poseOf(k), 'upperA', h.char, 48))).join('')}${otherChip('sports', h.other)}</div>${otherBox('sports', h.other, h.char)}
      ${d.sports.length ? `<h2>Usual days (optional)</h2><p class="dim">${d.mode !== 'moves' ? 'No set days? Leave these blank. If you pick some, your plan works around them.' : d.sports.some(s => d.sportDays[s]?.length) ? 'Do all of these in a week to level up.' : 'Not sure which days? Leave these blank, and pick how many times a week instead.'}</p>${d.sports.map(s => `<p>${SPORTS[s].name}</p>${dayRow(`sd:${s}`, d.sportDays[s] || [])}`).join('')}${d.mode === 'moves' && !d.sports.some(s => d.sportDays[s]?.length) ? `<h2>Weekly goal</h2><p class="dim">How many times a week will you train? Any activity, any day. Hit it to level up.</p><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(n => chip('times', n, n, d.times === n)).join('')}</div>` : ''}` : `<p class="dim">Each one gets its own tick box, and EXP.${d.mode === 'moves' ? '' : ' Skip this if you just lift.'}</p>`}${d.mode === 'moves' ? '<p class="dim small">This is general fitness guidance, not medical advice. If you have an injury, a health condition or are pregnant, check with a doctor or physio first, and stop if something hurts.</p>' : ''}` },
  { later: true, title: 'How do you eat?', body: d => `${one(d, 'diet', DIETS)}<p class="dim">Leave out</p>${many(d, 'avoid', AVOID)}<p class="dim small">With an allergy, always check the packet as well. The app only knows the main ingredients.</p>` },
  { later: true, title: 'Your plan', body: (d, h) => {
    const a = answers(d), p = planOf(d, a);
    return `<ul class="why">${reasons(a, p).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      ${weekList(a, p)}
      ${h.redo ? '<p class="dim">This replaces your current plan from today. Your log, EXP and level are kept.</p>' : ''}`;
  } },
];
// The living room under the questions. The character is separate from the sofa so it can get up and leave.
export const sceneArt = char => `<h1>Let's go!</h1><div class="room">${sprite('sofa', 'upperA', char, 160)}${sprite('tv', 'upperA', char, 160)}<div class="hero-me">${['sit', 'leap', 'dash'].map(k => `<div class="${k}">${sprite(k, 'upperA', char, 160)}</div>`).join('')}</div></div>`;
export const LAST = STEPS.length - 1, BUILD = STEPS.findIndex(s => s?.own);
export const asksCycle = d => d.mode !== 'moves' && ['f', 'x'].includes(d.sex);
// Activities-only people skip the lifting questions. People building their own skip the ones a plan is worked out from.
const skipped = (s, d) => (s?.own && d.mode !== 'own') || (s?.auto && d.mode === 'own') || (s?.lift && d.mode === 'moves') || (s?.cycle && !asksCycle(d));
export const move = (d, by) => { do d.step += by; while (skipped(STEPS[d.step], d)); };
export const problem = d => STEPS[d.step]?.check?.(d) || false;

export function setupView(d, h) {
  if (d.step === 0) return `<div class="welcome"><div class="logo"><h1>+EXP</h1><p>Train. Earn EXP. Level up.</p></div>
    <div class="stack"><button class="btn main" data-act="qnext">${h.invite && h.online && !h.email && !h.redo ? 'Sign in with my email' : 'Press start'}</button>${h.redo ? '<button class="link center" data-act="qcancel">Back to my app</button>' : `${h.online ? h.email ? `<p class="center">Signed in as ${esc(h.email)}</p>` : h.invite ? '<p class="center">New or returning, start here.</p>' : '<button class="btn" data-act="acct" data-m="in">Sign in</button><button class="link center" data-act="acct" data-m="up">New here? Sign up</button>' : ''}<button class="link center" data-act="import">I have a backup file</button>`}</div></div>`;
  if (d.step === BUILD && d.pick != null && d.build[d.pick]) return pickView(d, h);
  if (d.only === 'focus') { const a = cleanAnswers(d); return `<div class="stack setup"><h1>Muscle focus</h1>${focusBody(d, a)}<h2>Your new week</h2>${weekList(a, buildPlan(a))}<p class="dim">This replaces your current workouts. Your log, EXP and level are kept.</p><div class="row"><button class="btn" data-act="qcancel">Cancel</button><button class="btn main" data-act="focussave">Save</button></div></div>`; }
  if (d.only) return `<div class="stack setup"><h1>Your workouts</h1>${buildBody(d, h)}<p class="dim">This replaces your current workouts. Your log, EXP and level are kept.</p><div class="row"><button class="btn" data-act="qcancel">Cancel</button><button class="btn main" data-act="ownsave">Save</button></div></div>`;
  const s = STEPS[d.step], shown = STEPS.map((x, i) => i).filter(i => i && !skipped(STEPS[i], d));
  return `<div class="stack setup"><div data-s="upperB">${h.bar(shown.indexOf(d.step) + 1, shown.length, 'steps')}</div><h1>${typeof s.title === 'function' ? s.title(d) : s.title}</h1>${s.later && !h.redo ? '<p class="dim later">You can change this later under More.</p>' : ''}${s.body(d, h)}
    <div class="row"><button class="btn" data-act="qback">Back</button><button class="btn main" data-act="${d.step === LAST ? 'qdone' : 'qnext'}">${d.step === LAST ? 'Use this plan' : 'Next'}</button></div>
    ${h.redo ? '<button class="link center" data-act="qcancel">Cancel and keep my current plan</button>' : ''}</div>`;
}
export { buildPlan, calories };
