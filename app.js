import { PROGRAM, WEEK, NAMES, LIB, REST_LONG, REST_SHORT, useProgram, sessionEx, similar } from './program.js';
import * as C from './coach.js';
import { sprite, foeArt, season, cleanLook, SKINS, HAIRS, STYLES, PARTNER, PARTNER_M, FITS, ROOMS, unlockedAt, nextUnlock } from './sprites.js';
import { cooldownFor, warmupFor } from './warm.js';
import { ageOn, SPORTS, sparing, kitOf, GOALS, DAYS, calories, cleanAnswers, poseOf, addOwn, cleanText, ownPlan, ownProblem, OWN_MAX, OWN_EX, FOCUS_MAX, MINI_EXP, BOSS_EXP, buildPlan } from './plan.js';
import { matchInjury } from './match.js';
import * as Q from './setup.js';
import * as F from './meals.js';
import * as Y from './cycle.js';
import * as K from './week.js';
import * as A from './checkin.js';
import * as S from './side.js';
import { FRESH, freshDue, freshSwaps, freshKept, freshWeeks, gains, useFresh } from './fresh.js';
import * as Cloud from './cloud.js';
import * as Remind from './remind.js';
import { OWNER, TESTERS, HOME, MOVED, INVITE } from './config.js';
import { TIPS, GRIP } from './tips.js';
import { HATS, PETS, DECOR, LOOT, COIN, PRICE, GAMES, DASH, BOSSES, TEAM, AREAS, STOPS, EGGS, areaOf, land, buddy, stageOf, nextGrow, stageFor, bossOf, pix, pet, chest, prop, decor, setHd, hd16 } from './loot.js';
import { play, victor } from './game.js';

const KEY = 'workout-coach:v1';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => C.iso(new Date());
// True on a copy of the app at an old address, once it has a new one
const EARLY = 'workout-coach:early', elsewhere = !!HOME && location.origin !== new URL(HOME).origin && location.hostname !== 'localhost';
if (elsewhere && new URLSearchParams(location.search).has('move')) { try { localStorage.setItem(EARLY, '1'); } catch { /* the link works again next time */ } history.replaceState(null, '', location.pathname + location.hash); }
const left = elsewhere && (MOVED || !!localStorage.getItem(EARLY));
const homeUrl = () => left ? HOME : new URL('./', location.href).href;

let state = C.emptyState(), broken = null;
try { const raw = localStorage.getItem(KEY); if (raw) state = C.validate(JSON.parse(raw)); }
catch (e) { broken = localStorage.getItem(KEY); }
useProgram(state.program);
// Badges already earned when they first appear are simply there, with no celebration.
// Food targets use age, so it follows the date of birth.
const keepAge = () => { const a = state.me && ageOn(state.dob, C.iso(new Date())); if (a) state.me.age = a; };
const seedBadges = () => { keepAge(); state.egg ??= Math.floor(Math.random() * EGGS); state.badges ??= C.badges(state, C.iso(new Date())).filter(b => b.got).map(b => b.id); };
seedBadges();

let ui = { tab: 'today', day: today(), seen: today(), edit: null, doneMsg: null, lift: 'bench', update: null, other: { kind: null, text: '' } };

// Someone who already has a log or typed-in info keeps their plan and never sees the first-run questions.
const isNew = () => !broken && !state.onboarded && !state.sessions.length && !state.active && !state.body.length && !Object.keys(state.known).length;
const DRAFT = 'workout-coach:setup';
if (isNew()) { ui.setup = Q.newSetup(); try { ui.setup = { ...ui.setup, ...JSON.parse(sessionStorage.getItem(DRAFT) || '{}') }; ui.setup.own.forEach(addOwn); state.look = cleanLook(ui.setup.look || state.look); } catch { /* start again */ } }

function save() {
  state.own = Object.entries(SPORTS).filter(([k, s]) => s.own && (state.sports.includes(k) || Object.keys(state.act[k] || {}).length)).map(([, s]) => s.name);
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { toast('Could not save. Export a backup now.'); }
  Cloud.changed(); pairSoon(); remindSoon();
}
// When a log is about to be replaced, the old one is set aside on this phone so it can be brought back.
const OLD = 'workout-coach:earlier';
const earlier = () => { try { const l = JSON.parse(localStorage.getItem(OLD)); return Array.isArray(l) ? l : []; } catch { return []; } };
function setAside(old, next) {
  if (!C.loses(old, next)) return;
  let list = [{ at: Date.now(), state: old }, ...earlier()].slice(0, 5);
  while (list.length) { try { localStorage.setItem(OLD, JSON.stringify(list)); return; } catch { list = list.slice(0, -1); } }
}
// Cycle workouts. The answers live in their own place on this phone. state.cycle, which goes online with the log, is only filled when the person ticks the box.
const CYCLE = 'workout-coach:cycle';
let cyc = null;
const cycKeep = () => { try { cyc ? localStorage.setItem(CYCLE, JSON.stringify(cyc)) : localStorage.removeItem(CYCLE); } catch { toast('Could not save. Export a backup now.'); } };
function cycLoad() {
  try { const r = JSON.parse(localStorage.getItem(CYCLE)), c = Y.clean(r); cyc = c && { ...c, online: r.online === true, uid: r.uid, ...(Y.isDay(r.day?.date) && { day: { date: r.day.date, feel: Y.FEELS[r.day.feel] ? r.day.feel : null, plain: r.day.plain === true } }), ...(Y.HOWS[r.now?.how] && { now: r.now }) }; } catch { cyc = null; }
}
// Someone else signing in on this phone never sees them.
const cycle = () => { const id = Cloud.account()?.uid; if (cyc?.uid && id && cyc.uid !== id) { cyc = null; cycKeep(); } return cyc; };
const cycFollow = () => { const was = cycle(), next = Y.follow(was, state.cycle); if (next !== was) { cyc = next && { ...next, uid: Cloud.account()?.uid }; cycKeep(); } };
// New answers. online: whether they go in the account too.
function cycSet(o, online = !!cycle()?.online) {
  const was = cycle(); cyc = { ...Y.clean({ ...o, at: Date.now() }), online, uid: Cloud.account()?.uid, ...(was?.day && { day: was.day }), ...(was?.now && { now: was.now }) }; cycKeep();
  if (online) state.cycle = Y.clean(cyc); else if (was?.online) { state.cycle = { off: cyc.at }; cycScrub(); } save();
}
const cycScrub = () => { const l = earlier(); if (l.length) try { localStorage.setItem(OLD, JSON.stringify(l.map(x => ({ ...x, state: { ...x.state, cycle: null } })))); } catch { /* smaller than what was there */ } };
function cycDrop() { const known = !!(cyc?.online || state.cycle?.kind); cyc = null; cycKeep(); cycScrub(); if (known) state.cycle = { gone: Date.now() }; save(); }
const cycCan = () => !C.noLifts() && (['f', 'x'].includes(state.me?.sex) || !!cycle() || owner());
// What today's workout should be like. Nothing changes in a lighter week, which is already half the sets.
const cycToday = d => d === today() && cycle() && !C.noLifts() && !C.isLight(state, d) ? Y.plan(cyc, d) : null;
const cycNow = () => { const n = cycle()?.now; return n && n.id === state.active?.id ? n.how : null; };
const cycFits = id => { const me = state.me?.place ? state.me : null; return !me || (LIB[id].needs.every(k => kitOf(me).has(k)) && ![...LIB[id].avoid].some(t => sparing(me).includes(t))); };
// The workout as it will be done: the same slots, with gentler exercises on an easier day.
function cycList(w, how) {
  const list = C.usual(state, w); if (how !== 'easy') return list;
  const ids = Y.gentler(list.map(e => e.id), cycFits); return list.map((e, i) => ids[i] === e.id ? e : C.resolve(state, PROGRAM[w].ex[i], ids[i] === PROGRAM[w].ex[i].id ? null : ids[i]));
}
function cycCard(y) {
  const p = y.phase, b = y.how === y.idea ? '' : 'plain', h = Y.HOWS[y.how];
  return `<section class="card stack" id="cycle"><h2>How do you feel today?</h2>${p ? `<p class="dim">Day ${p.n}. ${p.late ? 'Your period was due.' : `${Y.PHASES[p.id]}.`}</p>` : cyc.kind === 'regular' ? '<p class="dim">Tell the app when your last period started to get ideas for each part of your cycle.</p>' : ''}
    <div class="chips three-up">${Object.entries(Y.FEELS).map(([k, l]) => `<button class="chip" data-act="cyfeel" data-v="${k}" aria-pressed="${y.feel === k}"><span>${l}</span></button>`).join('')}</div>
    <p><b>${h.name}.</b> ${h.text}</p>${y.idea !== 'normal' ? `<button class="btn" data-act="cyplain">${b ? `Go back to: ${Y.HOWS[y.idea].name.toLowerCase()}` : 'Do my normal session instead'}</button>` : ''}
    ${cyc.kind === 'regular' && (!p || p.due) ? '<button class="btn" data-act="cystart">My period started</button>' : ''}</section>`;
}
cycLoad(); cycFollow();
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200); }
function ask(title, text, ok, no = 'Cancel') {
  const d = $('#dlg');
  d.innerHTML = `<h2>${esc(title)}</h2><p class="dim" style="margin-top:8px">${esc(text)}</p><div class="row"><button class="btn" value="">${esc(no)}</button><button class="btn main" value="ok">${esc(ok)}</button></div>`;
  d.returnValue = ''; d.showModal();
  return new Promise(res => {
    d.querySelectorAll('button').forEach(b => { b.onclick = () => d.close(b.value); });
    d.addEventListener('close', () => res(d.returnValue === 'ok'), { once: true });
  });
}

/* ---------- helpers ---------- */
const sName = (w, s) => s ? s.name || NAMES[s.workout] : PROGRAM[w]?.name || NAMES[w] || 'Rest'; // a logged session keeps the name it had
const partner = () => state.look.fem ? [PARTNER_M, 'him'] : [PARTNER, 'her'];
const dayName = d => C.parse(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const doneOn = d => state.sessions.find(s => s.done && s.date === d);
const entryEx = en => { for (const w of Object.values(PROGRAM)) for (const b of w.ex) { if (b.id === en.id) return C.resolve(state, b); const s = b.swaps?.find(x => x.id === en.id); if (s) return C.resolve(state, b, s.id); } return C.loggedExercises(state).get(en.id); };
const activeEx = i => { const a = state.active, b = sessionEx(a)[i]; return C.resolve(state, b, a.entries[i].id === b.id ? null : a.entries[i].id); };
const need = i => C.setCount(activeEx(i), state.active.light, state.active.easy) + (i === 0 && cycNow() === 'plus' ? 1 : 0);
const earned = i => C.setsDone(state, state.active, sessionEx(state.active)[i]) * C.XP.set;
const range = e => `${e.lo}-${e.hi}${e.each ? ' each side' : ''}`;
const targetLine = e => { const t = C.targetFor(state, e); return t ? C.setsText(e, t.sets, t.hi) : `${range(e)} reps. No weight logged yet`; };
const isDone = i => { const en = state.active.entries[i]; return !!en.done || en.sets.length >= need(i); };
const nextIncomplete = from => { const n = state.active.entries.length; for (let k = 0; k < n; k++) { const i = (from + k) % n; if (!isDone(i)) return i; } return -1; };
const myName = () => state.name || 'Player 1';
const tickBox = on => `<span class="box">${on ? `<svg viewBox="3 6 10 8" shape-rendering="crispEdges" aria-hidden="true">${TICK}</svg>` : ''}</span>`;
const markBtn = (i, on, name, extra = '') => `<button class="tick" role="checkbox" aria-checked="${on}" aria-label="Mark ${esc(name)} complete" data-act="mark" data-i="${i}" ${extra}>${tickBox(on)}</button>`;
// Pixel-art weight plate, drawn on a 16x16 grid from circle tests so it stays crisp at any size.
const PLATE = ['', ''];
for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
  const r = Math.hypot(x - 7.5, y - 7.5), cell = `M${x} ${y}h1v1h-1z`;
  if (r < 8 && r > 1.6) PLATE[0] += cell;
  if (r < 8 && r > 4.6) PLATE[1] += cell;
}
const TICK = '<path d="M4 7h2v2h2v-1h1v-1h1v-1h1v-1h2v2h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1z" fill="var(--on)"/>';
const HUE = { upperA: 'red', fullA: 'red', push: 'red', lowerA: 'blue', fullB: 'blue', pull: 'blue', upperB: 'orange', fullC: 'orange', lowerB: 'green', legs: 'green', act: 'purple' };
const plateIcon = (s, kind) => hd16() ? hd16().prop(`${kind === 'done' ? 'tick' : 'plate'}:${HUE[s] || 'iron'}`, 64, 'px') : `<svg class="px" data-s="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${kind === 'done' ? `<path d="${PLATE[0]}M6 6h4v4h-4z"/>${TICK}` : kind === 'big' ? `<path d="${PLATE[0]}"/><path d="M4 3h3v1h-2v1h-1v2h-1v-3h1z" fill="#fff" opacity=".7"/><path d="M6 5h4v1h1v4h-1v1h-4v-1h-1v-4h1zM7 7v2h2v-2z" fill="var(--steel)" fill-rule="evenodd"/>` : `<path d="${PLATE[1]}"/>`}</svg>`;
const bar = (on, n, what = 'sets') => `<div class="bar" role="img" aria-label="${on} of ${n} ${what} done">${[...Array(n)].map((_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</div>`;
const nextTraining = d => { let n = d, k = 0; do n = C.addDays(n, 1); while ((C.planFor(state, n) === 'rest' || doneOn(n)) && ++k < 60); return n; };
const note = (tone, title, text, extra = '') => `<div class="card note ${tone}"><p><b>${esc(title)}</b>${esc(text)}</p>${extra}</div>`;

/* ---------- today ---------- */
// Activities to show on a day with no workout. Someone with workouts sees planned ones from when their week was set, so past weeks don't change.
const moveDay = d => C.beforeStart(state, d) ? [] : C.activitiesOn(state, d).filter(a => C.noLifts() || C.didActivity(state, a, d) || d >= (state.planFrom || today()));
function weekStrip() {
  const m = C.monday(ui.day);
  return `<div class="week">${[...Array(7)].map((_, i) => {
    const d = C.addDays(m, i), done = doneOn(d), w = done?.workout || C.planFor(state, d);
    return `<button class="day ${d === today() ? 'today' : ''}" data-act="day" data-d="${d}" aria-pressed="${d === ui.day}" aria-label="${dayName(d)}, ${sName(w, done)}${done ? ', done' : ''}${state.sports.filter(a => C.didActivity(state, a, d)).map(a => `, ${SPORTS[a].name} done`).join('')}"><span>${'MTWTFSS'[i]} ${C.parse(d).getDate()}</span>${w === 'rest' && moveDay(d).length ? plateIcon('act', state.sports.some(a => C.didActivity(state, a, d)) ? 'done' : '') : w === 'rest' ? '<i class="rest"></i>' : plateIcon(w, done ? 'done' : '')}<i class="pil ${state.sports.some(a => C.didActivity(state, a, d)) ? 'on' : ''}"></i></button>`;
  }).join('')}</div>`;
}
function alerts() {
  const t = today(), out = [];
  if (broken) out.push(note('warn', 'Your saved data could not be read. ', 'Save the raw copy before doing anything else, then import your last backup.', '<button class="btn" data-act="raw">Save raw copy</button>'));
  const special = { birthday: ['Happy birthday! ', `Have a good one, ${myName()}. Today's training can wait if you're celebrating.`], santa: ['Merry Christmas! ', 'Rest, eat and enjoy it.'], witch: ['Happy Halloween! ', 'No tricks today, just training.'] }[C.hatFor(state, t)] || (t.endsWith('-01-01') && ['Happy New Year! ', 'Your levels, badges and bests all carry on.']) || (t.endsWith('-12-31') && ['Last day of the year. ', 'See you in the next one.']);
  if (askNow()) out.push(note('good', `How’s +EXP going${state.name ? `, ${myName()}` : ''}? `, 'Score a few things from 1 to 5. It takes about a minute and helps decide what gets fixed next.', '<button class="btn main" data-act="check">Give my scores</button><button class="link" data-act="checklater">Not now</button>'));
  const mini = C.nextMini(state, t); if (mini) out.push(note('good', 'A mini game is ready. ', `Play ${esc(mini.name)} to hit ${esc(C.nextStage(state, t).foe)} harder.`, '<button class="btn" data-act="mini">Play</button>'));
  const extra = C.bossesWaiting(state); if (extra) out.push(note('good', `${extra > 1 ? `${extra} boss fights are` : 'Your boss fight is'} ready. `, `Beat ${C.nextStage(state, t).foe} and open your chest.`, '<button class="btn" data-act="play">Play</button>'));
  if (C.teamBoss(state, t)?.waiting) out.push(note('good', `You and ${esc(state.mate.name)} wore down ${C.teamBoss(state, t).boss[0]}! `, 'Land the final blow for a team chest.', '<button class="btn" data-act="playteam">Final blow</button>'));
  if (special && ui.day === t) out.push(note('good', ...special));
  if (ui.update && ui.later) out.push(note('', 'An update is ready. ', 'Your log is not affected.', `${newsList()}<button class="btn" data-act="update">Update now</button>`));
  if (!ui.update && ui.news?.length && state.onboarded) out.push(note('', 'The app has updated. ', 'What’s new:', `${newsList()}<button class="btn" data-act="newsok">Got it</button>`));
  if (!broken && !state.sessions.length && !state.active && !Object.keys(state.known).length && state.program && Object.values(PROGRAM).some(w => w.ex.some(e => e.unit !== 'reps'))) out.push(note('', 'Know your weights?', 'Add recent lifts and every session starts with a target. Otherwise just pick a weight as you go.', '<button class="btn" data-act="lifts">Enter my lifts</button>'));
  if (state.next) { const p = state.next.program, acts = p.moves || {}; out.push(note('good', `Your new week starts ${C.longDate(state.next.from).slice(0, -5)}. `, `${[1, 2, 3, 4, 5, 6, 0].filter(i => p.week[i] !== 'rest' || acts[i]).map(i => `${DAYS[i].slice(0, 3)}: ${p.week[i] === 'rest' ? SPORTS[acts[i]].name : esc(p.names?.[p.week[i]] || NAMES[p.week[i]])}`).join(', ') || 'Just your activities'}. Until then, nothing changes.`, '<button class="link" data-act="nextno">Cancel the change</button>')); }
  const fall = C.fallingLifts(state, t), weeks = C.trainedWeeksSinceLight(state, t), light = C.isLight(state, t);
  if (light) out.push(note('good', 'Lighter week. ', 'Half the sets at about the same weights. Targets stay where they are.', '<button class="link" data-act="light">Go back to a normal week</button>'));
  else {
    const btn = '<button class="btn" data-act="light">Make this a lighter week</button>';
    if (fall.length >= 2) out.push(note('warn', `${fall.map(e => e.name).join(' and ')} have dropped twice in a row. `, 'Add 150-200 calories a day or take a lighter week.', (state.food.tuned && C.daysBetween(state.food.tuned.date, t) < 14 ? '' : `<button class="btn" data-act="tune" data-n="${C.TUNE}">Add ${C.TUNE} calories a day</button>`) + btn));
    else if (weeks >= 5) out.push(note('warn', 'Lighter week due. ', `You have trained ${weeks} weeks since the last one.`, btn));
  }
  const n = state.sessions.filter(s => s.done && (!state.lastBackup || s.date > state.lastBackup)).length;
  if (Cloud.moved()) out.push(note('warn', 'Sign up once more. ', 'Accounts have moved to a new home. Your log is safe on this phone, but it is not saving online until you do.', '<button class="btn" data-act="acct" data-m="up">Sign up</button>'));
  if (Cloud.account()?.out) out.push(note('warn', 'Sign in again. ', 'Your log is safe on this phone, but it has stopped saving online.', '<button class="btn" data-act="acct" data-m="in">Sign in</button>'));
  if (n >= 4 && !Cloud.account()) out.push(note('', `${n} sessions since your last backup. `, 'Clearing Chrome site data would erase them.', '<button class="btn" data-act="backup">Save backup</button>'));
  return out.join('');
}
const wrote = t => t ? `<span class="wrote">${esc(t)}</span>` : '';
// Pilates asks which class it was, and picking one ticks it off. Both can add the dumbbells used, light and heavy.
const classBox = d => {
  const c = state.classes?.[d], on = C.didActivity(state, 'pilates', d); if (!on && ui.pick !== d) return ''; const said = c && C.handText(c), last = c && !said && C.lastHand(state, d);
  return `<div class="jot class-box"><p>${on ? 'Which class?' : '<b>Which class was it?</b> Pick one to tick it off.'}</p><div class="chips two-up" role="group" aria-label="Which class">${Object.entries(C.CLASSES).map(([k, l]) => `<button class="chip" data-act="class" data-k="${k}" data-d="${d}" aria-pressed="${c?.kind === k}">${l}</button>`).join('')}</div>${c ? `<p>What dumbbells did you use?</p><p class="dim small">In kg, for each hand.${last ? ` Last time: ${last}.` : c.kg?.length ? ` You logged ${said} before.` : ''}</p>${Object.entries(C.LOADS).map(([l, name]) => `<p class="dim">${name}</p><div class="hands" role="group" aria-label="${name} dumbbells, in kg">${C.HAND.map(k => `<button class="chip" data-act="hand" data-l="${l}" data-v="${k}" data-d="${d}" aria-pressed="${c[l] === k}" aria-label="${name}, ${k} kg">${k}</button>`).join('')}</div>`).join('')}<div class="chips"><button class="chip" data-act="hand" data-d="${d}" aria-pressed="${c.kg?.length === 0}">No dumbbells</button></div>` : ''}</div>`;
};
const actText = (id, d) => [C.classText(state, id, d), C.activityNote(state, id, d)].filter(Boolean).join('. ');
const activities = d => {
  if (d > today() || C.beforeStart(state, d)) return '';
  const [pal, side] = partner(), snack = F.snackFor(state, d);
  return state.sports.map(id => {
    const on = C.didActivity(state, id, d), n = C.activityInWeek(state, id, d), due = state.sportDays[id]?.includes(C.parse(d).getDay());
    return `<button class="check" role="checkbox" aria-checked="${on}" data-act="activity" data-id="${id}" data-d="${d}"><span class="box">${on ? `<svg viewBox="3 6 10 8" shape-rendering="crispEdges" aria-hidden="true">${TICK}</svg>` : ''}</span><span class="grow"><b>${SPORTS[id].name}</b><span class="dim">${on ? (id === 'pilates' && state.classes?.[d] ? `${C.CLASSES[state.classes[d].kind]} done` : 'Done') : due ? 'On your plan' : 'Tick if you did it'}. ${n} this week</span></span><span class="duo">${id === 'pilates' ? sprite('teaser', 'upperA', state.look, 48) + sprite('teaser', side, pal, 48, true) : sprite(poseOf(id), 'upperA', state.look, 56)}</span></button>${id === 'pilates' ? classBox(d) : ''}${on ? `<label class="jot">What did you do?<textarea rows="2" maxlength="${C.NOTE}" data-actnote="${id}" data-d="${d}" placeholder="How long, how far, how it felt">${esc(C.activityNote(state, id, d))}</textarea></label>` : ''}`;
  }).join('') + (snack ? `<button class="link" data-act="tab" data-t="meals">Training snack: about ${Math.round(snack.kcal / 10) * 10} kcal</button>` : '');
};
// A workout whose day went by. It asks once for each, on this phone.
const ASKED = 'workout-coach:missed';
const asked = () => { try { return JSON.parse(localStorage.getItem(ASKED)) || []; } catch { return []; } };
const askedNow = k => { try { localStorage.setItem(ASKED, JSON.stringify([...asked(), k].slice(-20))); } catch { /* it asks again */ } };
const weekday = d => C.parse(d).toLocaleDateString('en-AU', { weekday: 'long' });
const missedNow = () => C.missed(state, today()).find(x => !asked().includes(`${x.date} ${x.w}`));
function missedCard() {
  const t = today(), x = missedNow();
  if (x) {
    const bump = C.moveTo(state, x, t, t, false), later = C.freeDays(state, t).filter(d => d > t), here = sName(C.planFor(state, t)), left = C.expLeft(state, t), room = bump !== false || later.length;
    return `<section class="card stack" id="missed"><h2>Missed ${sName(x.w)}?</h2><p>${room ? `No problem. Finish all your workouts by Sunday and ${esc(C.nextStage(state, t).foe)} still turns up.` : 'There’s no free day left for it this week, so the boss sits this one out.'}</p>${room ? '' : `<p>You keep everything you’ve earned${left ? `, and there’s still ${left} EXP to get this week` : ''}.</p>`}
      ${bump !== false ? `<button class="btn main" data-act="missdo">Do it today</button>${bump ? `<p class="dim small">Today’s ${here} moves to ${weekday(bump)}.</p>` : ''}` : ''}${later.length ? '<button class="btn" data-act="missmove">Move it</button>' : ''}<button class="${room ? 'link center' : 'btn'}" data-act="missno">${room ? 'I can’t fit it in' : 'Got it'}</button></section>`;
  }
  const n = C.tooMany(state, t); if (!n || asked().some(k => k.startsWith('days ') && C.daysBetween(k.slice(5), t) < 28)) return '';
  return `<section class="card stack" id="missed"><h2>Too many days?</h2><p>You didn’t quite finish the last two weeks. ${n - 1} workouts a week instead of ${n} might fit your life better, and finishing them brings the boss out.</p><button class="btn main" data-act="fewer">Change my plan</button><button class="link center" data-act="daysok">Keep ${n} days</button></section>`;
}
// After 12 weeks of training: the same main lifts, with some of the rest changed. Nothing changes unless they say so.
const inLine = name => esc(name.toLowerCase().replace(/romanian|bulgarian/, m => m[0].toUpperCase() + m.slice(1)));
const gainRow = g => `<li><b>${esc(g.e.name)}</b> ${g.e.unit === 'reps' ? `${g.from} to ${g.to} reps` : `${C.weightText(g.e, g.from)} to ${C.weightText(g.e, g.to)}`}</li>`;
function freshCard() {
  if (state.active || !freshDue(state, today())) return '';
  return `<section class="card stack" id="fresh"><h2>${freshWeeks(state, today())} weeks trained!</h2><p>Time to mix it up? Keep your main lifts and swap some of the others for something new.</p><button class="btn main" data-act="fresh">See my fresh plan</button><button class="link center" data-act="freshno">Keep my plan as it is</button></section>`;
}
function viewFresh() {
  const q = ui.fresh, won = gains(state), kept = freshKept(state, q.list), n = q.list.filter(s => s.on).length, days = [...new Set(q.list.map(s => s.w))];
  return `<div class="stack"><button class="link" data-act="tab" data-t="${q.back}">Back</button><h1>Your fresh plan</h1>
    ${won.length ? `<div class="card"><h2>How far you’ve come</h2><ul class="cues">${won.map(gainRow).join('')}</ul></div>` : ''}
    ${q.list.length ? `<p>Untick anything you’d rather keep. Your log, EXP and bests all stay.</p>${days.map(w => `<h2>${sName(w)}</h2>${q.list.map((s, i) => s.w !== w ? '' : `<button class="check" role="checkbox" aria-checked="${s.on}" data-act="freshpick" data-i="${i}"><span class="box">${s.on ? `<svg viewBox="3 6 10 8" shape-rendering="crispEdges" aria-hidden="true">${TICK}</svg>` : ''}</span><span class="grow"><b>${esc(LIB[s.on ? s.to : s.from].name)}</b><span class="dim">${s.on ? `${s.harder ? 'A harder step up from' : 'Instead of'} ${inLine(LIB[s.from].name)}` : 'Staying in your plan'}</span></span>${sprite(s.on ? s.to : s.from, w, state.look, 56)}</button>`).join('')}`).join('')}
    ${kept.length ? `<p class="dim">Staying the same, so you keep building: ${kept.map(e => inLine(e.name)).join(', ')}.</p>` : ''}
    ${q.list.some(s => s.on && LIB[s.to].unit !== 'reps') ? '<p class="dim">The first time you do a new one, start light. Pick a weight that leaves 2 or 3 reps in the tank, and the app works out the rest.</p>' : ''}
    <button class="btn main" data-act="freshgo" ${n ? '' : 'disabled'}>${n ? `Use ${n === 1 ? 'this 1 change' : `these ${n} changes`}` : 'Nothing ticked'}</button><button class="btn" data-act="freshno">Keep my plan as it is</button>` : '<p>There’s nothing to swap right now with your equipment and sore spots. You can still change any exercise during a workout.</p>'}</div>`;
}
// Change what each weekday holds, for good. Everything happens on a copy (ui.wk) until they save.
const weekActs = i => [...state.sports.filter(id => state.sportDays[id]?.includes(i) && !ui.wk.off[i]?.includes(id)), ...(ui.wk.acts[i] ? [ui.wk.acts[i]] : [])].filter((x, j, l) => l.indexOf(x) === j);
const weekRow = i => { const q = ui.wk, w = q.week[i], acts = weekActs(i).map(id => SPORTS[id].name), was = q.was[i] !== w || q.acts[i];
  return `<li><button class="item" data-act="wkday" data-i="${i}">${w === 'rest' && !acts.length ? '<i class="rest"></i>' : plateIcon(w === 'rest' ? 'act' : w)}<span class="grow"><span class="dim small">${DAYS[i]}</span><b>${esc([...(w === 'rest' ? [] : [q.names[w]]), ...acts].join(' and ') || 'Rest')}</b>${q.made[w] ? `<span class="dim small">${q.ex[w].map(e => esc(LIB[e.id].name)).join(', ')}</span>` : ''}</span><span class="dim small">${was ? 'New' : 'Change'}</span></button></li>`; };
function viewWeek() {
  const q = ui.wk, i = q.at;
  if (i === null) { const on = K.changed(q), bad = K.weekProblem(q), tips = K.hints(q);
    return `<div class="stack"><button class="link" data-act="tab" data-t="${q.back}">Back</button><h1>My week</h1><p>Tap a day to change it. This is for every week from now on.</p><ul class="list">${[1, 2, 3, 4, 5, 6, 0].map(weekRow).join('')}</ul>
      ${bad ? note('warn', 'Not quite. ', bad) : on && tips.length ? note('', 'Good to know. ', tips.join(' ')) : ''}<p class="dim">Your log, EXP and bests all stay.</p>
      <button class="btn main" data-act="wksave" ${on && !bad ? '' : 'disabled'}>Save my week</button></div>`; }
  const now = q.week[i], me = state.me, mine = Object.keys(q.ex).filter(k => k !== now), own = Object.keys(SPORTS).filter(id => SPORTS[id].own && state.sports.includes(id)), has = state.sports.filter(id => state.sportDays[id]?.includes(i));
  const opt = (act, v, icon, name, text) => `<li><button class="item" data-act="${act}" data-v="${v}">${icon}<span class="grow"><b>${esc(name)}</b><span class="dim small">${esc(text)}</span></span></button></li>`;
  return `<div class="stack"><button class="link" data-act="wkback">Back</button><h1>${DAYS[i]}s</h1><p>Now: <b>${esc(now === 'rest' ? 'no workout' : q.names[now])}</b>. What would you like instead?</p>
    ${has.map(id => `<button class="btn" data-act="wkoff" data-v="${id}">${q.off[i]?.includes(id) ? `Put ${esc(SPORTS[id].name.toLowerCase())} back` : `Take ${esc(SPORTS[id].name.toLowerCase())} off this day`}</button>`).join('')}
    <h2>Something new</h2><ul class="list">${Object.keys(K.KINDS).filter(k => K.works(k, me)).map(k => opt('wknew', k, '', K.KINDS[k][0] + (k === 'upper' || k === 'lower' ? ' Body' : ''), K.KINDS[k][1])).join('')}</ul>
    <h2>Cardio and classes</h2><p class="dim">You get a tick box on the day and EXP for doing it. It counts towards your week, so the boss needs it too.</p><div class="chips two-up">${[...K.CARDIO, ...own].map(id => `<button class="chip" data-act="wkact" data-v="${id}" aria-pressed="${q.acts[i] === id}"><span>${esc(SPORTS[id].name)}</span></button>`).join('')}</div>
    ${mine.length ? `<h2>Workouts you already have</h2><ul class="list">${mine.map(k => opt('wkuse', k, plateIcon(k), q.names[k], q.ex[k].slice(0, 3).map(e => LIB[e.id].name).join(', '))).join('')}</ul>` : ''}
    ${now === 'rest' ? '' : '<button class="btn" data-act="wkrest">Make it a rest day</button>'}</div>`;
}
function planList(w, light, d, how) {
  const easy = how === 'easy', n = (e, i) => C.setCount(e, light, easy) + (i === 0 && how === 'plus' ? 1 : 0), plan = C.usual(state, w);
  return `<details data-keep="warm" ${ui.open?.warm ? 'open' : ''}><summary>Warm-up, about 5 minutes</summary><ul class="list">${warmList(w).map(m => warmRow(m, w)).join('')}</ul></details><ul class="list">${cycList(w, how).map((e, i) => {
    const t = C.targetFor(state, e), why = e.id !== plan[i].id ? `Instead of ${plan[i].name.toLowerCase()} today.` : t?.why || t?.note;
    return `<li class="item"><span class="fig">${sprite(e.id, w, state.look)}<span class="dim small">${n(e, i)}&times;${e.lo}-${e.hi}</span></span><span class="grow"><b>${esc(e.name)}</b><span class="${t ? '' : 'dim'}">${t ? C.setsText(e, t.sets.slice(0, n(e, i)), t.hi) : 'Add a recent weight to get a target'}</span>${why ? `<br><span class="dim small">${esc(why)}</span>` : ''}</span>${d ? markBtn(i, false, e.name, `data-w="${w}" data-d="${d}"`) : ''}</li>`;
  }).join('')}</ul>${coolBox(w)}${C.usual(state, w).some(e => !C.targetFor(state, e)) ? '<button class="btn" data-act="lifts">Enter my lifts</button>' : ''}`;
}
function upNext(d) {
  const n = nextTraining(d), w = C.planFor(state, n);
  if (w === 'rest') return '';
  return `<div class="row between"><h2>Next: ${sName(w)}</h2><span class="dim">${C.longDate(n).slice(0, -5)}</span></div>${planList(w, C.isLight(state, n))}`;
}
function viewToday() {
  if (state.active) return viewSession();
  const d = ui.day, t = today(), done = doneOn(d), w = done?.workout || C.planFor(state, d), p = PROGRAM[w], moves = !p && !done && moveDay(d).map(a => SPORTS[a].name).join(' and ');
  const light = done ? done.light : C.isLight(state, d), y = !done && p && cycToday(d);
  let body;
  if (done) {
    body = `<ul class="list">${done.entries.map(en => { const e = entryEx(en); return e ? `<li class="item">${sprite(e.id, done.workout, state.look)}<span class="grow"><b>${esc(e.name)}</b><span>${en.sets.length ? C.setsText(e, en.sets) : en.done ? 'Done, no weight logged' : 'Not completed'}</span>${wrote(en.note)}<button class="link" data-act="jot" data-id="${done.id}" data-e="${en.id}" aria-label="${en.note ? 'Edit' : 'Add a'} note for ${esc(e.name)}">${en.note ? 'Edit note' : 'Add a note'}</button></span></li>` : ''; }).join('')}</ul>
      ${done.note ? `<div class="card"><p>${esc(done.note)}</p></div>` : ''}${d === t ? `<div class="card">${coolBox(w)}</div>` : ''}<button class="btn" data-act="reopen" data-id="${done.id}">Edit this session</button>${done.entries.some(x => x.mark !== undefined) ? `<button class="btn" data-act="unmarkall" data-id="${done.id}">Undo mark complete</button>` : ''}${upNext(d)}`;
  } else if (p) {
    const label = d === t ? 'Start session' : d > t ? 'Do it today instead' : `Log it for ${C.longDate(d).slice(0, -5)}`;
    body = `<button class="btn main" data-s="${w}" data-act="start" data-w="${w}" data-d="${d > t ? t : d}">${label}</button>
      <button class="btn" data-act="markall" data-w="${w}" data-d="${d > t ? t : d}">Mark workout complete</button>
      ${d >= t ? `<button class="link center" data-act="cant" data-w="${w}" data-d="${d}">Can’t make it ${d === t ? 'today' : `on ${weekday(d)}`}?</button>` : ''}
      ${planList(w, light, d > t ? '' : d, y?.how)}`;
  } else {
    body = upNext(d);
  }
  return `<div class="stack">
    <div class="row between"><button class="link" data-act="day" data-d="${C.addDays(d, -7)}">Previous week</button>${d !== t ? `<button class="link" data-act="day" data-d="${t}">Today</button>` : ''}<button class="link" data-act="day" data-d="${C.addDays(d, 7)}">Next week</button></div>
    ${weekStrip()}
    <div class="hero" data-s="${moves ? 'act' : w}">${plateIcon(moves ? 'act' : w, 'big')}<div><p class="dim">${dayName(d)}${light ? ', lighter week' : ''}</p><h1>${moves ? moves : done || p ? sName(w, done) : C.beforeStart(state, d) ? 'Not started' : C.anyDay(state) ? 'Any activity' : 'Rest'}</h1>${done ? '<p>Done</p>' : ''}</div></div>
    ${alerts()}${d === t ? (done ? '' : missedCard()) || freshCard() : ''}${y ? cycCard(y) : ''}${d === t ? goalCard() : ''}${activities(d)}${d === t && C.noLifts() ? sideCard() : ''}${body}${d === t && !C.noLifts() ? sideCard() : ''}
    ${done || C.noLifts() ? '' : `<label>Change just this day<select data-act="plan" data-d="${d}">${[...Object.keys(PROGRAM), 'rest'].map(k => `<option value="${k}" ${k === w ? 'selected' : ''}>${sName(k)}</option>`).join('')}</select></label><button class="link center" data-act="week" data-day="${C.parse(d).getDay()}">Change every ${weekday(d)}</button>`}
  </div>`;
}

/* ---------- session ---------- */
const jotBox = (e, en) => { const last = C.logFor(state, e.id).filter(x => x.note && x.date <= state.active.date).pop(); return `<label>What did you do today?<textarea rows="2" maxlength="${C.NOTE}" data-jot placeholder="How it felt, what you changed">${esc(en.note || '')}</textarea></label>${last ? `<p class="dim small">Your note from ${C.longDate(last.date).slice(0, -5)}:</p><p class="wrote">${esc(last.note)}</p>` : ''}`; };
const howTo = (e, open) => TIPS[e.id] ? `<details data-keep="tips" ${ui.open?.tips ?? open ? 'open' : ''}><summary>How to do it</summary>${GRIP[e.id] ? `<p><b>Grip:</b> ${GRIP[e.id]}.</p>` : ''}<ul class="cues">${TIPS[e.id].map(t => `<li>${t}</li>`).join('')}</ul></details>` : '';
const noteBox = e => `<label>Reminder for every time<input data-note="${e.id}" maxlength="200" autocomplete="off" value="${esc(state.notes[e.id] || '')}" placeholder="Seat height, grip, anything to remember"></label>`;
// The movement warm-up, shown once at the start of a session. `warm` holds the moves ticked so far, or true once it is over.
const warmList = w => { const me = state.me?.place ? state.me : null; return warmupFor(w, me ? kitOf(me) : new Set(['bands']), me ? sparing(me) : []); };
const warming = a => !a.prior && a.warm !== true && a.date === today() && !a.entries.some(x => x.sets.length || x.done);
const warmRow = (m, w, tick = '', size = 48) => `<li class="${tick ? 'pair' : 'item'}">${tick ? '<div class="item">' : ''}${sprite(m.pose, w, state.look, size)}<span class="grow"><b>${m.name}</b><span>${m.amount}</span><br><span class="dim small">${m.tip}</span></span>${tick ? '</div>' + tick : ''}</li>`;
function warmCard(a) {
  const did = Array.isArray(a.warm) ? a.warm : [];
  return `<section class="card lift"><h2>Warm up</h2><p class="dim">About 5 minutes. Keep it easy, and leave out anything that hurts.</p>
    <ul class="list">${warmList(a.workout).map(m => { const on = did.includes(m.id); return warmRow(m, a.workout, `<button class="tick" role="checkbox" aria-checked="${on}" aria-label="${m.name} done" data-act="warmtick" data-id="${m.id}">${tickBox(on)}</button>`); }).join('')}</ul>
    <button class="btn main" data-act="warmdone">${did.length ? 'Start lifting' : 'Skip the warm-up'}</button></section>`;
}
// Only for the first two lifts, and only until the first set is logged.
// The cool-down, once every set is done. `cool` holds the stretches ticked so far.
const coolList = w => cooldownFor(w, state.me?.place ? sparing(state.me) : []);
const cooling = a => !a.prior && a.date === today();
const coolBox = w => `<details data-keep="cool" ${ui.open?.cool ? 'open' : ''}><summary>Cool-down and stretches, about 6 minutes</summary><ul class="list">${coolList(w).map(m => warmRow(m, w, '', 80)).join('')}</ul></details>`;
function coolCard(a) {
  const did = a.cool || [], all = coolList(a.workout).every(m => did.includes(m.id));
  return `<section class="card lift"><h2>${all ? 'All stretched' : 'That’s every set. Now cool down'}</h2><p class="dim">${bossHeld() ? `<b>${esc(C.nextStage(state, today()).foe)} is waiting.</b> The fight starts once you finish. ` : ''}${all ? 'Finish to save the session and set your next targets.' : 'About 6 minutes, while your muscles are warm. Ease into each stretch and hold it. It should pull a little, never hurt.'}</p>
    <ul class="list">${coolList(a.workout).map(m => { const on = did.includes(m.id); return warmRow(m, a.workout, `<button class="tick" role="checkbox" aria-checked="${on}" aria-label="${m.name} done" data-act="cooltick" data-id="${m.id}">${tickBox(on)}</button>`, 80); }).join('')}</ul>
    <button class="btn ${did.length ? 'main' : ''}" data-act="finish">${did.length ? 'Finish session' : 'Skip and finish session'}</button></section>`;
}
function warmHtml(e, w) {
  const a = state.active, list = C.warmups(e, w, a.cur === 0);
  if (!list.length) return '';
  return `<p><b>Lighter sets first</b></p><ul class="cues">${list.map(s => { const p = e.bar && s.w > e.bar ? C.plates(s.w, e.bar) : null; return `<li>${e.unit === 'body' && !s.w ? 'Bodyweight' : e.bar === s.w ? `Empty bar (${s.w} kg)` : C.weightText(e, s.w)} x ${s.r}${p ? ` <span class="dim">(${p.join(' + ')} each side)</span>` : ''}</li>`; }).join('')}</ul><p class="dim small">Easy reps with a short rest between. Don't log these.</p>`;
}
const wantsWarm = (e, i) => i < 2 && (e.main || e.compound) && !state.active.entries[i].sets.length && !state.active.entries[i].done;
function draft(i, k) {
  const a = state.active, en = a.entries[i], e = activeEx(i);
  if (en.sets[k]) return en.sets[k];
  const t = C.targetFor(state, e)?.sets[k], last = en.sets[k - 1];
  return t || { w: last ? last.w : e.unit === 'body' ? 0 : '', r: e.lo };
}
// Adding a drop set to the set just done, or to the one being corrected.
const dropFor = i => { const j = ui.drop?.i === i ? ui.drop.j : -1; return state.active.entries[i]?.sets[j] ? j : -1; };
const stepper = (f, step, v, label, less, more) => `<label>${label}<span class="steps"><button class="step" data-act="bump" data-f="${f}" data-n="${-step}" aria-label="${less}">-</button><input id="${f}" inputmode="${f === 'w' ? 'decimal' : 'numeric'}" autocomplete="off" value="${v}"><button class="step" data-act="bump" data-f="${f}" data-n="${step}" aria-label="${more}">+</button></span></label>`;
function dropBox(e, s, j) {
  const l = s.drops || [], v = C.nextDrop(e, s);
  return `<h2>Drop set after set ${j + 1}</h2><p class="dim small">Lighter, straight away, no rest. It’s saved in your log and won’t change your next target.</p>
      ${l.length ? `<ul class="list">${l.map((d, k) => `<li class="item"><span class="grow">${C.weightText(e, d.w)} x ${d.r}</span><button class="link" data-act="dropcut" data-k="${k}" aria-label="Remove drop ${k + 1}">Remove</button></li>`).join('')}</ul>` : ''}
      ${l.length < C.DROPS ? `${stepper('w', e.step, v.w, e.side ? 'Plates on each side (kg)' : e.unit === 'hand' ? 'Weight per hand (kg)' : e.unit === 'stack' ? 'Stack number' : e.unit === 'body' ? 'Added weight (kg). Go below zero for assistance' : 'Weight (kg)', 'Less weight', 'More weight')}
      ${stepper('r', 1, v.r, `Reps${e.each ? ' each side' : ''}`, 'Fewer reps', 'More reps')}
      <button class="btn ${l.length ? '' : 'main'}" data-act="droplog">${l.length ? 'Log another drop' : 'Log drop'}</button>` : ''}
      <button class="btn ${l.length ? 'main' : ''}" data-act="dropend">${l.length ? 'Done' : 'Cancel'}</button>`;
}
function viewSession() {
  const a = state.active, i = a.cur, e = i >= 0 ? activeEx(i) : null, total = a.entries.reduce((n, _, k) => n + need(k), 0), got = a.entries.reduce((n, x, k) => n + (x.done ? need(k) : Math.min(x.sets.length, need(k))), 0);
  let card;
  if (warming(a)) card = warmCard(a);
  else if (e) {
    const en = a.entries[i], n = Math.max(need(i), en.sets.length), k = ui.edit ?? (en.done ? n : en.sets.length), full = k >= n, v = full ? null : draft(i, k), t = C.targetFor(state, e), base = sessionEx(a)[i], dj = e.unit === 'reps' ? -1 : dropFor(i);
    const prev = C.historyFor(state, e.id).pop();
    const lastIso = !e.compound && k === n - 1;
    card = `<section class="card lift">
      <div class="row">${sprite(e.id, a.workout, state.look, 64)}<div class="grow"><h2>${esc(e.name)}</h2><p class="dim">${n} sets of ${range(e)}</p></div></div>
      ${state.notes[e.id] ? noteBox(e) : ''}
      <p>${t ? `Target: ${C.setsText(e, t.sets.slice(0, n), t.hi)}` : `First time logging this. Pick a weight you could do ${e.lo}-${e.hi} times with 1-2 reps left.`}</p>
      ${t?.why || t?.note ? `<p class="dim small">${esc(t.why || t.note)}</p>` : ''}
      ${prev ? `<p class="dim small">Last time: ${C.setsText(e, prev.sets)}</p>` : ''}
      ${wantsWarm(e, i) ? `<div id="warm">${warmHtml(e, v?.w)}</div>` : ''}
      <div class="sets">${[...Array(n)].map((_, j) => { const s = en.sets[j], tg = t?.sets[j]; return `<button class="set ${j === k ? 'now' : s ? 'done' : ''}" ${s ? '' : 'disabled'} data-act="edit" data-j="${j}" aria-label="Set ${j + 1}${s ? ', edit' : ''}${s?.drops ? `, ${s.drops.length} drop${s.drops.length > 1 ? 's' : ''}` : ''}">${e.unit === 'reps' && (s || tg) ? `${(s || tg).r}<small>reps</small>` : s ? `${C.num(s.w)}<small>x ${s.r}</small>` : tg ? `${C.num(tg.w)}<small>x ${tg.r}${t.hi > tg.r ? '-' + t.hi : ''}</small>` : j + 1}${s?.drops ? `<em>+${s.drops.length} drop</em>` : ''}</button>`; }).join('')}</div>
      ${dj >= 0 ? dropBox(e, en.sets[dj], dj) : `${full ? `<p>${en.sets.length ? 'All sets done. Tap a set to correct it.' : 'Marked complete with no weight logged.'}</p>` : `
      ${e.unit === 'reps' ? '<input id="w" type="hidden" value="0">' : `<label>${e.side ? 'Plates on each side (kg)' : e.unit === 'hand' ? 'Weight per hand (kg)' : e.unit === 'stack' ? 'Stack number' : e.unit === 'body' ? 'Added weight (kg). Go below zero for assistance' : 'Weight (kg)'}
        <span class="steps"><button class="step" data-act="bump" data-f="w" data-n="${-e.step}" aria-label="Less weight">-</button><input id="w" inputmode="decimal" autocomplete="off" value="${v.w}"><button class="step" data-act="bump" data-f="w" data-n="${e.step}" aria-label="More weight">+</button></span></label>`}
      ${e.bar ? `<p class="small" id="plates">${plateHtml(v.w, e.bar)}</p>` : ''}
      <label>Reps${e.each ? ' each side' : ''}
        <span class="steps"><button class="step" data-act="bump" data-f="r" data-n="-1" aria-label="Fewer reps">-</button><input id="r" inputmode="numeric" autocomplete="off" value="${v.r}"><button class="step" data-act="bump" data-f="r" data-n="1" aria-label="More reps">+</button></span></label>
      <button class="btn main" data-act="log">${ui.edit != null ? `Save set ${k + 1}` : `Log set ${k + 1} of ${n}`}</button>
      <p class="dim small">${i === 0 && k === n - 1 && cycNow() === 'push' && e.unit !== 'reps' ? 'Last set. If the others felt strong, go one step heavier.' : lastIso ? 'Last set: stop with 0-1 reps left.' : 'Stop with 1-2 reps left.'}</p>
      ${ui.edit != null ? '<div class="row"><button class="link grow" data-act="unedit">Cancel edit</button><button class="link grow" data-act="delset">Remove set</button></div>' : ''}`}
      ${en.sets.length && e.unit !== 'reps' ? `<button class="btn" data-act="drop" data-i="${i}" data-j="${ui.edit ?? en.sets.length - 1}">${en.sets[ui.edit ?? en.sets.length - 1].drops ? 'Change' : 'Add a'} drop set</button>` : ''}`}
      ${jotBox(e, en)}
      ${ui.edit == null ? `<button class="btn" data-act="mark" data-i="${i}">${isDone(i) ? 'Untick, not complete' : 'Mark complete'}</button>` : ''}
      ${ui.edit == null ? '<button class="btn" data-act="change">Change exercise</button>' : ''}${ui.edit == null ? everyTime(e, base) : ''}
      ${state.notes[e.id] ? '' : noteBox(e)}${howTo(e, state.me?.level === 'fresh')}
    </section>`;
  } else if (cooling(a)) card = coolCard(a);
  else card = `<section class="card lift"><h2>That's every set</h2><p>Finish to save the session and set your next targets.</p></section>`;
  return `<div class="stack" data-s="${a.workout}">
    <div class="row between"><div><p class="dim">${dayName(a.date)}${a.light ? ', lighter week' : a.easy ? ', easier session' : ''}</p><h1>${sName(a.workout, a)}</h1></div><span class="count">${got}/${total}</span></div>
    ${bar(got, total)}
    ${ui.doneMsg ? note('good', ui.doneMsg[0], ui.doneMsg[1], ui.doneMsg[2] >= 0 ? `<button class="btn" data-act="drop" data-i="${ui.doneMsg[2]}">Add a drop set</button>` : '') : ''}
    ${card}
    <ul class="list">${a.entries.map((en, j) => { const x = activeEx(j), ok = isDone(j); return `<li class="pair"><button class="item" data-act="go" data-i="${j}" ${j === i ? 'aria-current="step"' : ''}>${sprite(x.id, a.workout, state.look, 48)}<span class="grow"><b>${esc(x.name)}</b><span class="dim small">${en.sets.length ? `${en.sets.length}/${need(j)}: ${C.setsText(x, en.sets)}` : ok ? 'Done, no weight logged' : targetLine(x)}</span>${wrote(en.note?.trim())}</span></button>${markBtn(j, ok, x.name)}</li>`; }).join('')}</ul>
    ${activities(a.date)}
    <label>Session note<textarea id="note" rows="2" maxlength="500">${esc(a.note)}</textarea></label>
    ${i >= 0 ? '<button class="btn" data-act="markall">Mark workout complete</button>' : ''}
    ${i < 0 || !cooling(a) || warming(a) ? '' : `<div class="card">${coolBox(a.workout)}</div>`}
    ${i < 0 && cooling(a) && !warming(a) ? '' : `<button class="btn ${i < 0 ? 'main' : ''}" data-act="finish">Finish session</button>`}
    <button class="link" data-act="discard">${a.prior ? 'Discard changes' : 'Discard session'}</button>
  </div>`;
}
// Whether a changed exercise is for today or for good, and a button to switch.
function everyTime(e, base) {
  const to = state.always[base.id], usual = to && LIB[to] ? to : base.id, was = esc(base.name.toLowerCase());
  if (e.id === usual) return to ? `<p class="dim small">Replaces ${was} in your plan.</p><button class="btn" data-act="always" data-v="">Stop replacing ${was}</button>` : '';
  return `<p class="dim small">Instead of ${esc((usual === base.id ? base.name : LIB[usual].name).toLowerCase())}, for this session only.</p><button class="btn" data-act="always" data-v="${e.id === base.id ? '' : e.id}">Use this from now on</button>`;
}
// Similar lifts this person can do: right equipment, nothing they need to avoid, not already in the session.
function choices(i) {
  const a = state.active, base = sessionEx(a)[i], now = a.entries[i].id, me = state.me?.place ? state.me : null, kit = me && kitOf(me), sore = me ? sparing(me) : [], taken = new Set([...a.entries.map(x => x.id), ...sessionEx(a).map(x => x.id)]);
  const ids = [...new Set([...(base.swaps || []).map(s => s.id), ...similar(base.id)])].filter(id => !taken.has(id) && (!LIB[id] || ((!kit || LIB[id].needs.every(k => kit.has(k))) && ![...LIB[id].avoid].some(t => sore.includes(t)))));
  return [...(now !== base.id ? [base.id] : []), ...ids].map(id => C.resolve(state, base, id === base.id ? null : id));
}
function plateHtml(w, bar) {
  if (w === '' || !isFinite(w)) return 'Enter a weight to see the plates.';
  if (w === bar) return `Empty ${bar} kg bar.`;
  const p = C.plates(w, bar);
  return p ? `<span class="pl">${p.map(x => `<i class="p${String(x).replace('.', '_')}">${x}</i>`).join('')}</span> each side of a ${bar} kg bar` : `Can't be loaded on a ${bar} kg bar with standard plates.`;
}

/* ---------- chart: one series, tap or drag to read a point ---------- */
function chart(pts, unit) {
  if (pts.length < 2) return '<p class="dim">The chart appears once there are two points to compare.</p>';
  const W = 340, H = 170, L = 38, R = 14, T = 12, B = 26;
  let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v)); const pad = Math.max((hi - lo) * .15, .5); lo -= pad; hi += pad;
  const t0 = C.parse(pts[0].d), span = C.parse(pts[pts.length - 1].d) - t0 || 1;
  const x = d => L + (C.parse(d) - t0) / span * (W - L - R), y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const short = d => C.parse(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const last = pts[pts.length - 1];
  return `<div class="chart" data-pts="${esc(JSON.stringify(pts.map(p => [x(p.d), y(p.v), `${short(p.d)}: ${p.v.toFixed(1)} ${unit}`])))}"><p class="tip"><b>${short(last.d)}: ${last.v.toFixed(1)} ${unit}</b></p>
  <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Line chart, ${pts[0].v.toFixed(1)} to ${last.v.toFixed(1)} ${unit}. Values are listed below.">
    ${[0, .5, 1].map(f => { const v = lo + pad + (hi - lo - 2 * pad) * f; return `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v.toFixed(1)}</text>`; }).slice(0, hi - lo - 2 * pad < .2 ? 1 : 3).join('')}
    <text x="${L}" y="${H - 6}">${short(pts[0].d)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${short(last.d)}</text>
    <line class="cross" y1="${T}" y2="${H - B}" x1="${x(last.d)}" x2="${x(last.d)}" stroke="var(--dim)" stroke-dasharray="3 3"/>
    <polyline points="${pts.map(p => `${x(p.d)},${y(p.v)}`).join(' ')}" fill="none" stroke="var(--chart)" stroke-width="3" shape-rendering="crispEdges"/>
    <rect class="mark" x="${x(last.d) - 5}" y="${y(last.v) - 5}" width="10" height="10" fill="var(--chart)" stroke="var(--card)" stroke-width="2"/>
  </svg></div>`;
}
function bindCharts() {
  document.querySelectorAll('.chart').forEach(el => {
    const pts = JSON.parse(el.dataset.pts), svg = el.querySelector('svg');
    const at = ev => {
      const b = svg.getBoundingClientRect(), px = (ev.clientX - b.left) / b.width * 340;
      const p = pts.reduce((a, c) => Math.abs(c[0] - px) < Math.abs(a[0] - px) ? c : a);
      const m = el.querySelector('.mark'), c = el.querySelector('.cross');
      m.setAttribute('x', p[0] - 5); m.setAttribute('y', p[1] - 5); c.setAttribute('x1', p[0]); c.setAttribute('x2', p[0]);
      el.querySelector('.tip b').textContent = p[2];
    };
    svg.addEventListener('pointerdown', at); svg.addEventListener('pointermove', at);
  });
}

/* ---------- progress ---------- */
const classCount = () => { const l = Object.entries(C.CLASSES).map(([k, t]) => [Object.keys(state.classes || {}).filter(d => state.classes[d].kind === k && C.didActivity(state, 'pilates', d)).length, t.toLowerCase()]).filter(x => x[0]); return l.length ? `: ${l.map(x => x.join(' ')).join(', ')}` : ''; };
const activityLog = () => Object.entries(state.act).flatMap(([id, o]) => Object.keys(o).map(d => [d, id])).sort((a, b) => b[0].localeCompare(a[0]));
function viewProgress() {
  if (C.noLifts()) {
    const log = activityLog(), count = {}; for (const [, id] of log) count[id] = (count[id] || 0) + 1;
    return `<div class="stack"><h1>Progress</h1>${log.length ? `<ul class="list">${Object.entries(count).sort((a, b) => b[1] - a[1]).map(([id, n]) => `<li class="item">${sprite(poseOf(id), 'upperA', state.look)}<span class="grow"><b>${SPORTS[id].name}</b><span>${n} time${n > 1 ? 's' : ''}${id === 'pilates' ? classCount() : ''}</span></span></li>`).join('')}</ul>
      <div class="card"><h2>History</h2><table><tr><th>Date</th><th>Activity</th></tr>${log.slice(0, 60).map(([d, id]) => `<tr><td>${C.longDate(d).slice(0, -5)}</td><td>${SPORTS[id].name}${wrote(actText(id, d))}</td></tr>`).join('')}</table></div>` : '<p class="dim">Tick off an activity on Today and it shows up here.</p>'}</div>`;
  }
  const plan = C.allExercises(state), list = [...C.loggedExercises(state).values()], extra = list.filter(x => !plan.some(p => p.id === x.id)), e = list.find(x => x.id === ui.lift) || list[0], h = C.historyFor(state, e.id), log = C.logFor(state, e.id), acts = activityLog(), bw = e.unit === 'body' ? C.latestWeight(state) : 0;
  const pts = bw == null ? [] : h.filter(x => !x.light).map(x => ({ d: x.date, v: C.strength(e, x.sets, bw) }));
  const best = C.bestSet(state, e), past = state.sessions.filter(s => s.done).sort((a, b) => b.date.localeCompare(a.date));
  return `<div class="stack"><h1>Progress</h1>
    <label>Lift<select data-act="lift">${Object.values(PROGRAM).map(w => `<optgroup label="${w.name}">${w.ex.flatMap(b => [b, ...(b.swaps || [])]).map(x => `<option value="${x.id}" ${x.id === e.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}${extra.length ? `<optgroup label="Others you have done">${extra.map(x => `<option value="${x.id}" ${x.id === e.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : ''}</select></label>
    <div class="row">${sprite(e.id, Object.keys(PROGRAM).find(k => PROGRAM[k].ex.some(b => b.id === e.baseId)), state.look, 96)}<h2 class="grow">${esc(e.name)}</h2></div>
    <div class="card"><h2>${e.unit === 'reps' ? 'Best set' : 'Estimated one-rep max'}</h2>${bw == null ? '<p class="dim">Log your body weight first so this can include it.</p>' : chart(pts, e.unit === 'reps' ? 'reps' : e.unit === 'stack' ? '(stack)' : 'kg')}${e.unit === 'reps' ? '' : `<p class="dim small">Worked out from your best set each session${e.unit === 'body' ? ', using your latest body weight' : ''}. Good for spotting a trend, not a number to attempt.</p>`}</div>
    <div class="card"><h2>History</h2><p>Next: ${targetLine(e)}</p>${best ? `<p><b>Personal best:</b> ${C.setsText(e, [best])} on ${C.longDate(best.date).slice(4)}</p>` : ''}${log.length ? `<table><tr><th>Date</th><th>Sets and notes</th></tr>${[...log].reverse().map(x => `<tr><td>${C.longDate(x.date).slice(4, -5)}</td><td>${x.sets.length ? C.setsText(e, x.sets) : x.done ? 'Done, no weight logged' : 'Not completed'}${x.light ? ' <span class="dim">(lighter week)</span>' : ''}${wrote(x.note)}</td></tr>`).join('')}</table>` : '<p class="dim">Nothing logged yet.</p>'}</div>
    <div class="card stack">${noteBox(e)}${howTo(e, true)}</div>
    <h2>Sessions</h2>${past.length ? `<ul class="list">${past.map(s => `<li><button class="item" data-act="open" data-d="${s.date}"><span><b>${sName(s.workout, s)}</b><span class="dim small">${dayName(s.date)}</span></span><span class="count">${s.entries.reduce((n, x) => n + x.sets.length, 0)} sets</span></button></li>`).join('')}</ul>` : '<p class="dim">Finished sessions show up here.</p>'}
    ${acts.length ? `<div class="card"><h2>Activities</h2><table><tr><th>Date</th><th>Activity</th></tr>${acts.slice(0, 60).map(([d, id]) => `<tr><td>${C.longDate(d).slice(0, -5)}</td><td>${SPORTS[id].name}${wrote(actText(id, d))}</td></tr>`).join('')}</table></div>` : ''}
  </div>`;
}

/* ---------- my lifts: type a recent set, get a starting target ---------- */
const recommend = e => { const t = C.targetFor(state, e); return t ? `Next: ${C.setsText(e, t.sets, t.hi)}` : 'Fill in both boxes'; };
function viewLifts() {
  const seen = new Set();
  return `<div class="stack"><button class="link" data-act="tab" data-t="you">Back</button><h1>My lifts</h1>
    <p>Type a recent hard set for each lift: the weight and the reps you got. Your next target appears underneath. Skip any you don't know.</p>
    ${Object.entries(PROGRAM).map(([k, w]) => `<h2>${w.name}</h2><ul class="list" data-s="${k}">${C.usual(state, k).filter(e => !seen.has(e.id) && seen.add(e.id)).map(e => {
      const n = state.known[e.id], last = C.historyFor(state, e.id).pop(), top = last?.sets.reduce((a, x) => x.w > a.w || (x.w === a.w && x.r > a.r) ? x : a);
      return `<li class="know" data-id="${e.id}"><div class="row">${sprite(e.id, k, state.look, 48)}<h2 class="grow">${esc(e.name)}</h2></div><div class="two">${e.unit === 'reps' ? '<input type="hidden" data-act="known" data-f="w" value="0">' : `<label>${{ hand: e.side ? 'Kg per side' : 'Kg per hand', stack: 'Stack number', body: 'Added kg (- for assisted)' }[e.unit] || 'Weight (kg)'}<input data-act="known" data-f="w" inputmode="${e.unit === 'body' ? 'text' : 'decimal'}" autocomplete="off" value="${n?.w ?? ''}" placeholder="${top?.w ?? ''}"></label>`}<label>${e.unit === 'reps' ? 'Most reps you can do' : 'Reps'}<input data-act="known" data-f="r" inputmode="numeric" autocomplete="off" value="${n?.r ?? ''}" placeholder="${top?.r ?? ''}"></label></div><p class="dim">${recommend(e)}</p></li>`;
    }).join('')}</ul>`).join('')}
    <button class="btn main" data-act="tab" data-t="today">See my next session</button></div>`;
}

const lookEditor = () => `<p class="dim">Body</p><div class="chips two-up">${[[0, false, 'Male'], [1, true, 'Female']].map(([v, f, l]) => `<button class="chip" data-act="fem" data-v="${v}" aria-pressed="${state.look.fem === f}">${sprite('flex', 'upperA', { ...state.look, fem: f }, 64)}<span>${l}</span></button>`).join('')}</div>
        <p class="dim">Pants or shorts</p><div class="chips two-up">${['Pants', 'Shorts'].map((l, i) => `<button class="chip" data-act="look" data-k="shorts" data-v="${i}" aria-pressed="${!!state.look.shorts === !!i}">${sprite('flex', 'upperA', { ...state.look, shorts: !!i }, 64)}<span>${l}</span></button>`).join('')}</div>
        <p class="dim">Skin</p><div class="sw">${SKINS.map((c, i) => `<button data-act="look" data-k="skin" data-v="${i}" aria-label="Skin tone ${i + 1}" aria-pressed="${i === state.look.skin}" style="background:${c}"></button>`).join('')}</div>
        <p class="dim">Hair colour</p><div class="sw">${HAIRS.map((c, i) => `<button data-act="look" data-k="hair" data-v="${i}" aria-label="Hair colour ${i + 1}" aria-pressed="${i === state.look.hair}" style="background:${c}"></button>`).join('')}</div>
        <p class="dim">Hair style</p><div class="cuts">${Object.entries(STYLES).map(([k, l]) => `<button class="chip" data-act="look" data-k="style" data-v="${k}" aria-pressed="${k === state.look.style}">${sprite('cheer', 'upperA', { ...state.look, style: k, top: undefined, fit: 'none', trying: true }, 56)}<span>${l}</span></button>`).join('')}</div>
        <div class="two">${[['beard', 'Beard'], ['glasses', 'Glasses']].map(([k, l]) => `<button class="check" role="checkbox" aria-checked="${state.look[k]}" data-act="look" data-k="${k}"><span class="box">${state.look[k] ? `<svg viewBox="3 6 10 8" shape-rendering="crispEdges" aria-hidden="true">${TICK}</svg>` : ''}</span><b>${l}</b></button>`).join('')}</div>`;
const wardrobe = level => { const opt = (k, set) => Object.entries(set).map(([v, [name, at]]) => { const ok = level >= at || ui.unlock; return `<button class="chip" data-act="wear" data-k="${k}" data-v="${v}" aria-pressed="${state.look[k] === v}" ${ok ? '' : 'disabled'}>${sprite(k === 'room' ? 'hero' : 'cheer', 'upperA', { ...state.look, [k]: v }, 64)}<span>${name}${ok ? '' : `<small>Level ${at}</small>`}</span></button>`; }).join(''), nx = nextUnlock(level);
  return `<p class="dim">${nx ? `Next: ${nx[0]} at level ${nx[1]}.` : 'You have unlocked everything.'}</p><p>Outfit</p><div class="chips two-up">${opt('fit', FITS)}</div><p>Background</p><div class="chips two-up">${opt('room', ROOMS)}</div>`; };
function lootBox() {
  const mine = C.ownedLoot(state), have = k => ui.unlock || mine.includes(k), l = state.look, chip = (item, on, art, name, rare) => `<button class="chip" data-act="use" data-v="${item}" aria-pressed="${on}">${art}<span>${name}${rare ? `<small>${rare}</small>` : ''}</span></button>`;
  const set = (kind, all) => Object.keys(all).filter(id => have(`${kind}:${id}`)), none = t => `<p class="dim">${t}</p>`, weeks = C.palWeeks(state), hats = set('hat', HATS), room = set('room', DECOR);
  return `<p>Hats</p>${hats.length ? `<div class="chips two-up">${chip('hat:none', !l.top, sprite('cheer', 'upperA', { ...l, top: undefined, trying: true }, 48), 'None')}${hats.map(id => chip(`hat:${id}`, l.top === id, sprite('cheer', 'upperA', { ...l, top: id, trying: true }, 48), ...HATS[id])).join('')}</div>` : none('None yet.')}
    <p>Pets</p><div class="chips two-up">${weeks === null ? '' : chip('pet:buddy', !l.pet, petArt(40, 'buddy'), stageOf(weeks)[1], 'Yours')}${set('pet', PETS).map(id => chip(`pet:${id}`, l.pet === id, pet(id, 44), ...PETS[id])).join('')}${chip('pet:none', l.pet === 'none', '', 'None')}</div>
    <p>Room</p>${room.length ? `<div class="chips two-up">${room.map(id => chip(`room:${id}`, l.den?.[DECOR[id][3]] === id, decor(id, 44), ...DECOR[id])).join('')}</div>` : none('None yet.')}`;
}
function shopBox() {
  const mine = C.ownedLoot(state), purse = C.coins(state), l = Object.keys(LOOT).filter(k => !mine.includes(k) && PRICE[LOOT[k][1]]).sort((a, b) => PRICE[LOOT[a][1]] - PRICE[LOOT[b][1]]);
  return `<p class="dim">Win coins by beating bosses and finishing quests, then pick what you want.</p>${l.length ? `<div class="chips two-up">${l.map(k => { const [kind, id] = k.split(':'), p = PRICE[LOOT[k][1]]; return `<button class="chip" data-act="buy" data-v="${k}" ${purse >= p ? '' : 'disabled'}>${kind === 'hat' ? sprite('cheer', 'upperA', { ...state.look, top: id, trying: true }, 48) : kind === 'pet' ? pet(id, 44) : decor(id, 44)}<span>${LOOT[k][0]}<small>${p} coins</small></span></button>`; }).join('')}</div>` : '<p>You own everything.</p>'}`;
}
const growLine = () => { const w = C.palWeeks(state), nx = nextGrow(w); return w === null ? 'A dragon egg is hiding in one of the boss chests.' : w === 0 ? 'Your egg hatches after your next full week.' : nx ? `Your ${stageOf(w)[1].toLowerCase()} grows up again in ${nx[0] - w} full week${nx[0] - w === 1 ? '' : 's'}.` : 'Your dragon is fully grown.'; };
function badgeCard() {
  const s = C.streak(state, today()), l = C.badges(state, today()), weeks = n => `${n} week${n === 1 ? '' : 's'}`;
  return `<div class="card"><h2>Streak</h2><p><b>${s.now ? `${weeks(s.now)} in a row` : 'No streak yet'}</b></p><p class="dim">${s.now ? `Best: ${weeks(s.best)}. ` : ''}${C.anyDay(state) ? `Do any ${C.goalFor(state, today())} activities` : `Finish every ${C.noLifts() ? 'activity' : 'exercise'}`} in a week to keep it going. Lighter weeks count too.</p></div>
    <div class="card"><details data-keep="badges" ${ui.open?.badges ? 'open' : ''}><summary>Badges: ${l.filter(b => b.got).length} of ${l.length}</summary><div class="badges">${l.map(b => `<div class="badge ${b.got ? '' : 'off'}">${medal(44, b.got)}<span><b>${b.name}</b><span class="dim small">${b.what}${b.got ? '' : `. ${b.n}/${b.of}`}</span></span></div>`).join('')}</div></details></div>`;
}
/* ---------- one-tap calorie change ---------- */
const tuneBtn = a => a.kcal ? `<button class="btn" data-act="tune" data-n="${a.change}">Change to ${a.kcal} calories a day</button>` : a.wait ? '<button class="link" data-act="untune">Undo that change</button>' : '';
/* ---------- weekly goal and side quests ---------- */
const timesOf = n => `${n} time${n === 1 ? '' : 's'}`;
function goalPick() {
  if (!C.anyDay(state)) return ''; const from = C.goalStart(state, today()), now = C.goalFor(state, today()), nx = C.goalFor(state, from);
  return `<h2 id="goal">Weekly goal</h2><p class="dim">Any activity, any day. Hit it to level up.</p><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="chip" data-act="goal" data-v="${n}" aria-pressed="${n === nx}" aria-label="${timesOf(n)} a week">${n}</button>`).join('')}</div><p class="dim">${nx !== now ? `This week it’s ${now}. ${nx} starts on Monday, with the menu to match.` : from === today() ? 'You can change it today. After that it’s set until next Monday.' : 'This week is set. A change starts on Monday.'}</p>`;
}
const daysLeft = n => n === 1 ? 'Last day' : `${n} days left`;
const collectBtn = q => `<button class="btn main" data-act="collect" data-w="${q.week}" data-id="${q.id}">Collect ${q.pay} coins</button>`;
function goalCard() {
  const g = S.weekGoal(state, today()); if (!g) return ''; const due = S.toCollect(state, today()).find(q => q.id === 'goal' && q.week === g.week), pays = g.week >= S.GOALS_FROM;
  return `<div class="card quest main-quest"><p class="dim">Main quest</p><h2>Train ${timesOf(g.of)} this week</h2><div data-s="lowerA">${bar(g.n, g.of, 'activities')}</div><div class="row between"><span>${g.done ? 'Done!' : `${g.n} of ${g.of} done`}</span><span class="dim">${g.done ? (g.paid ? `${g.pay} coins collected` : '') : daysLeft(g.left)}</span></div>${due ? collectBtn(due) : g.done ? '' : `<p class="dim">Any activity, any day. Finish to level up${pays ? ` and get ${g.pay} coins` : ''}.</p>`}<button class="link" data-act="goalgo">Change my goal</button></div>`;
}
function sideCard() {
  const t = today(), q = S.sideQuests(state, t), late = S.toCollect(state, t).filter(x => x.week !== C.monday(t)); if (!q.taken.length && !q.open.length && !late.length) return '';
  const ready = q.taken.some(x => x.done && !x.paid) || late.length, done = q.taken.filter(x => x.done).length, open = ui.open?.side ?? (C.noLifts() || ready);
  const row = (x, end) => `<li class="quest"><div class="row between"><span>${x.goal ? `<span class="tag">For your goal: ${GOALS[state.me.goal].toLowerCase()}</span>` : x.meal ? '<span class="tag">From your menu</span>' : ''}<b>${esc(x.what)}</b></span><span class="pay">${x.pay} coins</span></div>${end}</li>`;
  return `<div class="card"><details data-keep="side" ${open ? 'open' : ''}><summary>Side quests${q.taken.length ? `: ${done} of ${q.taken.length} done` : ''}</summary>
    ${q.open.length && q.more ? `<p class="dim">Pick ${q.taken.length ? 'one more' : 'one or two'} if you like. They’re extras, so you lose nothing if you don’t finish.</p>` : ''}
    <ul class="quests">${late.map(x => row(x, `<p class="dim">Finished last week</p>${collectBtn(x)}`)).join('')}${q.taken.map(x => row(x, x.paid ? '<p class="dim">Done and collected</p>' : x.done ? collectBtn(x) : `<div data-s="lowerA">${bar(x.n, x.of, 'steps')}</div><p class="dim">${x.left ? `${x.n} of ${x.of}. ${daysLeft(x.left)}. ${x.tip}` : 'Out of time, but nothing lost.'}</p>`)).join('')}${q.more ? q.open.map(x => row(x, `${x.tip ? `<p class="dim">${x.tip}</p>` : ''}<button class="btn" data-act="takequest" data-id="${x.id}">Take this quest</button>`)).join('') : ''}</ul></details></div>`;
}
/* ---------- you ---------- */
function viewYou() {
  const pr = C.progress(state), wk7 = C.weekProgress(state, today());
  const p = state.plan, adv = C.weightAdvice(state, today()), wk = C.weeklyAverages(state), t = today(), cur = state.body.find(b => b.date === t);
  const rows = [...state.body].sort((a, b) => b.date.localeCompare(a.date));
  return `<div class="stack"><h1>You</h1>
    <div class="card me">${den()}
      <div class="who"><h2>${esc(myName())}</h2><p>Level ${pr.level}. ${pr.xp} EXP</p><p>${C.coins(state)} coins</p><p class="dim">${growLine()}</p></div>
      <div data-s="upperA">${bar(wk7.done, Math.max(wk7.total, 1), 'exercises')}</div><p class="dim">${wk7.full ? 'Week complete!' : `${wk7.done} of ${wk7.total} ${C.noLifts() ? 'activities' : 'exercises'} this week. ${C.anyDay(state) ? 'Any will do.' : 'Finish them all to level up.'}`}</p>${tourLine()}
      <label>Character name<input data-act="name" maxlength="12" autocomplete="off" autocapitalize="words" value="${esc(state.name)}" placeholder="Player 1"></label>
      <details ${ui.look ? 'open' : ''}><summary data-look>Make it look like me</summary>
        ${lookEditor()}
      </details>
      <details data-keep="wear" ${ui.open?.wear ? 'open' : ''}><summary>Outfits and backgrounds</summary>${wardrobe(pr.level)}</details>
      <details data-keep="loot" ${ui.open?.loot ? 'open' : ''}><summary>My things: ${C.ownedLoot(state).length} of ${Object.keys(LOOT).length}</summary>${lootBox()}</details>
      <details data-keep="shop" ${ui.open?.shop ? 'open' : ''}><summary>Shop: ${C.coins(state)} coins</summary>${shopBox()}</details></div>
    ${teamCard()}${badgeCard()}
    <div class="card"><h2>My info</h2>${state.dob ? '' : '<p class="dim">Add your date of birth, so you can get a little sweet treat</p>'}
      ${Q.dobBoxes(ui.dob || Q.splitDob(state.dob, state.birthday), 'data-dob')}
      <div class="two"><label>Height (cm)<input id="ph" inputmode="decimal" autocomplete="off" value="${p.heightCm ?? ''}"></label><label>Weight today (kg)<input id="pw" inputmode="decimal" autocomplete="off" value="${cur?.kg ?? ''}" placeholder="${C.latestWeight(state) ?? ''}"></label></div>
      <div class="two"><label>Target weight: lowest (kg)<input id="pl" inputmode="decimal" autocomplete="off" value="${p.goalLow ?? ''}"></label><label>Target weight: highest (kg)<input id="pg" inputmode="decimal" autocomplete="off" value="${p.goalHigh ?? ''}"></label></div>
      ${state.me ? '' : `<label>Calorie deficit starts<input id="pd" type="date" value="${p.deficitStart ?? ''}"></label>`}
      <button class="btn main" data-act="saveinfo">Save my info</button></div>
    ${C.noLifts() ? '' : `<div class="card"><h2>My lifts</h2><p class="dim">Tell the app what you can lift now and it works out your next session.</p><button class="btn" data-act="lifts">Enter my lifts</button></div>`}
    <div class="card"><h2>My activities</h2><p class="dim">Each one gets a tick box on Today, and EXP.</p><div class="chips two-up">${Object.entries(SPORTS).filter(([, x]) => !x.own || state.own.includes(x.name)).map(([k, x]) => `<button class="chip" data-act="sport" data-v="${k}" aria-pressed="${state.sports.includes(k)}">${sprite(poseOf(k), 'upperA', state.look, 48)}<span>${x.name}</span></button>`).join('')}${Q.otherChip('sports', ui.other)}</div>${Q.otherBox('sports', ui.other, state.look)}
      ${state.sports.length ? `<h2>Usual days</h2><p class="dim">Meals are matched to these.${C.noLifts() ? (C.anyDay(state) ? ' Not sure which days? Leave them blank.' : ' Do them all in a week to level up.') : ''}</p>${state.sports.map(s => `<p>${SPORTS[s].name}</p><div class="days">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button class="chip" data-act="sportday" data-s="" data-k="${s}" data-v="${i}" aria-pressed="${!!state.sportDays[s]?.includes(i)}" aria-label="${SPORTS[s].name} on ${DAYS[i]}">${DAYS[i][0]}</button>`).join('')}</div>`).join('')}${goalPick()}` : ''}</div>
    ${note(adv.tone, 'Weight check', adv.text, tuneBtn(adv))}
    <div class="card"><h2>Weigh-in</h2><label>Date<input id="bd" type="date" max="${t}" value="${t}"></label>
      <div class="two"><label>Weight (kg)<input id="bk" inputmode="decimal" autocomplete="off" value="${cur?.kg ?? ''}"></label><label>Waist at navel (cm)<input id="bw" inputmode="decimal" autocomplete="off" value="${cur?.waist ?? ''}"></label></div>
      <button class="btn main" data-act="weigh">Save weigh-in</button></div>
    <div class="card"><h2>Weekly average weight</h2>${chart(wk.map(w => ({ d: w.week, v: w.avg })), 'kg')}</div>
    ${p.daily?.length ? `<div class="card"><h2>Daily targets</h2>${p.daily.map(x => `<div class="row between"><span class="dim">${esc(x[0])}</span><span style="text-align:right">${esc(x[1])}</span></div>`).join('')}</div>` : ''}
    ${rows.length ? `<div class="card"><h2>Entries</h2><table><tr><th>Date</th><th>Weight</th><th>Waist</th><th></th></tr>${rows.map(b => `<tr><td>${C.longDate(b.date).slice(0, -5)}</td><td>${b.kg ?? '-'}</td><td>${b.waist ?? '-'}</td><td><button class="link" style="min-height:24px" data-act="delbody" data-d="${b.date}">Delete</button></td></tr>`).join('')}</table></div>` : ''}
  </div>`;
}

/* ---------- meals ---------- */
const checkBox = (on, act, data, label) => `<button class="check" role="checkbox" aria-checked="${on}" data-act="${act}" ${data}><span class="box">${on ? `<svg viewBox="3 6 10 8" shape-rendering="crispEdges" aria-hidden="true">${TICK}</svg>` : ''}</span><b>${esc(label)}</b></button>`;
const made = (d, x) => state.cooked?.[`${d}:${x.slot}`] === x.id;
const star = x => { const on = F.isFav(state.food, x.id); return `<button class="link star" data-act="fav" data-id="${x.id}" aria-pressed="${on}" aria-label="Favourite ${esc(x.name)}"><svg width="22" height="22" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true"><path fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" d="M5 .5h1v3h4.5v1h-1v1h-1v1h1v3h-1v1h-1v-1h-1v-1h-2v1h-1v1h-1v-1h-1v-3h1v-1h-1v-1h-1v-1h4.5z"/></svg></button>`; };
const shopFrom = () => C.monday(ui.day) === C.monday(today()) ? today() : C.monday(ui.day);
function viewMeals() {
  const d = ui.day, t = today(), pl = F.dayPlan(state, d), g = pl.target, b = F.baseTargets(state), food = state.food, m = C.monday(d), mate = state.mate;
  const kinds = [...Array(7)].map((_, i) => F.dayKind(state, C.addDays(m, i))), n = k => kinds.filter(x => x === k).length;
  const summary = [[n('lower'), 'leg day'], [n('upper'), 'upper body day'], [n('full'), 'full body day'], [n('sport') + n('easy'), 'activity day'], [n('rest'), 'rest day']].filter(x => x[0]).map(([c, l]) => `${c} ${l}${c > 1 ? 's' : ''}`).join(', ');
  const from = shopFrom(), list = F.shopping(state, from), snack = F.snackFor(state, d), buy = F.snacksToBuy(state, from), short = g.protein - pl.prot;
  return `<div class="stack"><h1>Meals</h1>
    <div class="card row">${sprite('chef', 'chef', state.look, 96)}<div class="grow"><h2>This week's menu</h2><p>${F.settled(d) ? `${C.anyDay(state) ? '' : `${summary}. `}It’s set for the whole week, so you can shop once. ${C.anyDay(state) ? 'Log an activity' : 'Log something extra'} and you get a training snack to add.` : C.anyDay(state) ? 'Tick off an activity and that day gets more food to match.' : `${summary}. Meals are matched to your week.`}</p></div></div>
    <div class="card"><h2>${mate ? `Cooking for you and ${esc(mate.name)}` : 'Cook for two'}</h2><p class="dim">${mate ? `Sharing ${mate.slots.map(s => F.SLOTS[s].toLowerCase()).join(', ')}. Same meals, with portions for each of you.` : 'Add your partner and every meal shows how much to cook and what each of you gets.'}</p><button class="btn" data-act="tab" data-t="mate">${mate ? 'Partner settings' : 'Add my partner'}</button></div>
    <div class="row between"><button class="link" data-act="day" data-d="${C.addDays(d, -7)}">Previous week</button>${d !== t ? `<button class="link" data-act="day" data-d="${t}">Today</button>` : ''}<button class="link" data-act="day" data-d="${C.addDays(d, 7)}">Next week</button></div>
    ${weekStrip()}
    <div><p class="dim">${dayName(d)}</p><h2>${g.title}</h2><p>${g.why}</p></div>
    <div class="card macro"><p><b>${Math.round((pl.kcal + (snack?.kcal || 0)) / 10) * 10}</b><span class="dim">kcal, aim ${g.kcal + (snack ? Math.round(snack.kcal / 10) * 10 : 0)}</span></p><p><b>${Math.round(pl.prot + (snack?.prot || 0))} g</b><span class="dim">protein, aim ${g.protein} g</span></p></div>
    ${mate ? `<p>${esc(mate.name)}: ${pl.mate.target.title.toLowerCase()}, aim ${pl.mate.target.kcal} kcal and ${pl.mate.target.protein} g protein${mate.slots.length < 4 ? ' over the whole day' : ''}.</p>` : ''}
    ${g.early ? `<p class="dim">Your calorie deficit starts ${C.longDate(state.plan.deficitStart).slice(4)}, so this day has about 500 kcal extra.</p>` : ''}
    ${d.endsWith('-12-25') ? note('good', 'Christmas Day', 'Eat what you like. The plan will be here tomorrow.') : ''}
    ${short > 10 ? note('warn', `${Math.round(short)} g short on protein`, 'Swap a meal below, or add a protein shake.') : ''}
    ${snack ? `<div class="card meal snack"><p class="dim">Training snack</p><h2>${snack.name}</h2><ul>${snack.items.map(i => `<li>${F.amount(i.k, i.g)}</li>`).join('')}</ul><p>${snack.how} It’s for ${esc(snack.after)}, on top of today’s meals. Have it whenever suits.</p><p class="dim">${Math.round(snack.kcal / 5) * 5} kcal, ${Math.round(snack.prot)} g protein</p></div>`.replace('today’s', d === t ? 'today’s' : 'that day’s') : ''}
    <ul class="list">${pl.meals.map(x => { const y = pl.mate?.meals.find(z => z.slot === x.slot); return `<li class="meal"><div class="row between"><span class="dim">${F.SLOTS[x.slot]}, ${x.mins} min${mate ? (y ? ', for two' : ', just you') : ''}</span><span>${star(x)}${made(d, x) ? '' : `<button class="link" data-act="swapmeal" data-slot="${x.slot}" aria-label="Swap ${esc(x.name)}">Swap</button>`}</span></div><h2>${esc(x.name)}</h2><ul>${x.items.map((i, n) => y ? `<li>${F.amount(i.k, i.g + y.items[n].g)}<span class="split">You ${F.serve(i.k, i.g)}, ${esc(mate.name)} ${F.serve(i.k, y.items[n].g)}</span></li>` : `<li>${F.amount(i.k, i.g)}</li>`).join('')}</ul><p>${esc(x.how)}</p><p class="dim">${y ? 'You: ' : ''}${Math.round(x.kcal / 5) * 5} kcal, ${Math.round(x.prot)} g protein${y ? `<br>${esc(mate.name)}: ${Math.round(y.kcal / 5) * 5} kcal, ${Math.round(y.prot)} g protein` : ''}</p>${d <= t ? checkBox(made(d, x), 'made', `data-k="${d}:${x.slot}" data-id="${x.id}"`, 'I made this') : ''}</li>`; }).join('')}</ul>
    <div class="card"><details data-keep="shop" ${ui.open?.shop ? 'open' : ''}><summary>Shopping list</summary><p class="dim">${from === t ? 'Today' : C.longDate(from).slice(0, -5)} to Sunday, ${mate ? `including ${esc(mate.name)}’s share` : 'for one person'}.${buy ? ` It includes ${buy.n} training snack${buy.n > 1 ? 's' : ''}: ${buy.name.toLowerCase()}. They keep if you don’t use them.` : ''}</p>
      ${list.map(([a, xs]) => `<h2>${a}</h2>${xs.map(x => { const on = !!food.shop[`${m}:${x.k}`]; return `<button class="buy" role="checkbox" aria-checked="${on}" data-act="shop" data-k="${m}:${x.k}"><span class="box">${on ? `<svg viewBox="3 6 10 8" shape-rendering="crispEdges" aria-hidden="true">${TICK}</svg>` : ''}</span><span>${x.text}</span></button>`; }).join('')}`).join('')}
      <button class="btn" data-act="copyshop">Copy list</button></details></div>
    <div class="card"><details data-keep="recipes" ${ui.open?.recipes ? 'open' : ''}><summary>All recipes</summary><p class="dim">Star the ones you like and they come up more often, starting ${F.settled(t) ? 'next week' : 'tomorrow'}.${mate ? ` For shared meals, ${esc(mate.name)}'s favourites count too.` : ''}</p>
      ${Object.entries(F.SLOTS).map(([k, l]) => `<h2>${l}</h2><ul class="recipes">${F.allowed(food).filter(x => x.slot === k).map(x => `<li><span>${esc(x.name)} <span class="dim small">${x.mins} min</span></span>${star(x)}</li>`).join('')}</ul>`).join('')}</details></div>
    <div class="card"><details data-keep="food" ${ui.open?.food ? 'open' : ''}><summary>Food settings</summary>
      <label>Diet<select data-act="diet">${Object.entries(F.DIETS).map(([k, l]) => `<option value="${k}" ${k === food.diet ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <p class="dim">Leave out</p><div class="two">${Object.entries(F.AVOID).map(([k, l]) => checkBox(food.avoid.includes(k), 'avoid', `data-k="${k}"`, l)).join('')}</div>
      <p class="dim small">With an allergy, always check the packet as well. This filter only knows the main ingredients.</p>
      <div class="two"><label>Average calories a day<input data-act="foodnum" data-k="kcal" inputmode="numeric" autocomplete="off" value="${b.kcal}"></label><label>Protein a day (g)<input data-act="foodnum" data-k="protein" inputmode="numeric" autocomplete="off" value="${b.protein}"></label></div>
      <p class="dim small">${b.guessed ? 'Add your weight on the You page for numbers based on you. ' : ''}Training days get more and rest days less, so the week averages out. Portions are estimates.</p></details></div>
  </div>`;
}

/* ---------- cooking for two ---------- */
const newMate = () => ({ name: '', sex: 'x', age: '', cm: '', kg: '', goal: 'fit', days: [], diet: 'any', avoid: [] });
const options = (o, v) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('');
function viewMate() {
  const m = state.mate, q = ui.mf ||= newMate(), box = (k, l, mode = 'decimal') => `<label>${l}<input data-mf="${k}" inputmode="${mode}" autocomplete="off" value="${esc(q[k])}"></label>`;
  const link = `<label>Paste their link<input id="ml" autocomplete="off" autocapitalize="off" placeholder="https://..."></label><button class="btn" data-act="matepaste">Use this link</button>`;
  const send = `<button class="btn main" data-act="matesend">Send my link</button><p class="dim small">The link holds your name, daily calories and protein, diet, foods you leave out, favourite meals, and which days you're active. It doesn't hold your weight or your log. Anyone who has the link can read it.${Cloud.account() ? ' Because you have an account, it also lets them see changes to those details until you stop cooking for two.' : ''}</p>`;
  return `<div class="stack"><button class="link" data-act="tab" data-t="meals">Back</button><h1>Cook for two</h1>${m ? `
    <div class="card stack"><h2>${esc(m.name)}</h2><p>About ${m.kcal} kcal and ${m.protein} g protein a day. ${m.diet === 'any' ? 'Eats everything' : F.DIETS[m.diet]}${m.avoid.length ? `, no ${m.avoid.map(a => F.AVOID[a].toLowerCase()).join(', ')}` : ''}.</p><p class="dim">Meals you share leave out anything either of you can't have.</p>
      <h2>Meals you eat together</h2><div class="chips two-up">${Object.entries(F.SLOTS).map(([k, l]) => `<button class="chip" data-act="mateslot" data-k="${k}" aria-pressed="${m.slots.includes(k)}"><span>${l}</span></button>`).join('')}</div></div>
    <div class="card stack"><h2>If ${esc(m.name)} uses +EXP</h2><p class="dim">Once you've each opened the other's link, both apps show the same shared meals.</p><p id="pair" aria-live="polite">${esc(pairLine())}</p><p class="dim small">${m.link && state.pair ? 'Swaps, favourites, diet and plan changes reach the other phone the next time it opens the app.' : 'Without matching, send the link again if either of you changes your plan, diet, favourites or shared meals. Swaps only change your own phone.'}</p>${send}${link}</div>
    <button class="btn" data-act="matedrop">Stop cooking for two</button>` : `
    <div class="card stack"><h2>They use +EXP</h2><ol class="how"><li>Send them your link.</li><li>They open it and choose Add.</li><li>They send theirs back from Meals &gt; Cook for two, and you open it.</li></ol>${send}${link}<p class="dim small">On an iPhone, copy the link they send and paste it here instead of tapping it.</p></div>
    <div class="card stack"><h2>They don't use the app</h2><p class="dim">Fill this in to work out their portions. For ages 13 and over.</p>
      <label>Name<input data-mf="name" maxlength="12" autocomplete="off" autocapitalize="words" value="${esc(q.name)}"></label>
      <div class="two"><label>Gender<select data-mf="sex">${options({ m: 'Male', f: 'Female', x: 'Rather not say' }, q.sex)}</select></label>${box('age', 'Age', 'numeric')}</div>
      <div class="two">${box('cm', 'Height (cm)')}${box('kg', 'Weight (kg)')}</div>
      <label>Goal<select data-mf="goal">${options(GOALS, q.goal)}</select></label>
      <p class="dim">Days they exercise</p><div class="days">${[1, 2, 3, 4, 5, 6, 0].map(i => `<button class="chip" data-act="mateday" data-v="${i}" aria-pressed="${q.days.includes(i)}" aria-label="${DAYS[i]}">${DAYS[i][0]}</button>`).join('')}</div>
      <label>Diet<select data-mf="diet">${options(F.DIETS, q.diet)}</select></label><p class="dim">Leave out</p><div class="two">${Object.entries(F.AVOID).map(([k, l]) => checkBox(q.avoid.includes(k), 'mateavoid', `data-k="${k}"`, l)).join('')}</div>
      <p class="dim small">With an allergy, always check the packet as well.</p><button class="btn main" data-act="mateadd">Add them</button></div>`}</div>`;
}
// A partner's link can arrive before this person has set up, so it waits until they have.
const INBOX = 'workout-coach:mate';
// The links in the emails open the app with ?mode= and a code that works once. The code is taken out of the address straight away.
function takeMail() {
  const q = new URLSearchParams(location.search), code = q.get('oobCode'), mode = q.get('mode'), reset = mode === 'resetPassword';
  if (!code || !(reset || ['verifyEmail', 'verifyAndChangeEmail', 'recoverEmail'].includes(mode))) return;
  history.replaceState(null, '', location.pathname + location.hash); if (!Cloud.ready()) return;
  const a = ui.acct = { m: reset ? 'newpass' : 'confirm', code, mode, email: '', say: '', busy: reset };
  if (reset) Cloud.linkFor(code).then(email => { a.email = email; }, e => { a.say = Cloud.explain(e); a.dead = e.code !== 'OFFLINE' && e.status < 500; }).finally(() => { a.busy = false; if (ui.acct === a) render(); });
}

// Back from reading the email: pick up at the code screen
function takeCode() { const c = codeLeft(), a = Cloud.account(); if (c && !ui.acct && Cloud.ready() && (!a || a.out)) ui.acct = { m: 'digits', email: c.email, ticket: c.ticket, say: '' }; }
function takeLink() {
  if (!location.hash.startsWith('#mate=')) return;
  const m = F.readMate(location.hash); history.replaceState(null, '', location.pathname + location.search);
  if (!m) return toast('That link is not complete. Ask them to send it again.');
  try { localStorage.setItem(INBOX, JSON.stringify(m)); } catch { /* asked now or not at all */ }
}
async function offerMate(given) {
  if (ui.setup || locked() || $('#dlg').open) return;
  let m = given; try { m ||= F.cleanMate(JSON.parse(localStorage.getItem(INBOX))); } catch { /* nothing usable */ }
  if (!m) return;
  const old = state.mate, yes = await ask(`Cook with ${m.name}?`, `${old ? `This replaces ${old.name === m.name ? 'their old details' : old.name}. ` : ''}Your meals will show portions for both of you.`, 'Add');
  localStorage.removeItem(INBOX); if (!yes) return;
  state.mate = m; state.food.swaps = {}; pairSay = ''; pairLook = 0; save(); pair(); ui.tab = 'meals'; render(true); toast(`${m.name} added. Send them your link too.`);
}

/* ---------- keeping two phones' meals matched, when both people have accounts ---------- */
const PAIR = 'workout-coach:pair'; // what was last sent, so nothing is sent twice
let pairT, pairing = false, pairSay = '', pairLook = 0;
const newId = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function pairSoon() { if (Cloud.usable() && state.pair) { clearTimeout(pairT); pairT = setTimeout(() => pair(false), 3000); } }
async function pair(look = true) {
  if (!Cloud.usable() || ui.setup || !(state.pair || state.mate?.link)) return;
  if (pairing) return pairSoon();
  if (look && Date.now() - pairLook < 10000) look = false;
  pairing = true;
  try {
    if (look && state.mate?.link) {
      const link = state.mate.link, text = await Cloud.pairGet(link), m = text && F.readShare(text, link); pairLook = Date.now();
      if (state.mate?.link !== link) return;
      if (!m) pairSay = `${state.mate.name} has stopped matching. The last details you had are still here.`;
      else {
        if (state.mate.slotsAt >= m.slotsAt) { m.slots = state.mate.slots; m.slotsAt = state.mate.slotsAt; } // whoever changed the shared meals last decides
        pairSay = 'Matching by itself.';
        if (JSON.stringify(m) !== JSON.stringify(state.mate)) { state.mate = m; save(); if (['meals', 'mate'].includes(ui.tab) && !ui.acct && !$('#dlg').open && !document.activeElement?.matches('input, select, textarea')) render(); }
      }
    }
    if (C.keepTeam(state, today())) save();
    if (state.pair) {
      const id = state.pair, text = F.mateShare(state, today()), key = id + text;
      if (localStorage.getItem(PAIR) !== key) { await Cloud.pairPut(id, text); try { localStorage.setItem(PAIR, key); } catch { /* sent again next time */ } }
    }
  } catch (e) { if (e.code !== 'GONE') pairSay = e.status === 403 ? 'Matching is not available yet. Meals still use the last link you opened.' : 'Could not check just now. It will try again.'; }
  finally { pairing = false; const el = $('#pair'); if (el) el.textContent = pairLine(); }
}
const pairLine = () => !Cloud.account() ? 'Sign in on both phones, then swap links again, and your meals stay matched by themselves.' : !state.mate?.link || !state.pair ? 'To keep your meals matched by themselves, both sign in, then send each other your links once more.' : pairSay || 'Matching by itself.';

/* ---------- fireworks: low-resolution canvas scaled up for chunky pixels ---------- */
let fxRun = 0;
function fireworks() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#fx'), W = cv.width = Math.ceil(innerWidth / 5), H = cv.height = Math.ceil(innerHeight / 5), x = cv.getContext('2d'), run = ++fxRun;
  const cols = ['#ff5268', '#5b9dff', '#ffcb3d', '#4fd077', '#e07be0', '#ffffff'], bits = [], t0 = performance.now(); let shot = 0, prev = t0;
  cv.hidden = false;
  const rockets = [...Array(7)].map((_, i) => ({ at: i * 260, x: W * (.15 + .7 * ((i * 0.381966 + .2) % 1)), y: H * (.16 + .34 * ((i * .618) % 1)), c: cols[i % cols.length] }));
  const frame = now => {
    if (run !== fxRun) return;
    const t = now - t0, dt = Math.min(50, now - prev) / 1000; prev = now; x.clearRect(0, 0, W, H);
    for (const r of rockets) { const q = (t - r.at) / 450; if (q > 0 && q < 1) { x.fillStyle = '#fff'; x.fillRect(r.x | 0, (H - (H - r.y) * q) | 0, 1, 3); } }
    while (shot < rockets.length && t > rockets[shot].at + 450) { const r = rockets[shot++]; for (let k = 0; k < 44; k++) { const a = k / 44 * Math.PI * 2, v = k % 2 ? 34 : 19; bits.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.1, c: k % 5 ? r.c : '#fff' }); } }
    for (const b of bits) { b.life -= dt; if (b.life <= 0) continue; b.vy += 24 * dt; b.vx *= .985; b.x += b.vx * dt; b.y += b.vy * dt; if (b.life > .35 || (now / 60 | 0) % 2) { x.fillStyle = b.c; x.fillRect(b.x | 0, b.y | 0, b.life > .6 ? 2 : 1, b.life > .6 ? 2 : 1); } }
    if (t < 3600) requestAnimationFrame(frame); else cv.hidden = true;
  };
  requestAnimationFrame(frame);
}

// Confetti shot from both sides, on the same chunky canvas
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#fx'), W = cv.width = Math.ceil(innerWidth / 5), H = cv.height = Math.ceil(innerHeight / 5), x = cv.getContext('2d'), run = ++fxRun, cols = ['#ff5268', '#5b9dff', '#ffcb3d', '#4fd077', '#e07be0', '#ffffff'], t0 = performance.now(); let prev = t0;
  const bits = [...Array(130)].map((_, i) => { const l = i % 2, up = H * (.75 + Math.random() * .75); return { at: (i % 3) * 420 + Math.random() * 160, x: l ? 0 : W, y: H * .72, vx: (l ? 1 : -1) * W * (.15 + Math.random() * .75), vy: -up, c: cols[i % 6], s: Math.random() * 9 }; });
  cv.hidden = false;
  const frame = now => {
    if (run !== fxRun) return;
    const t = now - t0, dt = Math.min(50, now - prev) / 1000; prev = now; x.clearRect(0, 0, W, H);
    for (const b of bits) {
      if (t < b.at) continue;
      b.vx *= .975; b.vy = Math.min(26, b.vy + H * 1.1 * dt); b.x += (b.vx + (b.vy > 0 ? Math.sin(now / 220 + b.s) * 9 : 0)) * dt; b.y += b.vy * dt;
      const flat = (now / 140 + b.s | 0) % 2; x.fillStyle = b.c; x.fillRect(b.x | 0, b.y | 0, flat ? 2 : 1, flat ? 1 : 2);
    }
    if (t < 7000 && bits.some(b => b.y < H)) requestAnimationFrame(frame); else cv.hidden = true;
  };
  requestAnimationFrame(frame);
}

/* ---------- celebrations ---------- */
let xpT, partyT;
function xpPop(n) {
  const el = $('#xp'); clearTimeout(xpT); el.className = '';
  el.innerHTML = `${sprite('cheer', state.active?.workout || 'upperA', state.look, 80)}<b>+${n} EXP</b>`;
  void el.offsetWidth; el.className = 'on'; xpT = setTimeout(() => { el.className = ''; el.innerHTML = ''; }, 1900);
}
const medal = (size = 44, on = true) => hd16() ? hd16().prop(`medal:${+on}`, Math.round(size * .75), 'medal') : `<svg class="medal" width="${size}" height="${size}" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true"><path fill="#ff5268" d="M3 0h3v5h-3z"/><path fill="#5b9dff" d="M8 0h3v5h-3z"/><path fill="#c98a12" d="M5 4h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z"/><path fill="#ffcb3d" d="M5 5h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/><path fill="#fff" d="M5 6h2v1h-1v1h-1z"/></svg>`;
function checkBadges() {
  const got = C.badges(state, today()).filter(b => b.got && !state.badges.includes(b.id)); if (!got.length) return;
  state.badges.push(...got.map(b => b.id)); save();
  const say = `Badge earned: ${got.map(b => b.name).join(' and ')}`, p = $('#party');
  if (!p.hidden) return toast(say); // something bigger is already on screen
  p.className = 'soft'; p.hidden = false; p.innerHTML = `<div class="panel" role="status">${medal(98)}<h2>${say}</h2><p>${got.map(b => b.what).join('. ')}</p></div>`;
  jingle([659, 784, 1047], .11); clearTimeout(partyT); partyT = setTimeout(closeParty, 4500);
}
// A lift beat everything logged before it. Shown over the page, but never blocks the next set.
function bestParty(e, set, was, more = 0) {
  const p = $('#party'); clearTimeout(partyT); p.className = 'soft pb'; p.hidden = false;
  p.innerHTML = `<div class="panel" role="status"><h1>NEW BEST!</h1><div class="lift-art">${sprite('herolift', 'upperA', state.look, 160)}</div><h2>${esc(e.name)}</h2><p>${C.setsText(e, [set])}</p>${was ? `<p>Your old best was ${C.setsText(e, [was])}</p>` : ''}${more ? `<p>And ${more} more new best${more > 1 ? 's' : ''}</p>` : ''}</div>`;
  fanfare(BEST, 2.5, .15); partyT = setTimeout(closeParty, 4500);
}
// Bests in entries of the session in progress: [exercise, set, old best]
function newBests(from = 0, to = state.active.entries.length) {
  const a = state.active, out = [];
  for (let i = from; i < to; i++) {
    const e = activeEx(i), sets = a.entries[i].sets.filter(s => C.isBest(state, e, s, a.id)), bw = C.latestWeight(state) ?? 75;
    if (sets.length) out.push([e, sets.reduce((x, y) => C.strength(e, [y], bw) > C.strength(e, [x], bw) ? y : x), C.bestSet(state, e, a.id)]);
  }
  return out;
}
function closeParty() { clearTimeout(partyT); const p = $('#party'); p.hidden = true; p.innerHTML = ''; }
function activityDone(id, n, test) {
  const p = $('#party'), [pal, side] = partner(); clearTimeout(partyT); p.className = 'soft'; p.hidden = false;
  const two = a => sprite(a, 'upperA', state.look, 144) + sprite(a, side, pal, 144, true), team = id === 'pilates';
  p.innerHTML = `<div class="panel"><h2>${SPORTS[id].name} done!</h2><div class="perform"><div class="duo doing">${team ? two('teaser') : sprite(poseOf(id), 'upperA', state.look, 192)}</div><div class="duo yay">${team ? two('hifive') : sprite('hooray', 'upperA', state.look, 192)}</div></div><p>Nice one, ${esc(myName())}!</p><p>${test ? 'Just a test' : `+${C.XP.activity} EXP. ${n} this week`}</p></div>`;
  cheer(); partyT = setTimeout(() => { closeParty(); offer(); }, 5000);
}
function levelUp(test) {
  const p = $('#party'), pr = C.progress(state); clearTimeout(partyT); p.className = 'level'; p.hidden = false;
  p.innerHTML = `<div class="panel" role="alertdialog" aria-label="Level up"><h1>LEVEL UP!</h1><div class="lift-art">${lookWithPet('herolift', 208)}</div><h2>${esc(myName())}</h2><p>${test ? `Just a test. You are still level ${pr.level}.` : `${C.noLifts() ? 'Everything you planned is done' : 'Every exercise done'} this week. You are now level ${pr.level}. +${C.XP.week} EXP`}</p>${!test && unlockedAt(pr.level).length ? `<p><b>Unlocked: ${unlockedAt(pr.level).join(' and ')}</b><br>Put it on from the You page.</p>` : ''}<button class="btn main" data-act="closeparty">Continue</button></div>`;
  partyT = setTimeout(() => { const a = $('.lift-art'); if (a) { a.innerHTML = lookWithPet('hero', 208); fireworks(); jingle([523, 659, 784, 1047, 784, 1047, 1319], .13); } }, 1250);
  p.querySelector('button').focus({ preventScroll: true });
}
// Something to play has just opened. It can wait: the Today page keeps it until it is played.
function offer() {
  if (!ui.prize) return; ui.prize = false; const m = C.nextMini(state, today()), foe = esc(C.nextStage(state, today()).foe); if (!m && !C.bossesWaiting(state)) return;
  const p = $('#party'); clearTimeout(partyT); p.className = 'level'; p.hidden = false;
  p.innerHTML = `<div class="panel" role="alertdialog" aria-label="${m ? 'Mini game ready' : 'Boss fight ready'}"><h1>${m ? 'MINI GAME!' : 'BOSS FIGHT!'}</h1><div class="lift-art">${m ? lookWithPet('hooray', 176) : foeArt(C.nextStage(state, today()).boss, 150)}</div><h2>${m ? esc(m.name) : `${foe} is here`}</h2><p>${m ? `${m.quest ? `That is another ${MINI_EXP} EXP.` : 'You are halfway through your week.'} The better you play, the harder your first hit on ${foe}.` : `You earned ${BOSS_EXP} EXP. Beat the boss, then open your chest.`}</p><button class="btn main" data-act="${m ? 'mini' : 'play'}">Play</button><button class="link center" data-act="closeparty">Save it for later</button></div>`;
  jingle([523, 659, 784], .1); p.querySelector('button').focus({ preventScroll: true });
}
async function playMini(s) {
  closeParty(); const score = await playGame({ stage: s, look: state.look, partner: [partner()[0], state.mate?.name || 'your partner'], pet: petArt, ...C.bossPower(state, C.monday(today()), s.quest), sound: jingle, audio });
  if (score === null) return toast('Saved for later');
  state.minis[s.week] = Math.round(Math.max(.3, Math.min(1, score)) * 100) / 100; save(); // playing at all is worth something
  render();
  const p = $('#party'), foe = esc(C.nextStage(state, today()).foe), boss = C.bossesWaiting(state); p.className = 'level'; p.hidden = false;
  p.innerHTML = `<div class="panel" role="alertdialog" aria-label="Mini game done"><h1>${score >= .8 ? 'AMAZING!' : 'NICE ONE!'}</h1><div class="lift-art">${lookWithPet('hooray', 176)}</div><h2>Your first hit just got stronger</h2><p>${boss ? `${foe} is waiting. Go and use it!` : `It is saved up for ${foe}.`}</p>${boss ? '<button class="btn main" data-act="play">Fight the boss</button><button class="link center" data-act="closeparty">Save it for later</button>' : '<button class="btn main" data-act="closeparty">Continue</button>'}</div>`;
  fireworks(); p.querySelector('button').focus({ preventScroll: true });
}
// Every exercise done: a boss and a chest come before the level up. It can wait, and the level counts either way.
const lookWithPet = (id, size, look = state.look) => `<div class="withpet">${sprite(id, 'upperA', look, size)}${petArt(Math.round(size * .34), look.pet)}</div>`;
// The companion hatches and grows with full weeks. Pets from chests can take its place.
const petArt = (size, id = state.look.pet) => { if (id === 'none') return ''; if (PETS[id]) return pet(id, size); const w = C.palWeeks(state); return w === null ? '' : buddy(w, state.egg ?? 0, size); };
// Their room, with whatever they have put in it
function den() {
  const d = state.look.den || {}, at = (k, size) => d[k] ? `<span class="d-${k}">${decor(d[k], Math.round(DECOR[d[k]][2][0].length * size))}</span>` : '';
  return `<div class="den ${hd16() ? `hd-den room-${state.look.room || 'none'}` : ''}">${at('wall', 4)}${at('sky', 5)}${at('left', 5)}${at('right', 5)}${sprite('skip', 'upperA', state.look, 192)}<span class="d-pet">${petArt(60)}</span></div>`;
}
// The session is saved: a quick replay of what they just did, then a victory pose, confetti and what it added up to. `then` runs when they carry on.
const POSES_END = ['win', 'flex', 'hooray'];
function sessionDone(name, shirt, list, exp, best, then, end = POSES_END[Math.floor(Math.random() * POSES_END.length)]) {
  const p = $('#party'), sets = state.sessions.at(-1)?.easy ? list.reduce((n, x) => n + x[1].length, 0) || exp : exp, kg = C.lifted(list), did = list.map(([e]) => e).slice(-4), still = matchMedia('(prefers-reduced-motion: reduce)').matches; clearTimeout(partyT); p.className = 'level'; p.hidden = false; ui.after = then;
  const fact = (n, what) => `<li><b>${n}</b><span>${what}</span></li>`;
  p.innerHTML = `<div class="panel session" role="alertdialog" aria-label="Workout done"><h1>WORKOUT DONE!</h1><div class="lift-art" data-s="${shirt}"></div><h2 id="did"></h2><div class="after"><p>Nice work, ${esc(myName())}!</p><ul class="facts">${fact(sets, sets === 1 ? 'set' : 'sets')}${kg ? fact(`${Math.round(kg).toLocaleString('en-AU')} kg`, 'lifted') : ''}${fact(`+${exp * C.XP.set}`, 'EXP')}</ul>${best ? `<p class="rare">${best} new best${best > 1 ? 's' : ''}!</p>` : ''}<p class="small">Your next targets are set.</p></div><button class="btn main" data-act="sessiondone">Continue</button></div>`;
  const el = p.firstChild, art = el.querySelector('.lift-art'), say = el.querySelector('#did'); let i = 0;
  p.querySelector('button').focus({ preventScroll: true });
  const finale = () => {
    if (!el.isConnected) return;
    el.classList.add('won'); art.innerHTML = `<div class="withpet"><div class="me ${end}">${sprite(end, shirt, state.look, 200)}</div>${petArt(68)}</div>`; say.textContent = name;
    if (end === 'win') { const pose = victor(art.querySelector('.me'), shirt, state.look, 200); if (still) pose(.5); else { const t0 = performance.now(), id = setInterval(() => { if (!art.isConnected) return clearInterval(id); pose((performance.now() - t0) / 1000); }, 80); } }
    confetti(); navigator.vibrate?.([60, 40, 60, 40, 160]); cheer(true);
  };
  const next = () => {
    if (!el.isConnected) return; if (i >= did.length) return finale();
    const e = did[i]; art.innerHTML = sprite(e.id, shirt, state.look, 200); say.textContent = e.name; jingle([392 * 2 ** (i++ / 6)], .06); partyT = setTimeout(next, 850);
  };
  if (still) finale(); else next();
}
function weekWon() {
  if (!C.stagesWaiting(state).includes(C.monday(state.active?.date || ui.day))) return levelUp();
  const p = $('#party'), s = C.nextStage(state, today()); clearTimeout(partyT); p.className = 'level'; p.hidden = false; ui.levelNext = true;
  p.innerHTML = `<div class="panel" role="alertdialog" aria-label="Week done"><h1>WEEK DONE!</h1><div class="lift-art">${lookWithPet('hooray', 176)}</div><h2>${esc(s.foe)} is waiting</h2><p>Beat the boss with your own exercises, then open your chest.</p><button class="btn main" data-act="play">Fight the boss</button><button class="link center" data-act="later">Save it for later</button></div>`;
  jingle([523, 659, 784], .1); p.querySelector('button').focus({ preventScroll: true });
}
// The balloons are put away for games, where they would get in the way.
const playGame = async o => { season.balloon = false; try { return await play(o); } finally { season.balloon = season.hat === 'party'; } };
let test = null; // a game being tried out from the More page: nothing is saved
async function playTeam(t) {
  closeParty(); let b = C.bossPower(state, C.monday(today())); if (!b.real) b = C.bossPower(state, C.addDays(C.monday(today()), -7)); // nothing trained yet this week
  const s = { ...stageFor(t.n), id: 'boss', team: true, boss: t.boss, title: t.boss[0], how: bossOf(stageFor(0)).how, tune: `boss${(t.n * 2 + 3) % 8}`, week: C.monday(today()) };
  const score = await playGame({ stage: s, look: state.look, partner: [partner()[0], state.mate?.name || 'your partner'], pet: petArt, ...b, boost: 25, sound: jingle, audio });
  showChest(s, score);
}
async function playStage(s) {
  closeParty(); const b = C.bossPower(state, s.week, s.quest), o = { look: state.look, partner: [partner()[0], state.mate?.name || 'your partner'], pet: petArt, ...b, sound: jingle, audio };
  // The mini game from earlier in the week makes the first hit harder. The ones on the More page (only) are played by themselves.
  const mini = s.only ? 0 : C.miniScore(state, s), got = await playGame(s.only === 'warm' ? { ...o, stage: s } : { ...o, stage: bossOf(s), boost: b.boost + Math.round(mini * 10) });
  const score = s.only ? got : (mini + Math.min(1, got ?? 0)) / 2;
  showChest(s, score);
}
function showChest(s, score) {
  const p = $('#party'); p.className = 'level'; p.hidden = false; ui.chest = { s, score: score ?? 0, taps: 0, need: TAPS[Math.floor(Math.random() * TAPS.length)] };
  p.innerHTML = `<div class="panel" role="alertdialog" aria-label="Chest"><h1>${s.team ? 'TEAM CHEST!' : 'YOUR CHEST!'}</h1><button class="chestbox" data-act="openchest" aria-label="Open the chest">${chest(false)}</button><p id="chestsay" aria-live="polite">Tap it to open</p></div>`;
  p.querySelector('button').focus({ preventScroll: true });
}
// It takes a surprise number of taps. Each one shakes it harder and makes it glow brighter, until it bursts.
const TAPS = [10, 15, 20, 25];
function hitChest() {
  const c = ui.chest, el = $('.chestbox'); if (!c || !el) return; const k = ++c.taps / c.need; if (k >= 1) return openIt();
  el.style.setProperty('--glow', k.toFixed(2)); el.classList.add('hit'); el.classList.remove('jolt'); void el.offsetWidth; el.classList.add('jolt');
  const say = k < .3 ? 'Keep tapping!' : k < .6 ? 'It is starting to glow!' : k < .85 ? 'Harder!' : 'Nearly there!', p = $('#chestsay'); if (p.textContent !== say) p.textContent = say;
  jingle([262 * 2 ** (k * 1.5)], .05); navigator.vibrate?.(10 + Math.round(k * 30));
}
const coinArt = () => prop('coin', COIN, 24);
const coinBurst = () => `<div class="coins" aria-hidden="true">${[...Array(26)].map((_, i) => `<i style="--x:${Math.round((Math.random() - .5) * 340)}px;--y:${-Math.round(120 + Math.random() * 240)}px;--d:${(i % 6) * .05}s">${coinArt()}</i>`).join('')}</div>`;
function openIt() {
  const { s, score } = ui.chest, got = C.rollChest(state, score, undefined, s.team), [kind, id] = (got.item || '').split(':'), p = $('#party'), next = test ? false : ui.levelNext, what = got.item && LOOT[got.item]; ui.chest = null;
  if (s.team) got.coins *= 2;
  if (!test) { if (s.team) { state.prizes.push([got.coins, got.item]); state.team.won++; } else { state.games[s.week] = [got.coins, got.item]; ui.walk = true; } save(); render(); }
  const art = !what ? '' : kind === 'pet' ? (id === 'buddy' ? buddy(0, state.egg ?? 0, 100) : pet(id, 84)).replace('"pix pet"', '"pix pet bob"') : kind === 'room' ? decor(id, 96, 'bob') : '', jumper = sprite('hooray', 'upperA', kind === 'hat' ? { ...state.look, top: id, trying: true } : state.look, 130), noun = { pet: 'pet', room: 'room item', hat: 'hat' }[kind];
  p.innerHTML = `<div class="panel" role="alertdialog" aria-label="Chest opened"><div class="chestbox">${chest(true, 120)}</div><h1>+${got.coins} COINS</h1><div class="jumper">${jumper}${art}</div>${what ? `<p class="rare">${what[1]} ${id === 'buddy' ? 'find' : noun}!</p><h2>${what[0]}</h2>` : '<p>Just coins in this one. Spend them in the shop on the You page.</p>'}${s.team && !test ? `<p>${esc(state.mate?.name || 'Your partner')} gets a chest too.</p>` : ''}${test ? '<p>Just a test. Nothing was saved.</p>' : ''}
    ${what && !test ? `<button class="btn main" data-act="wearloot" data-v="${got.item}">${{ pet: 'Take it with me', room: 'Put it in my room', hat: 'Put it on' }[kind]}</button><button class="link center" data-act="chestdone">Not now</button>` : `<button class="btn main" data-act="chestdone">${next ? 'Level up' : 'Continue'}</button>`}</div>${coinBurst()}`;
  // Someone still tapping fast shouldn't press a button they haven't seen yet.
  const bs = p.querySelectorAll('.btn, .link'); bs.forEach(b => { b.disabled = true; }); setTimeout(() => { bs.forEach(b => { b.disabled = false; }); bs[0].focus({ preventScroll: true }); }, 1100);
  navigator.vibrate?.([60, 40, 120]); jingle(what ? [523, 659, 784, 1047, 1319] : [659, 784, 1047], .1); fireworks();
}
const useItem = (item, on = true) => { const [kind, id] = item.split(':'), l = state.look; if (item === 'pet:buddy') delete l.pet; else if (kind === 'pet') l.pet = id; else if (kind === 'hat') l.top = id; else { const at = DECOR[id][3]; l.den = { ...l.den }; if (on) l.den[at] = id; else delete l.den[at]; } };

/* ---------- world map: one stop for each boss beaten, a new area every four ---------- */
function viewMap() {
  const n = Object.keys(state.games).length, here = areaOf(n), from = ui.walk && n ? n - 1 : n, seen = [...Array(here.i + 1)].map((_, i) => i).reverse();
  const area = (i, locked) => { const base = i * 4, me = i === here.i, start = from < base ? [-6, 60] : STOPS[from - base];
    return `<div class="card area ${locked ? 'off' : ''}"><h2>${locked ? 'Next: ' : ''}${areaOf(base).name}</h2><div class="map" ${me && ui.walk ? 'data-walk' : ''}>${land(i)}${STOPS.map(([x, y], k) => { const w = base + k, done = w < n; return `<span class="stop ${done ? 'done' : ''} ${w === n ? 'now' : ''}" style="left:${x}%;top:${y}%" role="img" aria-label="Stop ${w + 1}${done ? ', beaten' : w === n ? `, ${esc(stageFor(w).foe)}` : ''}">${done ? `<svg viewBox="3 6 10 8" width="18" shape-rendering="crispEdges" aria-hidden="true">${TICK}</svg>` : foeArt(stageFor(w).boss, hd16() ? 60 : 38)}</span>`; }).join('')}${me ? `<span class="walker" style="left:${start[0]}%;top:${start[1]}%">${(hd16() ? hd16().sprite('stroll', 'upperA', state.look, 64) : sprite('walk', 'upperA', state.look, 64))}${petArt(26)}</span>` : ''}</div>${me ? `<p class="dim">Stop ${n % 4 + 1} of 4. ${esc(stageFor(n).foe)} is next.</p>` : locked ? `<p class="dim">Opens after ${base - n} more ${base - n === 1 ? 'boss' : 'bosses'}.</p>` : ''}</div>`; };
  return `<div class="stack"><button class="link" data-act="tab" data-t="you">Back to You</button><h1>World map</h1>${C.bossesWaiting(state) ? '<button class="btn main" data-act="play">Fight the boss</button>' : ''}${area(here.i)}${area(here.i + 1, true)}${seen.slice(1).map(i => area(i)).join('')}</div>`;
}
// Walk to the new stop once the map is on screen
function walkOn() {
  const el = document.querySelector('[data-walk] .walker'); if (!el) return; const n = Object.keys(state.games).length, [x, y] = STOPS[n % 4]; ui.walk = false;
  setTimeout(() => { if (!el.isConnected) return; el.style.left = `${x}%`; el.style.top = `${y}%`; }, 500);
}
function teamCard() {
  if (!state.mate) return ''; const t = C.teamBoss(state, today()), who = esc(state.mate.name);
  if (!t) return `<div class="card"><h2>Team boss</h2><p class="dim">You and ${who} can wear down one big boss together. Swap partner links again from the Meals page to start.</p></div>`;
  return `<div class="card"><h2>Team boss: ${t.boss[0]}</h2><div class="foeline">${foeArt(t.boss, 96)}<div class="grow"><p>${t.waiting ? 'Worn out! Land the final blow.' : `${t.left} of ${C.TEAM_HP} health left.`}</p><p class="dim">Hits so far: you ${t.mine}, ${who} ${t.synced ? t.theirs : 'not in yet'}.</p></div></div>${t.waiting ? '<button class="btn main" data-act="playteam">Final blow</button>' : `<p class="dim">Every bit of training you both do hits it. A full week is 100. There is no time limit, and you both get a chest.</p>`}</div>`;
}
const tourLine = () => {
  const s = C.nextStage(state, today()), wait = C.bossesWaiting(state), m = C.nextMini(state, today()), q = C.quest(state), wk = C.weekProgress(state, today()), did = state.minis[C.monday(today())] !== undefined;
  const boss = wait ? `${esc(s.foe)} is ready to fight.` : q.on ? `${esc(s.foe)} is next. ${q.toBoss} more activity EXP to fight it.` : wk.full ? `Beaten! Next week's boss: ${esc(s.foe)}.` : `This week's boss: ${esc(s.foe)}. Finish the week to fight it.`;
  const mini = m ? `${esc(m.name)} is ready to play.` : q.on ? `Next mini game in ${q.toMini} activity EXP.` : wk.full ? '' : did ? 'Mini game played. It makes your first hit harder.' : 'A mini game opens halfway through the week.';
  return `<div class="foeline">${foeArt(s.boss, 72)}<p class="grow">${boss}</p></div>${q.on && !wait ? `<div data-s="lowerA">${bar(Math.max(0, BOSS_EXP - q.toBoss) / C.XP.activity, BOSS_EXP / C.XP.activity, 'activities')}</div>` : ''}${mini ? `<p class="dim">${mini}</p>` : ''}${m ? '<button class="btn" data-act="mini">Play the mini game</button>' : ''}${wait ? '<button class="btn main" data-act="play">Fight the boss</button>' : ''}<button class="btn" data-act="map">World map</button>`; };;
// Run a change, and celebrate if it is what finished the week.
// Today's session has just finished off the week. The boss waits until it is saved, so the cool-down comes first.
const bossHeld = () => { const a = state.active; if (!a || !cooling(a) || !weekFull()) return false; state.active = null; const full = C.weekProgress(state, a.date).full; state.active = a; return !full; };
const weekFull = () => { const d = state.active?.date || ui.day; return C.weekProgress(state, d).full; };

/* ---------- more ---------- */
const RULES = ['Compounds: stop with 1-2 reps left. Last set of isolation work: 0-1.', 'Rest 2-3 min on the first two lifts, 60-90 sec on the rest.', 'Add a rep somewhere each week. Add load when every set reaches the top of its range.', 'Stick to the listed number of sets.', 'Take a lighter week every 5-6 weeks: half the sets, about the same weights.', 'If two main lifts drop for two weeks running, eat 150-200 more calories a day or take a lighter week.'];
/* ---------- account ---------- */
const hasData = () => state.onboarded || !!(state.sessions.length || state.active || state.body.length || Object.keys(state.known).length || Object.values(state.act).some(d => Object.keys(d).length));
// By invite there is one way in for everybody, new or returning: type your email, then the 6-digit code we send. A password still works as a backup.
const JOIN = INVITE ? 'Sign in with my email' : 'Sign up';
const orIn = INVITE ? '' : '<button class="btn" data-act="acct" data-m="in">Sign in</button>';
// The code screen comes back if the phone closes the app while they are reading the email
const CODE = 'workout-coach:code';
const codeKeep = o => { try { o ? localStorage.setItem(CODE, JSON.stringify(o)) : localStorage.removeItem(CODE); } catch { /* they can ask for another */ } };
const codeLeft = () => { try { const o = JSON.parse(localStorage.getItem(CODE)); return o?.till > Date.now() && o.email && o.ticket ? o : null; } catch { return null; } };
let agreeing = null; // set while someone new is being asked to agree, before anything of theirs is saved
function accountCard() {
  const a = Cloud.account();
  if (!a) return `<div class="card"><h2>Account</h2><p class="dim">${INVITE ? 'Sign in' : 'Sign up with your email'} and your log saves online by itself. Sign in on a new phone and it's all there.</p><button class="btn main" data-act="acct" data-m="up">${JOIN}</button>${orIn}</div>`;
  return `<div class="card"><h2>Account</h2><p style="overflow-wrap:anywhere">${esc(a.email)}</p><p class="dim" id="cloud" aria-live="polite">${cloudLine(a)}</p>${a.out ? '<button class="btn main" data-act="acct" data-m="in">Sign in again</button>' : '<button class="btn" data-act="syncnow">Save online now</button>'}${INVITE && !a.out ? '<button class="btn" data-act="acct" data-m="setpass">Set or change password</button>' : ''}<button class="btn" data-act="signout">Sign out</button><div class="row"><button class="link grow" data-act="acct" data-m="privacy">Privacy</button><button class="link grow" data-act="acct" data-m="delete">Delete my account</button></div></div>`;
}
const cloudLine = a => a.out ? 'Signed out online. Your log is still on this phone.' : a.problem ? `Not saved online yet. ${esc(a.problem)}` : a.waiting ? 'Saving online...' : a.at ? `Saved online ${C.longDate(C.iso(new Date(a.at))).slice(0, -5)} at ${new Date(a.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}.` : 'Saves online by itself.';
function viewAccount() {
  const q = ui.acct, m = q.m, go = (to, l) => `<button type="button" class="link center" data-act="acct" data-m="${to}">${l}</button>`, off = q.busy ? 'disabled' : '';
  const email = `<label>Email<input id="am" type="email" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(q.email)}"></label>`, pass = (l, kind) => `<label>${l}<input id="ap" type="password" autocomplete="${kind}" maxlength="200"></label>`;
  const say = q.say ? `<p role="alert"><b>${esc(q.say)}</b></p>` : '', main = l => `<button class="btn main" ${off}>${q.busy ? 'One moment...' : l}</button>`;
  const hello = `${moving() && !left ? `<div class="card stack"><h2>Welcome to the new +EXP</h2><p>${iphone && !installed() ? `On an iPhone, put it on your home screen first. ${howInstall()} Then open it from there and sign in.` : `${m === 'mail' ? 'Sign in with the same email as before' : 'Type your usual password'}, and everything will be here.`}</p></div>` : ''}`;
  const body = {
    mail: () => `<h1>What's your email?</h1>${hello}<p>We'll send you a 6-digit code to sign in. No password needed.</p><form class="stack">${email}${say}${main('Email me a code')}</form>${go('pass', 'Use my password instead')}<p class="dim">+EXP is invite only for now. Not invited yet? Email ${esc(Cloud.project.contact)}.</p>`,
    digits: () => `<h1>Check your email</h1><p>${q.why ? 'We’ve sent a 6-digit code to' : 'If you’ve been invited, a 6-digit code is on its way to'} <b style="overflow-wrap:anywhere">${esc(q.email)}</b>.</p><form class="stack"><label>Your code<input id="cd" class="digits" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000000" value="${esc(q.digits || '')}"></label>${say}${main({ delete: 'Delete my account', setpass: 'Continue' }[q.why] || 'Sign in')}</form><p class="dim">It can take a minute. If you can't see it, check your junk folder.</p><button class="btn" data-act="codeagain" ${off}>Send another email</button>${q.why ? '' : go('mail', 'Use a different email')}`,
    agree: () => `<h1>You're in!</h1><p>One quick thing before you start. Your training is saved to your account, so you can't lose it.</p><form class="stack"><label class="agree"><input id="ag" type="checkbox"><span>I'm 18 or over, and I agree to my training, weight, food and injury details being saved online.</span></label>${go('privacy', 'What is saved and who can see it')}${say}${main('Continue')}</form>`,
    up: () => `<h1>Sign up</h1><p class="dim">You need a free account to use the app. Your log saves online by itself, and comes back when you sign in on another phone.</p><form class="stack">${email}${pass('Password, 8 or more characters', 'new-password')}
      <label class="agree"><input id="ag" type="checkbox"><span>I'm 18 or over, and I agree to my training, weight, food and injury details being saved online.</span></label>${go('privacy', 'What is saved and who can see it')}${say}${main('Sign up')}</form>${go('in', 'I already have an account')}`,
    in: () => `<h1>${INVITE ? 'Sign in with a password' : 'Sign in'}</h1>${hello}<form class="stack">${email}${pass('Password', 'current-password')}${say}${main('Sign in')}</form>${go('forgot', INVITE ? 'I don’t know my password' : 'I forgot my password')}${go('up', INVITE ? 'Email me a code instead' : 'Sign up instead')}`,
    forgot: () => `<h1>Reset password</h1><form class="stack"><p class="dim">We'll email you a link to choose a new one.</p>${email}${say}${main('Email me a link')}</form>${go('in', 'Back to sign in')}`,
    newpass: () => `<h1>New password</h1>${q.dead ? `${say}${go('forgot', 'Email me a new link')}` : `<form class="stack"><p class="dim">${q.email ? `For <span style="overflow-wrap:anywhere">${esc(q.email)}</span>` : 'Choose a new password.'}</p>${pass('New password, 8 or more characters', 'new-password')}${say}${main('Save password')}</form>`}`,
    confirm: () => `<h1>${q.mode === 'recoverEmail' ? 'Undo email change' : 'Confirm your email'}</h1>${q.dead ? say : `<form class="stack"><p>${q.mode === 'recoverEmail' ? 'Go back to using this email to sign in to +EXP.' : 'Press the button to confirm this email is yours.'}</p>${say}${main(q.mode === 'recoverEmail' ? 'Undo the change' : 'Confirm my email')}</form>`}`,
    delete: () => `<h1>Delete my account</h1><p>This deletes your sign-in and the copy of your log saved online. It can't be undone. The log on this phone stays.</p><form class="stack">${INVITE ? "<p>We'll email you a code first, to make sure it's you.</p>" : pass('Your password', 'current-password')}${say}${main(INVITE ? 'Email me a code' : 'Delete my account')}</form>${INVITE ? go('delpass', 'Use my password instead') : ''}`,
    setpass: () => q.proof ? `<h1>Choose a password</h1><form class="stack">${pass('Password, 8 or more characters', 'new-password')}${say}${main('Save password')}</form>` : `<h1>Set a password</h1><p>It's optional. You can always sign in with a code from your email. A password also works when you can't get to your email.</p><form class="stack"><p>We'll email you a code first, to make sure it's you.</p>${say}${main('Email me a code')}</form><p class="dim">Your other phones will need to sign in again after you change it.</p>`,
    delpass: () => `<h1>Delete my account</h1><p>This can't be undone. The log on this phone stays.</p><form class="stack">${pass('Your password', 'current-password')}${say}${main('Delete my account')}</form>`,
    privacy: () => `<h1>Privacy</h1><div class="card stack">${PRIVACY().map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join('')}</div>`,
  }[m]();
  return `<div class="stack"><button class="link" data-act="acct" data-m="${m === 'privacy' && q.from ? q.from : ''}">Back</button>${body}</div>`;
}
const PRIVACY = () => [
  ['Why you need one', 'The app keeps your log in your account so you can’t lose it. It also works offline once you have signed in.'],
  ['What an account saves', 'Your email, and a copy of what is in the app: name, date of birth, gender, height, weight, goals, injuries, workouts, activities, food choices, notes, and your partner’s details if you add one. If you choose a password, it is handled by Google and can’t be read by anyone.'],
  ['Why', 'Only to keep your log safe and move it between your phones. It is not sold, used for adverts or shared. It is saved because you agreed to it, and you can stop at any time.'],
  ['Where it is kept', `In Google Firebase${Cloud.project.place ? `, in a database in ${esc(Cloud.project.place)}` : ''}. Sign-in is run by Google and may be handled in the United States. Google also records things like your internet address to keep the service secure. The app’s pages come from Cloudflare, who may do the same. Sign-in codes and password emails are sent by Resend, an email company in the United States, who see your email address and the message.`],
  ['Who can see it', 'You, when you are signed in. Other people using the app can’t. The person who runs the app could open it in Firebase, and would only do that to fix a problem or if you ask.'],
  ['Cycle workouts', 'If you turn on cycle workouts, your answers (when your last period started, your usual cycle length, and whether it is regular, irregular, affected by birth control or absent) stay on your phone. They are only saved to your account if you tick a separate box, and then the person who runs the app could open them in Firebase like the rest of your log. How you say you feel each day never leaves your phone. Your workout log does show which sessions you made easier, but not why. Cycle details are never part of a partner link, reminder or feedback. You can take them offline or delete them at any time under More.'],
  ['Cooking for two', 'If you send your partner link while signed in, a small extra copy of what is in the link, and how much of each week’s training you have finished, is kept up to date online for matched meals and the team boss. Only someone signed in with that link can read it. It is deleted when you stop cooking for two or delete your account.'],
  ...(Remind.can ? [['Reminders', 'If you turn on workout reminders, a notification address for your phone, the times to send them and when the last one went are kept with Cloudflare, who may handle them outside Australia. Your name, email and workouts are not. They are deleted when you turn reminders off.']] : []),
  ['Feedback', 'If you send feedback or score the app after your first week, your scores, your message, your name in the app and the app version are kept in the same database. Your email is added only if you tick the box. The person who runs the app can read it. It is deleted when they clear it or when you delete your account.'],
  ['How long', 'Until you delete your account under More. That removes the online copy straight away. Google may take longer to clear its own backups.'],
  ['Your choices', `You can save a full copy under More, correct anything in the app, or delete it all. For questions, or to ask for any of this, email ${esc(Cloud.project.contact)}. You can also complain to your data protection authority.`],
];
const accountGone = () => { state.pair = null; state.cycle = null; if (cyc) { cyc.online = false; delete cyc.uid; cycKeep(); } cycScrub(); localStorage.removeItem(PAIR); save(); ui.acct = null; render(true); toast('Account deleted. Your log is still on this phone.'); };
// Someone new agrees before anything is saved. Leaving the page means no.
let agreedNow = false;
const askAgree = () => new Promise(res => { agreeing = yes => { agreeing = null; agreedNow = yes; res(yes); }; ui.acct = { m: 'agree', email: ui.acct?.email || '', say: '' }; $('#toast').classList.remove('on'); render(true); });
function signedInNow() { ui.acct = null; if (ui.setup?.step === 0 && agreedNow) ui.setup.step = 1; render(true); toast(agreedNow ? 'You’re signed in. Let’s build your plan' : 'Signed in'); agreedNow = false; offerMate(); }
async function codeForm(q) {
  const show = t => { q.busy = false; q.say = t; if (ui.acct === q) render(); };
  if (q.m === 'agree') {
    if (state.me && state.me.age < 18) return show('The app is for people aged 18 or over. You can still save a backup of your log.');
    if (!$('#ag').checked) return show('Tick the box to agree.');
    q.busy = true; q.say = ''; render(); return agreeing ? agreeing(true) : ACT.acct({ m: 'mail' });
  }
  if (q.m === 'digits') {
    q.digits = $('#cd').value.replace(/\D/g, ''); if (q.digits.length !== 6) return show('Type all 6 numbers from the email.');
    q.busy = true; q.say = ''; render();
    try {
      const s = await Cloud.useCode(q.email, q.ticket, q.digits); codeKeep(null); if (ui.acct !== q) return;
      if (q.why === 'setpass') { ui.acct = { m: 'setpass', email: q.email, proof: s, say: '' }; render(true); $('#ap')?.focus({ preventScroll: true }); return; }
      if (q.why) { await Cloud.remove(s, state.pair); return accountGone(); }
      agreedNow = false; if (await Cloud.enter(s, chooseCopy, hasData, askAgree)) return signedInNow();
      if (ui.acct) { ui.acct = { m: 'mail', email: q.email, say: '' }; render(true); }
    } catch (e) {
      if (e.code === 'CODE_WRONG' || e.code === 'CODE_OLD' || e.code === 'OFFLINE') { if (e.code === 'CODE_OLD') q.ticket = null; if (e.code !== 'OFFLINE') q.digits = ''; if (ui.acct === q) { show(Cloud.explain(e)); $('#cd')?.focus(); return; } }
      if (ui.acct) { ui.acct = { m: q.why || 'mail', email: q.email, say: Cloud.explain(e) }; render(true); }
    }
    return;
  }
  if (q.proof) {
    const word = $('#ap').value, no = t => { show(t); if ($('#ap')) $('#ap').value = word; }; if (word.length < 8) return no('Use 8 or more characters for your password.');
    q.busy = true; q.say = ''; render();
    try { await Cloud.setPassword(q.proof, word); if (ui.acct !== q) return; ui.acct = null; render(true); toast('Password saved. A code from your email still works too'); }
    catch (e) { if (ui.acct !== q) return; if (/CREDENTIAL_TOO_OLD|TOKEN_EXPIRED|INVALID_ID_TOKEN/.test(e.code)) { ui.acct = { m: 'setpass', email: q.email, say: 'That took a while. Ask for a new code.' }; return render(true); } no(Cloud.explain(e)); }
    return;
  }
  const why = ['delete', 'setpass'].includes(q.m) ? q.m : null, email = why ? Cloud.account()?.email : $('#am').value.trim(); q.email = email;
  if (!/^\S+@\S+\.\S+$/.test(email || '')) return show('Enter your email.');
  await sendMeCode(q, email, why);
}
async function sendMeCode(q, email, why, ticket) {
  q.busy = true; q.say = ''; render();
  try {
    const t = await Cloud.askCode(email, ticket); if (ui.acct !== q) return;
    if (!why) codeKeep({ email, ticket: t, till: Date.now() + 600000 });
    ui.acct = { m: 'digits', email, ticket: t, why, say: '' }; render(!ticket); if (ticket || q.m === 'digits') toast('Sent. Give it a minute, and check your junk folder too'); else $('#cd')?.focus({ preventScroll: true });
  } catch (e) {
    if (ui.acct !== q) return;
    if (e.code === 'USE_PASSWORD') { ui.acct = why === 'setpass' ? { m: 'forgot', email, say: 'We can’t send codes right now. We can email you a link instead.' } : { m: why ? 'delpass' : 'in', email, say: Cloud.explain(e) }; return render(true); }
    q.busy = false; q.say = Cloud.explain(e); render();
  }
}
async function accountForm() {
  const q = ui.acct; if (!q || q.busy) return;
  if (['mail', 'digits', 'agree'].includes(q.m) || (INVITE && ['delete', 'setpass'].includes(q.m))) return codeForm(q);
  if (q.code) {
    const word = $('#ap')?.value ?? '', no = t => { q.busy = false; q.say = t; if (ui.acct !== q) return; render(); if ($('#ap')) $('#ap').value = word; };
    if (q.m === 'newpass' && word.length < 8) return no('Use 8 or more characters for your password.');
    q.busy = true; q.say = ''; render();
    try {
      if (q.m === 'newpass') { const r = await Cloud.newPassword(q.code, word); if (ui.acct !== q) return; ui.acct = { m: 'in', email: r.email || q.email, say: '' }; render(true); return toast('Password saved. Sign in with your new one.'); }
      await Cloud.confirmEmail(q.code); if (ui.acct !== q) return;
      ui.acct = null; render(true); toast(q.mode === 'recoverEmail' ? 'Done. Your old email is back. Change your password too, if this wasn’t you.' : 'Thanks, your email is confirmed.');
    } catch (e) { q.dead = ['EXPIRED_OOB_CODE', 'INVALID_OOB_CODE'].includes(e.code); no(Cloud.explain(e)); }
    return;
  }
  const email = $('#am')?.value.trim() ?? '', pass = $('#ap')?.value ?? '', bad = t => { q.email = email; q.say = t; const p = pass, g = $('#ag')?.checked; render(); if ($('#ap')) $('#ap').value = p; if ($('#ag')) $('#ag').checked = !!g; };
  if ($('#am') && !/^\S+@\S+\.\S+$/.test(email)) return bad('Enter your email.');
  if ($('#ap') && !pass) return bad('Enter your password.');
  if (q.m === 'up') {
    if (pass.length < 8) return bad('Use 8 or more characters for your password.');
    if (state.me && state.me.age < 18) return bad('The app is for people aged 18 or over. You can still save a backup of your log.');
    if (!$('#ag').checked) return bad('Tick the box to agree.');
  }
  const agreed = q.m === 'up'; q.busy = true; bad(''); if ($('#ag')) $('#ag').checked = agreed;
  try {
    if (q.m === 'forgot') { await Cloud.forgot(email); q.busy = false; ui.acct = { m: 'in', email, say: '' }; render(true); return toast('If that email has an account, a link is on its way. Check your junk folder too.'); }
    if (q.m === 'delete' || q.m === 'delpass') { await Cloud.remove(pass, state.pair); return accountGone(); }
    agreedNow = false; const ok = await Cloud.signIn(agreed, email, pass, chooseCopy, hasData, agreed ? null : askAgree);
    if (!ok) { q.busy = false; if (ui.acct === q) bad(''); else if (ui.acct) { ui.acct = { m: 'mail', email, say: '' }; render(true); } return; }
    if (!agreed) return signedInNow();
    ui.acct = null; if (ui.setup?.step === 0 && agreed) ui.setup.step = 1; render(true); toast(agreed ? `Signed up. We've sent an email to ${email}. If you can't see it, check your junk folder.` : 'Signed in'); offerMate();
  } catch (e) {
    const unknown = e.code === 'EMAIL_NOT_FOUND' && q.m === 'forgot' && "There's no account with that email. Check the spelling.";
    q.busy = false; if (ui.acct === q) bad(unknown || Cloud.explain(e)); else if (ui.acct?.m === 'agree') { ui.acct = { m: 'mail', email, say: Cloud.explain(e) }; render(true); }
  }
}
const choice = (title, text, buttons) => { // like ask(), with more than one way forward
  const d = $('#dlg'); if (d.open) d.close();
  d.innerHTML = `<h2>${esc(title)}</h2><p class="dim" style="margin-top:8px">${esc(text)}</p><div class="stack" style="margin-top:20px">${buttons.map(([v, l], i) => `<button class="btn ${i ? '' : 'main'}" value="${v}">${l}</button>`).join('')}<button class="btn" value="">Cancel</button></div>`;
  d.returnValue = ''; d.showModal(); d.querySelectorAll('button').forEach(b => { b.onclick = () => d.close(b.value); });
  return new Promise(res => d.addEventListener('close', () => res(d.returnValue || null), { once: true }));
};
const sessions = n => `${n} session${n === 1 ? '' : 's'}`;
const chooseCopy = theirs => choice('Which log do you want?', `Your account has ${sessions(theirs.sessions.length)}. This phone has ${sessions(state.sessions.length)}. The one you don't pick is replaced, but this phone keeps a copy you can bring back under More.`, [['online', 'Use the one in my account'], ['phone', 'Use the one on this phone']]).then(p => { if (p === 'phone') setAside(theirs, state); return p; });
function takeState(next) { // from the account, or another phone
  setAside(state, next);
  state = next; cycFollow(); useProgram(state.program); seedBadges(); for (const n of state.own) addOwn(n);
  if (!isNew()) { ui.setup = null; ui.oldLook = null; sessionStorage.removeItem(DRAFT); }
  if (state.active && state.active.cur >= state.active.entries.length) state.active.cur = 0;
  broken = null; ui.edit = ui.doneMsg = ui.drop = null; ui.lift = Object.values(PROGRAM)[0]?.ex[0].id ?? ui.lift;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { toast('Could not save. Export a backup now.'); }
  const d = $('#dlg'); if (d.open) d.close(''); render();
}
Cloud.connect({
  get: () => state, read: t => C.validate(JSON.parse(t)), merge: (a, b) => C.validate(C.merge(a, b)), apply: takeState,
  changed: what => { if (what === 'deleted') { toast('This account was deleted. Your log is still on this phone.'); if (!ui.acct) render(); return; } const el = $('#cloud'), a = Cloud.account(); if (el && a) { if (a.out) render(); else el.innerHTML = cloudLine(a); } },
});

// Checking the email takes a moment, so More is drawn again if it turns out to be the owner.
let seenEmail = null, isOwner = false, isTester = false;
function owner() {
  const email = Cloud.account()?.email?.trim().toLowerCase() || '';
  if (email !== seenEmail) {
    seenEmail = email; isOwner = isTester = false;
    if (email && OWNER) crypto.subtle.digest('SHA-256', new TextEncoder().encode(email)).then(b => {
      const hash = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); if (email !== seenEmail) return;
      isOwner = hash === OWNER; isTester = TESTERS.includes(hash); if ((isOwner || isTester) && (ui.tab === 'more' || ui.tab === 'wait') && !ui.setup && !ui.acct) render();
    });
  }
  return isOwner;
}
const tester = () => (owner(), isTester);
const gameTests = () => `${[...GAMES, DASH].map((g, i) => `<button class="btn" data-act="testgame" data-v="${i % GAMES.length}" data-b="${g[0]}">${g[1]}</button>`).join('')}${BOSSES.map((b, i) => `<button class="btn" data-act="testgame" data-v="${i}" data-b="boss">Boss: ${b[0]}</button>`).join('')}<button class="btn" data-act="testteam">Team boss</button>`;
// Everyone sees the blend. It is installed with the app; the plain 8-bit drawings only show if it can't load.
let artLoad = null, artFailed = false, drawn = false; // drawn: the first screen is up
function pickArt() {
  if (hd16() || artLoad || artFailed) return artLoad;
  return artLoad = import('./hd.js').then(m => m.loadHd('mix')).then(h => { setHd(h); document.documentElement.classList.add('mix'); }, () => { artFailed = true; })
    .finally(() => { artLoad = null; if (drawn && hd16()) { scene(); if (!ui.acct && (!ui.setup || !document.activeElement?.matches('input, select'))) render(); } });
}
// Feedback: anyone signed in can send it. The owner reads it all here; the online rules, not this page, are what keep it private.
const FEED = { idea: 'An idea', bug: 'Something is broken', other: 'Something else' }, FEEDSEEN = 'workout-coach:feedback-seen';
const feedNew = () => (ui.inbox || []).filter(x => x.at > (localStorage.getItem(FEEDSEEN) || '')).length;
function feedLoad(force) { // looks again at most every five minutes
  if (!owner() || !Cloud.usable() || ui.feedBusy || (!force && Date.now() - (ui.feedAt || 0) < 3e5)) return;
  ui.feedBusy = true; ui.feedAt = Date.now(); const was = JSON.stringify(ui.inbox);
  Cloud.feedbackList().then(l => { ui.inbox = l; ui.feedSay = ''; }, e => { ui.feedSay = e.status === 403 ? 'Feedback isn’t switched on yet. Publish the new rules in Firebase first.' : Cloud.explain(e); })
    .finally(() => { ui.feedBusy = false; if (!ui.setup && !ui.acct && (ui.tab === 'inbox' || (ui.tab === 'more' && JSON.stringify(ui.inbox) !== was && !document.activeElement?.matches('input, select')))) render(); });
}
// The website's waiting list, for the owner only. The server checks who is asking.
const WAITSEEN = 'workout-coach:waiting-seen', waitNew = () => (ui.wait || []).filter(x => !x.invited && x.at > +(localStorage.getItem(WAITSEEN) || 0)).length;
function waitLoad(force) {
  if (!owner() || !Cloud.usable() || ui.waitBusy || (!force && Date.now() - (ui.waitAt || 0) < 3e5)) return;
  ui.waitBusy = true; ui.waitAt = Date.now(); const was = JSON.stringify(ui.wait);
  Cloud.waiting().then(r => { waitGot(r); ui.waitSay = ''; }, e => { ui.waitSay = e.status === 403 ? 'Only the owner can see this list. Sign out and in again, then try once more.' : Cloud.explain(e); })
    .finally(() => { ui.waitBusy = false; if (!ui.setup && !ui.acct && ((ui.tab === 'wait' && !$('#inv')?.value) || (ui.tab === 'more' && JSON.stringify(ui.wait) !== was && !document.activeElement?.matches('input, select')))) render(); });
}
function waitGot(r) { ui.wait = r.people; ui.waitReady = r.ready; if (Remind.bellOn()) Remind.bell(bell => Cloud.waiting({ bell })).catch(() => {}); }
// From the alert on the phone: straight to the list, unless something else is in the middle of the screen
function openWait() { if (ui.setup || ui.acct || $('#dlg').open || ['party', 'game', 'scene'].some(id => !$(`#${id}`).hidden)) return; ACT.waitlist(); }
const bellCard = () => { if (!Remind.can) return ''; const on = Remind.bellOn(), no = Notification.permission === 'denied'; return `<div class="card"><h2>Phone alerts</h2><p class="dim">${no ? 'Notifications are blocked. Turn them on in your phone settings, under Apps > +EXP > Notifications.' : on ? 'This phone gets an alert when someone joins.' : 'Get an alert on this phone when someone joins.'}</p>${no ? '' : `<button class="btn" data-act="bell" ${ui.belling ? 'disabled' : ''}>${on ? 'Turn off' : 'Turn on'}</button>`}</div>`; };
const inviteOn = () => ui.waitReady?.add && ui.waitReady?.mail;
function viewWait() {
  if (!owner()) return viewMore();
  waitLoad(); const l = ui.wait, seen = ui.waitWas || 0, busy = ui.inviting, card = x => `<div class="card feed"><p class="said">${esc(x.email)}${!x.invited && x.at > seen ? ' <span class="tag">New</span>' : ''}</p><p class="dim small">${x.invited ? `Invited ${feedWhen({ at: x.invited })}` : `Joined the list ${feedWhen(x)}`}</p>${inviteOn() && !x.invited ? `<button class="btn main" data-act="letin" data-v="${esc(x.email)}" ${busy ? 'disabled' : ''}>${busy === x.email ? 'Sending...' : 'Let them in'}</button>` : ''}${inviteOn() && x.invited ? `<button class="link" data-act="letin" data-v="${esc(x.email)}" data-again="1" ${busy ? 'disabled' : ''}>${busy === x.email ? 'Sending...' : 'Send it again'}</button>` : ''}<button class="link" data-act="waitcopy" data-v="${esc(x.email)}">Copy</button><button class="link" data-act="waitdrop" data-v="${esc(x.email)}">Remove</button></div>`;
  const todo = l?.filter(x => !x.invited) || [], done = l?.filter(x => x.invited) || [];
  return `<div class="stack"><button class="link" data-act="tab" data-t="more">Back</button><h1>Waiting list</h1><p class="dim">People who left their email on plusexp.com.${!ui.waitReady ? '' : inviteOn() ? ' Letting someone in makes their account and emails them how to get started.' : ' To let someone in, add them in Firebase, then email them the link.'}</p>${ui.waitReady && !inviteOn() ? `<div class="card"><h2>Invites aren’t switched on yet</h2><p class="dim">Still missing in Cloudflare: ${[!ui.waitReady.mail && 'RESEND_KEY', !ui.waitReady.add && 'FIREBASE_KEY'].filter(Boolean).join(' and ')}.</p></div>` : ''}${ui.waitSay ? `<p class="bad" role="alert">${esc(ui.waitSay)}</p>` : ''}
    ${todo.map(card).join('')}${l && !todo.length ? '<p class="dim">Nobody is waiting.</p>' : ''}
    ${inviteOn() ? `<div class="card"><h2>Invite someone else</h2><label>Their email<input id="inv" type="email" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="254"></label><button class="btn" data-act="letin" ${busy ? 'disabled' : ''}>Send an invite</button></div>` : ''}
    ${bellCard()}
    <button class="btn" data-act="waitlook" ${ui.waitBusy ? 'disabled' : ''}>${ui.waitBusy ? 'Checking...' : 'Check again'}</button>${todo.length > 1 ? `<button class="btn" data-act="waitcopy">Copy all ${todo.length} emails</button>` : ''}
    ${done.length ? `<h2>Invited</h2>${done.map(card).join('')}` : ''}</div>`;
}
const feedKind = x => A.readReport(x.m) ? 'After the first week' : FEED[x.k] || 'Something else';
const feedCard = () => { feedLoad(); const n = feedNew(); return `<div class="card"><h2>Feedback</h2><p class="dim">Got an idea, or found something broken? Tell us.</p><button class="btn" data-act="tab" data-t="feed">Send feedback</button>${owner() ? `<button class="btn" data-act="inbox">Read feedback${n ? ` (${n} new)` : ''}</button>` : ''}</div>`; };
function viewFeed() {
  const f = ui.feed ||= { k: 'idea', m: '', reply: false, say: '' };
  return `<div class="stack"><button class="link" data-act="tab" data-t="more">Back</button><h1>Send feedback</h1>
    <div class="chips">${Object.entries(FEED).map(([k, l]) => `<button class="chip" data-act="feedkind" data-v="${k}" aria-pressed="${f.k === k}">${l}</button>`).join('')}</div>
    <label>Your message<textarea id="fm" rows="6" maxlength="1000" data-feed placeholder="${f.k === 'bug' ? 'What were you doing, and what happened?' : 'What would make +EXP better?'}">${esc(f.m)}</textarea></label>
    <label class="agree"><input type="checkbox" data-act="feedreply" ${f.reply ? 'checked' : ''}><span>Send my email address too, so I can get a reply</span></label>
    <p class="dim small">Only the person who runs +EXP can read this. Your name in the app and the app version are sent with it. Your log is not.</p>
    <p class="bad" role="alert">${esc(f.say)}</p><button class="btn main" data-act="feedsend" ${f.busy ? 'disabled' : ''}>${f.busy ? 'Sending...' : 'Send'}</button></div>`;
}
// Questions about the app after someone's first week. See checkin.js.
const askNow = () => Cloud.ready() && Cloud.usable() && !broken && !owner() && A.checkDue(state, today());
async function offerCheck() { // once each time the app opens, and never on top of anything else
  if (ui.checked || ui.tab !== 'today' || ui.setup || ui.acct || ui.update || locked() || !askNow() || document.visibilityState !== 'visible' || $('#dlg').open || ['party', 'game', 'scene'].some(id => !$(`#${id}`).hidden)) return;
  ui.checked = true; await ask('How’s +EXP going?', 'You’ve had a week or more with it now. Score a few things from 1 to 5? It takes about a minute.', 'Let’s go', 'Not now') ? ACT.check() : ACT.checklater();
}
function viewCheck() {
  const f = ui.check ||= { a: {}, say: '', reply: false, bad: '' };
  return `<div class="stack"><button class="link" data-act="tab" data-t="${f.test ? 'more' : 'today'}">Back</button><h1>How’s it going?</h1><p class="dim">1 is the worst and 5 is the best. Be honest, it helps. Skip any you’re not sure about.</p>
    ${A.questions().map(([k, q, lo, hi], i) => `<div class="card scored"><h2 id="q${i}">${q}</h2><div class="fives" role="group" aria-labelledby="q${i}">${[1, 2, 3, 4, 5].map(n => `<button class="chip" data-act="score" data-k="${k}" data-v="${n}" aria-pressed="${f.a[k] === n}" ${n === 1 ? `aria-label="1, ${lo}"` : n === 5 ? `aria-label="5, ${hi}"` : ''}>${n}</button>`).join('')}</div><p class="dim small ends"><span>${lo}</span><span>${hi}</span></p></div>`).join('')}
    <label>What’s the one thing you’d change or add?<textarea id="cm" rows="5" maxlength="${A.SAY}" data-check placeholder="Anything annoying, confusing or missing">${esc(f.say)}</textarea></label>
    <label class="agree"><input type="checkbox" data-act="checkreply" ${f.reply ? 'checked' : ''}><span>Send my email address too, so I can get a reply</span></label>
    <p class="dim small">Only the person who runs +EXP can read this. Your name in the app and the app version are sent with it. Your log is not.</p>
    <p class="bad" role="alert">${esc(f.bad)}</p><button class="btn main" data-act="checksend" ${f.busy ? 'disabled' : ''}>${f.busy ? 'Sending...' : 'Send'}</button></div>`;
}
const appVersion = async () => `Version ${(globalThis.caches ? (await caches.keys()).map(k => +/^workout-coach-(\d+)$/.exec(k)?.[1] || 0).sort((a, b) => b - a)[0] : 0) || 'unknown'}`;
const scoreCard = () => { const r = A.averages((ui.inbox || []).map(x => x.m)); return !r.people ? '' : `<div class="card"><h2>First week scores</h2><p class="dim">Average from ${r.people} ${r.people > 1 ? 'people' : 'person'}, out of 5.</p>${r.list.map(([k, n]) => `<div class="avg"><span>${k}</span><i><b style="width:${n * 20}%"></b></i><strong>${n.toFixed(1)}</strong></div>`).join('')}</div>`; };
const feedWhen = x => { const d = new Date(x.at); return `${C.longDate(C.iso(d))}, ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`; };
function viewInbox() {
  if (!owner()) return viewMore();
  const l = ui.inbox, seen = ui.feedWas || '';
  return `<div class="stack"><button class="link" data-act="tab" data-t="more">Back</button><h1>Feedback</h1>${ui.feedSay ? `<p class="bad" role="alert">${esc(ui.feedSay)}</p>` : ''}
    <button class="btn" data-act="feedlook" ${ui.feedBusy ? 'disabled' : ''}>${ui.feedBusy ? 'Checking...' : 'Check again'}</button>${l?.length ? '<button class="btn" data-act="feedcopy">Copy all as text</button>' : ''}
    ${scoreCard()}${!l ? '' : !l.length ? '<p class="dim">Nothing yet. Messages people send show up here.</p>' : l.map(x => `<div class="card feed"><h2>${feedKind(x)}${x.at > seen ? ' <span class="tag">New</span>' : ''}</h2><p class="said">${esc(x.m)}</p><p class="dim small">${esc(x.n || 'No name')}, ${feedWhen(x)}<br>${esc(x.v)}</p>${x.e ? `<a class="link" href="mailto:${encodeURIComponent(x.e)}?subject=${encodeURIComponent('Your +EXP feedback')}">Reply to ${esc(x.e)}</a>` : ''}<button class="link" data-act="feeddrop" data-id="${esc(x.id)}">Delete</button></div>`).join('')}</div>`;
}
const cycBox = () => { const c = cycle(); return !cycCan() ? '' : `<div class="card"><h2>Cycle workouts</h2><p class="dim">${!c ? 'Get sessions that fit around your cycle and how you feel.' : `On. ${c.online ? 'Saved on this phone and in your account.' : 'Saved on this phone only.'}`}</p><button class="btn" data-act="cycle">${c ? 'Change or turn off' : 'Set it up'}</button></div>`; };
function viewCycle() {
  const c = cycle(), d = ui.cy || {}, tick = c?.online || (owner() && Cloud.usable());
  return `<div class="stack setup"><button class="link" data-act="tab" data-t="more">Back</button><h1>Cycle workouts</h1><p class="dim">Each part of your cycle suggests a session. How you feel that day always comes first, and easier sessions earn full EXP. Studies find lifting works about as well at any time of the month, so there’s nothing to miss out on.</p>
    ${Q.cycleFields(d, 'cyq', 'data-cy')}
    ${tick ? `<label class="agree"><input type="checkbox" data-act="cyonline" ${d.online ? 'checked' : ''}><span>Also save my cycle details to my account, so they come with me to a new phone. The person who runs the app could open them there. Untick to take them offline again.</span></label>` : '<p class="dim small">Your answers stay on this phone.</p>'}
    <button class="btn main" data-act="cysave">Save</button>${c ? '<button class="btn" data-act="cydrop">Turn off and delete my cycle details</button>' : ''}<button class="link center" data-act="acct" data-m="privacy">What is saved and who can see it</button></div>`;
}
function viewMore() {
  return `<div class="stack"><h1>More</h1>${Cloud.ready() ? accountCard() : ''}
    <div class="card"><h2>Backup</h2><p class="dim">${Cloud.account() ? 'Your log is saved online, but a backup file is still a good idea.' : 'Your log is stored only on this phone, inside Chrome.'} ${state.lastBackup ? `Last backup: ${C.longDate(state.lastBackup)}.` : 'No backup saved yet.'}</p>
      <button class="btn main" data-act="backup">Save backup</button><button class="btn" data-act="import">Import backup or data file</button>${earlier().length ? '<button class="btn" data-act="earlier">Bring back an earlier log</button>' : ''}</div>
    <div class="card"><h2>Share with your coach</h2><p class="dim">The full plan, targets and log as a Markdown file.</p><button class="btn" data-act="md">Save Markdown file</button><button class="btn" data-act="copymd">Copy as text</button></div>
    ${C.noLifts() ? '' : `<div class="card"><h2>This week</h2><p class="dim">${C.isLight(state, today()) ? 'Set as a lighter week.' : `${C.trainedWeeksSinceLight(state, today())} full weeks trained since the last lighter week.`}</p><button class="btn" data-act="light">${C.isLight(state, today()) ? 'Go back to a normal week' : 'Make this a lighter week'}</button></div>`}
    ${owner() ? `<div class="card"><h2>Share +EXP</h2><p class="dim">They answer their own questions and get their own plan. None of your data is sent.</p>${INVITE ? `<p class="dim">+EXP is invite only. Add their email in Firebase before you send the link.</p><a class="btn" href="https://console.firebase.google.com/project/${Cloud.project.projectId}/authentication/users" target="_blank" rel="noopener">Add someone</a>` : ''}${waitLoad() || `<button class="btn" data-act="waitlist">Waiting list${waitNew() ? ` (${waitNew()} new)` : ''}</button>`}<button class="btn" data-act="share">Share the app</button></div>` : ''}
    ${cycBox()}${C.noLifts() ? '' : beepCard()}${remindCard()}${alertCard()}${Cloud.ready() ? feedCard() : ''}
    <div class="card"><h2>Change my plan</h2><p class="dim">Answer the questions again for a new plan, or switch to just activities and meals. You see it before anything changes.</p><button class="btn" data-act="redo">Start the questions</button>${C.noLifts() ? '' : '<button class="btn" data-act="week">Change my workout days</button><button class="btn" data-act="fresh">Swap in some new exercises</button><button class="btn" data-act="focusedit">Change my muscle focus</button>'}<button class="btn" data-act="ownedit">${state.me?.mode === 'own' ? 'Edit my workouts' : 'Build my own workouts'}</button></div>
    ${owner() ? `<div class="card"><h2>Test the animations</h2><p class="dim">Nothing is logged and your EXP doesn't change.</p><button class="btn" data-act="testlevel">Test level up</button><button class="btn" data-act="checktest">Test the first week questions</button><button class="btn" data-act="testdone">Test workout done</button><button class="btn" data-act="testfive">Test high five</button><button class="btn" data-act="testrun">Test gym run</button><button class="btn" data-act="testbest">Test new best</button>${[['santa', 'Santa hat'], ['witch', 'Halloween hat'], ['party', 'party hat']].map(([k, l]) => `<button class="btn" data-act="testhat" data-v="${k}">${ui.hat === k ? 'Take off the' : 'Test'} ${l}</button>`).join('')}<p>Bonus games</p>${gameTests()}<button class="btn" data-act="testunlock">${ui.unlock ? 'Lock outfits again' : 'Try every outfit'}</button></div>` : tester() ? `<div class="card"><h2>Test the bonus games</h2><p class="dim">Nothing is logged and your EXP doesn't change.</p>${gameTests()}</div>` : ''}
    ${C.noLifts() ? '' : `<div class="card"><details><summary>Training rules</summary><ul style="padding-left:20px">${RULES.map(r => `<li style="margin-bottom:8px">${r}</li>`).join('')}</ul></details></div>
    <div class="card"><details><summary>Weight jumps per exercise</summary><p class="dim small">Match these to the plates, dumbbells and pins at your gym.</p>${[...C.loggedExercises(state).values()].filter(e => e.unit !== 'reps').map(e => `<label class="steprow"><span>${esc(e.name)}</span><input inputmode="decimal" data-act="step" data-id="${e.id}" value="${e.step}"></label>`).join('')}</details></div>`}
    <div class="card"><h2>Reset app</h2><p class="dim">Deletes everything on this phone and starts again from the welcome screen.</p><button class="btn" data-act="reset">Reset app</button></div>
  </div>`;
}

/* ---------- an account is needed to use the app ---------- */
// Someone who was already using it finishes the session they are in first. Their log is never touched.
const needsAccount = () => Cloud.ready() && !Cloud.account();
const locked = () => needsAccount() && !ui.setup && !state.active && !broken;
const viewLocked = () => `<div class="stack"><h1>${Cloud.moved() ? 'Sign up once more' : 'Account needed'}</h1><p>${Cloud.moved() ? 'Accounts have moved to a new home.' : INVITE ? 'Sign in to use +EXP. New or returning, it starts the same way.' : 'You now need a free account to use +EXP.'} ${hasData() ? 'Your log is safe on this phone, and is saved to your account when you sign in.' : ''}</p>
  <button class="btn main" data-act="acct" data-m="up">${JOIN}</button>${orIn}<button class="link center" data-act="acct" data-m="privacy">What is saved and who can see it</button>
  ${ui.update ? '<button class="btn" data-act="update">Update now</button>' : ''}${hasData() ? '<button class="link center" data-act="backup">Save a backup first</button>' : ''}</div>`;

/* ---------- render ---------- */
const VIEWS = { today: viewToday, meals: viewMeals, progress: viewProgress, you: viewYou, lifts: viewLifts, more: viewMore, mate: viewMate, map: viewMap, feed: viewFeed, inbox: viewInbox, wait: viewWait, check: viewCheck, cycle: viewCycle, fresh: viewFresh, week: viewWeek };
// The character stays on the couch during setup, then jumps up and runs off to the gym.
let sceneLook = '', goT;
const sceneKey = () => JSON.stringify(state.look) + season.hat + hd16()?.kind;
function scene() {
  const s = $('#scene'), key = sceneKey(), going = s.classList.contains('go');
  document.body.classList.toggle('at-welcome', ui.setup?.step === 0 && !ui.acct);
  if (going) return;
  s.hidden = !ui.setup || !!ui.acct || !!ui.setup.only;
  if (ui.setup && key !== sceneLook) { s.innerHTML = Q.sceneArt(state.look); sceneLook = key; s.classList.toggle('room16', !!hd16()); }
}
// Add what was typed under "Other". Returns false, and says why, if it can't be used.
function addOther() {
  const { kind, text } = ui.other, q = ui.setup;
  if (kind === 'hurt') {
    const h = cleanText(text, 40), m = matchInjury(h);
    if (!h) return toast('Type your injury first.'), false;
    if (!m.areas.length && !m.doctor) return toast(Q.NOAREA), false;
    if (!q.hurt.includes(h)) { if (q.hurt.length > 7) return toast('Eight is the most you can add.'), false; q.hurt.push(h); }
  } else {
    const id = addOwn(text);
    if (!id) return toast('Type an activity first.'), false;
    const on = q || state;
    if (SPORTS[id].own && q && !q.own.includes(SPORTS[id].name)) q.own.push(SPORTS[id].name);
    if (!on.sports.includes(id)) on.sports = [...on.sports, id];
    if (!q) { if (state.me) state.me.sports = state.sports; save(); toast(`${SPORTS[id].name} added`); }
  }
  if (q) $('#toast').classList.remove('on');
  ui.other = { kind: null, text: '' }; render(); return true;
}
function endRun() { clearTimeout(goT); const s = $('#scene'), then = s.onend; s.onend = null; s.classList.remove('go'); delete s.dataset.act; scene(); then?.(); }
function runToGym(then) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return then?.();
  const s = $('#scene'); clearTimeout(goT);
  s.innerHTML = Q.sceneArt(state.look); sceneLook = sceneKey(); s.classList.toggle('room16', !!hd16());
  s.onend = then; s.dataset.act = 'endrun'; s.hidden = false; s.classList.add('go'); goT = setTimeout(endRun, 3000);
}

// What's new. news.json comes with each version, so the list for the version that is waiting is read from that version's own files.
const SEEN = 'workout-coach:news', MOST_NEWS = 3;
const newsList = () => { const l = (ui.news || []).flatMap(x => x.new), more = l.length - MOST_NEWS; return l.length ? `<ul class="new">${l.slice(0, MOST_NEWS).map(x => `<li>${esc(x)}</li>`).join('')}${more > 0 ? `<li>And ${more} more</li>` : ''}</ul>` : ''; };
const sawNews = () => { try { if (ui.news?.length) localStorage.setItem(SEEN, ui.news[0].v); } catch { /* it would only show again */ } };
const readNews = async waiting => {
  try {
    const own = await fetch('news.json').then(r => r.json()); let l = own, from = own[0].v;
    if (waiting) { const top = (await caches.keys()).filter(k => /^workout-coach-\d+$/.test(k)).sort((a, b) => b.split('-')[2] - a.split('-')[2])[0]; l = await (await caches.open(top)).match('news.json').then(r => r.json()); }
    else { const was = localStorage.getItem(SEEN); from = was ? +was : state.onboarded ? 99 : own[0].v; if (!was && !state.onboarded) localStorage.setItem(SEEN, own[0].v); } // nothing is new to someone who has just arrived
    ui.news = l.filter(x => x.v > from);
  } catch { ui.news = []; }
};
// A new version is waiting. The bar shows on every tab, but never over a workout, the questions or signing in.
function upBar() {
  const el = $('#up'), on = !!ui.update && !ui.later && !state.active && !ui.setup && !ui.acct && !locked();
  document.body.classList.toggle('has-up', on); if (el.hidden === !on) return;
  el.hidden = !on; el.innerHTML = on ? `<div class="grow"><b>Update ready</b>${newsList() ? `<p>What’s new:</p>${newsList()}<p>Your log is safe.</p>` : '<p>Refresh to get the latest version. Your log is safe.</p>'}</div><button class="link" data-act="uplater">Later</button><button class="btn main" data-act="update">Refresh</button>` : '';
}
/* ---------- moving to the new address ---------- */
// The old copy checks the log is saved, then opens the new address with ?moved. The new copy shows a list to work through until the move is finished.
const GONE = 'workout-coach:gone', MOVING = 'workout-coach:moving', iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// Coming from the old app, this opens in the old app's own window, which still counts as an installed app. VISIT marks that window.
const VISIT = 'workout-coach:visit', visiting = () => !!sessionStorage.getItem(VISIT);
const installed = () => !visiting() && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
const moving = () => { try { return JSON.parse(localStorage.getItem(MOVING)); } catch { return null; } };
const keepMoving = o => { try { o ? localStorage.setItem(MOVING, JSON.stringify(o)) : localStorage.removeItem(MOVING); } catch { /* the list just won't be kept */ } };
const HOLD = `Hold down its icon on your home screen, then choose ${iphone ? 'Remove App or Delete' : 'Uninstall or Remove'}.`;
const howInstall = () => !iphone && visiting() && matchMedia('(display-mode: standalone)').matches ? 'You’re still inside the old app. Press the three dots at the top right, then Open in Chrome. This list carries on there.' : iphone ? 'Press the Share button, then Add to Home Screen. If you can’t see Share, open this page in Safari first.' : 'Open the browser menu (three dots), then Add to home screen, then Install. If you can’t see that, choose Open in Chrome first.';
let installer = null; // Android browsers hand over their own install question
window.addEventListener('beforeinstallprompt', e => { if (!moving()) return; e.preventDefault(); installer = e; if (!ui.acct) render(); }); // never while someone is typing their password
window.addEventListener('appinstalled', () => { installer = null; const m = moving(); if (m) { keepMoving({ ...m, in: 1 }); if (!ui.acct) render(); } });
const movedCard = () => localStorage.getItem(GONE)
  ? `<div class="card stack"><h2>You’ve moved</h2><p>This is the old +EXP. Use the new one at <b>${esc(new URL(HOME).host)}</b> from now on.</p><p>This one won’t disappear by itself. Once the new one is on your home screen, delete this one: ${HOLD[0].toLowerCase()}${HOLD.slice(1)}</p><button class="btn main" data-act="movego">Open the new +EXP</button><button class="link" data-act="moveto">Go through the move again</button></div>`
  : `<div class="card stack"><h2>+EXP has moved</h2><p>Its new home is <b>${esc(new URL(HOME).host)}</b>. It takes about two minutes to switch, and your levels, log and prizes come with you.</p><ol class="how"><li>We check your log is saved.</li><li>You sign in at the new address with the same password.</li><li>You put the new app on your home screen, then delete this one.</li></ol><p class="dim">The new app shows you each step.</p><button class="btn main" data-act="moveto">Start the move</button></div>`;
// The list in the new copy
function moveSteps() {
  const m = moving(); if (!m || left) return '';
  const a = Cloud.account(), no = Notification.permission === 'denied';
  // [done, title, what to do, button]. Only the next one is opened up, so there is one thing to do at a time.
  const list = [
    [!!a && !a.out, 'Sign in', INVITE ? 'Use the same email as before. We’ll send you a code.' : 'Use the same email and password as before.', '<button class="btn main" data-act="acct" data-m="in">Sign in</button>'],
    [!!m.in || installed(), 'Put +EXP on your home screen', installer ? 'It then opens like any other app.' : howInstall(), installer ? '<button class="btn main" data-act="moveinstall">Install</button>' : '<button class="btn main" data-act="movein">I’ve done this</button>'],
    ...(m.bell && Remind.can ? [[Remind.on() || !!m.quiet, 'Turn your reminders back on', no ? 'Notifications are blocked. Turn them on in your phone settings, under Apps > +EXP > Notifications.' : `You had them at ${esc(m.bell)}.`, `${no ? '' : '<button class="btn main" data-act="movebell">Turn on reminders</button>'}<button class="link" data-act="movequiet">Skip this</button>`]] : []),
    [false, 'Delete the old app', `First open the new +EXP from your home screen and check your workouts are there. Then delete the old one, which says “You’ve moved” when you open it. ${HOLD}`, '<button class="btn main" data-act="movedone">I’ve deleted it</button>'],
  ], next = list.findIndex(x => !x[0]);
  return `<div class="card stack"><h2>Step ${next + 1} of ${list.length}</h2><ol class="mvs">${list.map(([done, title, text, more], i) => `<li class="mv" ${done ? 'data-done' : i === next ? 'aria-current="step"' : 'data-later'}>${tickBox(done)}<div><b>${title}</b>${i === next ? `<p>${text}</p>${more}` : ''}</div></li>`).join('')}</ol><button class="link" data-act="movehide">Hide this list</button></div>`;
}
function takeMove() {
  const q = new URLSearchParams(location.search); if (left) return;
  if (q.has('moved') || q.has('visit')) { try { sessionStorage.setItem(VISIT, '1'); } catch { /* the tick may be wrong */ } }
  if (q.has('visit')) history.replaceState(null, '', location.pathname);
  if (!q.has('moved')) return;
  const mail = new URLSearchParams(location.hash.slice(1)).get('email') || ''; // after the #, so it is never sent to a server
  history.replaceState(null, '', location.pathname); const bell = q.get('bell');
  keepMoving({ bell: /^([01]\d|2[0-3]):[0-5]\d$/.test(bell || '') ? bell : null });
  const a = Cloud.account(); if (Cloud.ready() && (!a || a.out)) ui.acct = { m: INVITE ? 'mail' : 'in', email: a?.email || (/^\S+@\S+\.\S+$/.test(mail) && mail.length < 255 ? mail : ''), say: '' };
}
let kept = false;
function render(top) {
  if (state.next && !broken && !state.active && !ui.setup && !ui.wk && K.startNext(state, today())) { useProgram(state.program); ui.fresh = null; if (ui.tab === 'fresh') ui.tab = 'today'; ui.lift = Object.values(PROGRAM)[0]?.ex[0].id; save(); setTimeout(() => toast('Your new week starts today'), 400); }
  if (state.onboarded && !ui.setup && !kept) { kept = true; if (C.keepWeek(state, today())) save(); } // a week won before this was kept track of
  if (state.onboarded && !ui.setup && C.keepQuest(state, today())) save(); // activity EXP counts towards games from here on
  upBar();
  pickArt();
  const day = C.hatFor(state, today()); season.hat = ui.hat || (day === 'birthday' ? 'party' : day); season.balloon = season.hat === 'party';
  const root = document.documentElement.style; root.setProperty('--skin', SKINS[state.look.skin]); root.setProperty('--hair', HAIRS[state.look.hair]);
  if (ui.setup && !ui.setup.redo && ui.setup.step && needsAccount()) ui.setup.step = 0; // answers are kept
  document.body.classList.toggle('setting-up', !!ui.setup && !ui.acct);
  scene();
  if (ui.acct) { $('#app').innerHTML = viewAccount(); $('#nav').innerHTML = ''; tick(); if (top) scrollTo(0, 0); return; }
  if (ui.setup) {
    try { sessionStorage.setItem(DRAFT, JSON.stringify(ui.setup.redo ? {} : { ...ui.setup, look: state.look })); } catch { /* only a convenience */ }
    $('#app').innerHTML = Q.setupView(ui.setup, { look: () => `<div class="me">${sprite('skip', 'upperA', state.look, 160)}</div>${lookEditor()}`, char: state.look, other: ui.other, bar, open: ui.open, redo: ui.setup.redo, online: Cloud.ready(), invite: INVITE, email: Cloud.account()?.email });
    $('#nav').innerHTML = ''; tick(); if (top) scrollTo(0, 0); return;
  }
  if (locked()) { $('#app').innerHTML = viewLocked(); $('#nav').innerHTML = ''; tick(); if (top) scrollTo(0, 0); return; }
  $('#app').innerHTML = (!state.active && ['today', 'more'].includes(ui.tab) ? left ? movedCard() : moveSteps() : '') + VIEWS[ui.tab]();
  $('#nav').innerHTML = [['today', state.active ? 'Session' : 'Today'], ['meals', 'Meals'], ['progress', 'Progress'], ['you', 'You'], ['more', 'More']].map(([k, l]) => `<button data-act="tab" data-t="${k}" ${k === ({ cycle: 'more', fresh: ui.fresh?.back, week: ui.wk?.back, lifts: 'you', map: 'you', mate: 'meals', feed: 'more', inbox: 'more', wait: 'more', check: ui.check?.test ? 'more' : 'today' }[ui.tab] || ui.tab) ? 'aria-current="page"' : ''}>${l}</button>`).join('');
  bindCharts(); tick(); wake(); if (ui.walk && ui.tab === 'map') walkOn();
  if (top) scrollTo(0, 0);
}

/* ---------- rest timer ---------- */
let audio, beeped = true;
function unlockAudio() { try { audio ||= new AudioContext(); audio.resume(); } catch { /* no sound, vibration still works */ } }
// How loud the end of a rest is, from 0 (off) to 10, kept on this phone.
const BEEP = 'workout-coach:beep', loudness = () => { const n = parseInt(localStorage.getItem(BEEP), 10); return n >= 0 && n <= 10 ? n : 7; }, loudSay = n => n ? `${n} out of 10` : 'Off. Your phone still buzzes if it can';
const beepCard = () => `<div class="card"><h2>Rest timer sound</h2><p class="dim">Slide to change how loud it is. You hear it as you move.</p><label class="vol"><span id="volsay">${loudSay(loudness())}</span><input type="range" min="0" max="10" step="1" value="${loudness()}" data-vol aria-label="Rest timer volume" aria-valuetext="${loudSay(loudness())}"></label><p class="dim small">Still too quiet at 10? Turn up your phone’s media volume.</p></div>`;
let beeps = [];
function beep(trying) {
  if (!trying) navigator.vibrate?.([250, 120, 250]);
  beeps.forEach(o => { try { o.stop(); } catch { /* already over */ } }); beeps = []; const vol = .95 * (loudness() / 10) ** 1.8; // so each step sounds like the same jump
  if (audio && vol) [0, .25].forEach(t => { const o = audio.createOscillator(), g = audio.createGain(); beeps.push(o); o.type = 'square'; o.frequency.value = t ? 1319 : 988; g.gain.value = vol; o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .15); });
}
function setLoud(el) {
  const n = +el.value; if (n === loudness() && audio?.state === 'running') return;
  unlockAudio(); try { localStorage.setItem(BEEP, n); } catch { /* it stays as it was */ }
  $('#volsay').textContent = loudSay(n); el.setAttribute('aria-valuetext', loudSay(n)); el.defaultValue = n; beep(true);
}
function jingle(notes, len, vol = .09) {
  if (audio) notes.forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * len, end = t + len * (i === notes.length - 1 ? 4 : .9); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0, end); o.connect(g).connect(audio.destination); o.start(t); o.stop(end); });
}
// Something is finished: a short bouncy tune in F with a second voice and a bass under it. A workout gets a longer ending than an activity.
// Level up keeps its own straight climb in C, so the two are never mixed up. Each note is [when, how long, pitch, kind].
const DONE = [[0, .08, 523], [.1, .08, 698], [.2, .1, 880], [.34, .08, 784], [.46, .5, 1047], [.46, .5, 880, 'under'], [0, .3, 175, 'bass'], [.46, .5, 131, 'bass']];
const DONE_BIG = [...DONE.map(n => n[0] === .46 ? [.46, .16, ...n.slice(2)] : n), [.68, .08, 880], [.8, .08, 932], [.92, .08, 1047], [1.06, 1, 1397], [1.06, 1, 1047, 'under'], [1.06, 1, 880, 'under'], [.68, .3, 117, 'bass'], [1.06, 1, 175, 'bass']];
// A new best: a run up in D and a held chord. It is louder than the rest and starts a moment late, as it has to be heard over a gym and headphones can miss the first beat.
const BEST = [[0, .09, 587], [.09, .09, 740], [.18, .09, 880], [.27, .2, 1175], [0, .3, 147, 'bass'], [.52, .13, 880], [.66, .13, 988], [.8, .13, 1109], [.52, .4, 110, 'bass'], [.95, 1.1, 1175], [.95, 1.1, 880, 'under'], [.95, 1.1, 740, 'under'], [.95, 1.1, 147, 'bass']];
const cheer = big => fanfare(big ? DONE_BIG : DONE);
function fanfare(notes, loud = 1, wait = .02) {
  if (audio) for (const [at, len, f, kind] of notes) {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + wait + at, vol = loud * ({ under: .04, bass: .16 }[kind] || .08);
    o.type = kind === 'bass' ? 'triangle' : 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + len * .4); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
  }
}
// Hand the end time to the service worker, which can still alert when the app is closed or the screen is off.
const ALERTS = 'workout-coach:alerts';
const canAlert = 'Notification' in window && 'serviceWorker' in navigator, alertsOn = () => canAlert && Notification.permission === 'granted' && localStorage.getItem(ALERTS) === '1';
let restTold = null;
function tellRest(end) {
  end = end && end > Date.now() && alertsOn() ? end : 0; if (end === restTold) return;
  const w = navigator.serviceWorker?.controller; if (!w) return;
  const a = state.active, i = a?.cur ?? -1, e = end && i >= 0 ? activeEx(i) : null;
  if (end || restTold) w.postMessage({ rest: { end, title: 'Rest over', body: e ? `Next: ${e.name}, set ${a.entries[i].sets.length + 1} of ${need(i)}` : 'Time for your next set' } });
  restTold = end;
}
// Asks once, the first quiet moment on Today, and one more time two weeks later. Never after someone has said yes or no to the phone's own question.
const NUDGED = 'workout-coach:notify';
async function askNotify() {
  const d = $('#dlg'), was = (() => { try { return JSON.parse(localStorage.getItem(NUDGED)) || { n: 0, at: 0 }; } catch { return { n: 0, at: 0 }; } })();
  if (moving() || !canAlert || Notification.permission !== 'default' || !state.onboarded || was.n > 1 || Date.now() - was.at < 12096e5) return;
  if (ui.setup || ui.acct || locked() || state.active || d.open || ui.update || ui.tab !== 'today' || document.visibilityState !== 'visible' || !$('#party').hidden || !$('#scene').hidden) return;
  localStorage.setItem(NUDGED, JSON.stringify({ n: was.n + 1, at: Date.now() }));
  const lifts = !C.noLifts(), days = Remind.can && !C.anyDay(state), list = [...(days ? [lifts ? 'A reminder on your training days' : 'A reminder on your activity days'] : []), ...(lifts ? ['An alert when your rest between sets is over'] : []), 'A message when an update is ready'];
  d.innerHTML = `<h2>Turn on notifications?</h2><p class="dim" style="margin-top:8px">+EXP can send you:</p><ul class="why">${list.map(x => `<li>${x}</li>`).join('')}</ul>${days ? '<label>Remind me at<input type="time" id="ntime" value="07:00"></label>' : ''}<p class="dim small">You can change this later under More.</p><div class="row"><button class="btn" value="">Not now</button><button class="btn main" value="ok" autofocus>Turn on</button></div>`;
  d.returnValue = ''; d.showModal();
  const yes = await new Promise(res => { d.querySelectorAll('button').forEach(b => { b.onclick = () => d.close(b.value); }); d.addEventListener('close', () => res(d.returnValue === 'ok'), { once: true }); });
  if (!yes) return;
  const at = $('#ntime')?.value || '07:00';
  if (await Notification.requestPermission() !== 'granted') return toast('Notifications were not allowed');
  if (lifts) localStorage.setItem(ALERTS, '1');
  try { if (days) await Remind.start(state, at); toast('Notifications on'); } catch { toast('Notifications are on, but reminders aren’t yet. For those, try again under More when you have a signal.'); }
  render();
}
const alertCard = () => !canAlert || C.noLifts() ? '' : `<div class="card"><h2>Rest alerts</h2><p class="dim">${alertsOn() ? 'On. You get a notification when your rest is over, even if you have left the app.' : Notification.permission === 'denied' ? 'Notifications are blocked for this app. Turn them on in your phone settings, under Apps > +EXP > Notifications.' : 'Get a notification when your rest is over, even if you have left the app or locked the phone.'}</p>${Notification.permission === 'denied' ? '' : `<button class="btn" data-act="alerts">${alertsOn() ? 'Turn off' : 'Turn on rest alerts'}</button>`}<p class="dim small">Your phone can still stop them to save battery. If they come late, set the app's battery use to Unrestricted.</p></div>`;
// Reminders: the sender is told about changes a few seconds after the last one, or straight away when the app is left.
let remindT = 0;
const remindNow = () => { clearTimeout(remindT); remindT = 0; if (Remind.on() && state.onboarded) Remind.sync(state).catch(() => {}); }; // offline: tries again next time the app is opened
const remindSoon = () => { if (!Remind.on()) return; clearTimeout(remindT); remindT = setTimeout(remindNow, 4000); };
const quiet = () => Promise.race([Remind.bellStop().catch(() => {}).then(Remind.stop).catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
const remindState = () => {
  const say = at => new Date(at).toLocaleString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }), next = C.remindersFor(state, new Date(), Remind.time())[0], l = Remind.last();
  return `<p><b>Next:</b> ${next ? `${say(next.at * 1000)}, ${esc(next.title.replace(/ today$/, ''))}` : 'none planned'}</p>${l ? `<p class="dim small">${l.how === 'came' ? `The last one arrived. It was sent ${say(l.at)}.` : l.how === 'failed' ? `The last one could not be sent, ${say(l.at)}. Send a test to check it now.` : `The last one was sent ${say(l.at)}, but it didn’t reach this phone. ${/Android/.test(navigator.userAgent) ? 'Your phone may be stopping it to save battery. In your phone settings, open Apps > +EXP > App battery usage, tap Allow background usage and pick Unrestricted. Do the same for Chrome.' : 'Check that notifications are allowed for +EXP in your phone settings.'}`}</p>` : ''}`;
};
const remindCard = () => { if (!Remind.can) return ''; const on = Remind.on(), no = Notification.permission === 'denied'; return `<div class="card stack"><h2>Workout reminders</h2><p class="dim">${no ? 'Notifications are blocked for this app. Turn them on in your phone settings, under Apps > +EXP > Notifications.' : C.anyDay(state) ? 'Reminders follow your usual days. Pick some under My activities on the You page to get them.' : 'Get a notification on training days. Not on rest days, or once you’ve logged that day.'}</p>${on && !no ? remindState() : ''}${no ? '' : `<label>Remind me at<input type="time" id="rtime" data-act="remindtime" value="${Remind.time() || '07:00'}"></label><button class="btn" data-act="remind">${on ? 'Turn off' : 'Turn on reminders'}</button>${on ? '<button class="btn" data-act="remindtest">Send a test</button>' : ''}`}</div>`; };
function tick() {
  const el = $('#timer'), end = state.active?.restEnd; tellRest(end);
  if (!end) { el.hidden = true; return; }
  const left = Math.ceil((end - Date.now()) / 1000);
  if (left < -300) { state.active.restEnd = null; save(); el.hidden = true; return; }
  if (left <= 0 && !beeped) { beeped = true; beep(); }
  if (el.hidden || !el.firstChild) el.innerHTML = '<div class="in"><strong></strong><button data-act="rest" data-n="-15">-15</button><button data-act="rest" data-n="15">+15</button><button data-act="rest" data-n="0">Done</button></div>';
  el.hidden = false; el.classList.toggle('over', left <= 0);
  el.querySelector('strong').textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Go';
}
setInterval(tick, 250);
let lock;
async function wake() {
  try {
    if (state.active && document.visibilityState === 'visible') { if (!lock || lock.released) { lock = 'pending'; lock = await navigator.wakeLock.request('screen'); } }
    else if (lock?.release) { await lock.release(); lock = null; }
  } catch { lock = null; }
}

/* ---------- files ---------- */
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$('#file').addEventListener('change', async ev => {
  const f = ev.target.files[0]; ev.target.value = ''; if (!f) return;
  try {
    const raw = await f.text(), next = C.validate(JSON.parse(raw));
    if ((state.sessions.length || state.active) && !await ask('Replace what is on this phone?', `The file has ${next.sessions.length} sessions. The ${state.sessions.length} on this phone will be overwritten.`, 'Replace')) return;
    if (!state.sessions.length && !state.active) { // fresh phone: keep lifts typed in before the file was loaded
      for (const [id, k] of Object.entries(state.known)) if (!next.targets[id] && !next.known[id] && !C.historyFor(next, id).length) next.known[id] = k;
      for (const [k, v] of Object.entries(state.act)) next.act[k] = { ...v, ...next.act[k] };
      for (const [k, v] of Object.entries(state.actNotes)) next.actNotes[k] = { ...v, ...next.actNotes[k] };
      next.classes = { ...state.classes, ...next.classes };
      if (!JSON.parse(raw).look) next.look = state.look;
    }
    const file = Y.clean(next.cycle); next.cycle = state.cycle; setAside(state, next); state = next; if (file) cycSet(file, false); useProgram(state.program); seedBadges(); ui.setup = null; sessionStorage.removeItem(DRAFT); broken = null; ui.day = today(); ui.tab = 'today'; ui.edit = ui.doneMsg = ui.drop = null; save(); render(true); toast('Data imported');
  } catch (e) { toast(e instanceof SyntaxError ? 'That file is not valid JSON.' : e.message); }
});

/* ---------- marking exercises complete ---------- */
function completed(i) { // message and move on to the next exercise
  const a = state.active, en = a.entries[i], e = activeEx(i), nx = nextIncomplete(i); a.cur = nx;
  const seed = state.targets[e.id], keep = !en.sets.length || a.light || a.easy || (seed && seed.after >= a.date), nt = keep ? null : C.nextTarget(e, en.sets);
  ui.doneMsg = [nt?.up ? `${e.unit === 'reps' ? 'Reps' : 'Weight'} up! ${e.name}` : `${e.name} clear`, (keep ? 'Your target stays the same.' : `Next time: ${C.setsText(e, nt.sets)}. ${nt.why}`) + (nx >= 0 ? ` Now: ${activeEx(nx).name}.` : '')];
}
// Fill the sets not yet logged with the target (or the last set, or what is in the boxes). With nothing to go on, just tick it.
function fillSets(i) {
  const a = state.active, en = a.entries[i], e = activeEx(i), t = C.targetFor(state, e)?.sets;
  en.mark = en.sets.length;
  let box = null;
  if (!t && !en.sets.length && a.cur === i && $('#w') && ui.tab === 'today') { const w = readNum('#w'), r = readNum('#r'); if ($('#w').value.trim() && (w > 0 || e.unit === 'body') && w <= 2000 && Number.isInteger(r) && r > 0 && r <= 200) box = { w, r }; }
  if (e.unit === 'body' && !t && box?.w === 0) box = null; // untouched default
  while (en.sets.length < need(i)) { const s = t?.[en.sets.length] || en.sets[en.sets.length - 1] || box; if (!s) { en.done = true; break; } en.sets.push({ w: s.w, r: s.r }); }
}
function unfill(en) { if (en.mark !== undefined) en.sets.length = Math.min(en.sets.length, en.mark); else en.sets = []; delete en.mark; delete en.done; }

/* ---------- actions ---------- */
const readNum = sel => { const v = $(sel).value.trim().replace(',', '.').replace('\u2212', '-'); return v === '' ? NaN : Number(v); };
// The current workouts in the shape the builder edits, with any lasting swaps already made.
const myBuild = () => { const l = Object.keys(PROGRAM).map(k => ({ name: PROGRAM[k].name, days: WEEK.flatMap((w, i) => w === k ? [i] : []), ex: C.usual(state, k).map(e => ({ id: e.id, sets: e.sets, lo: e.lo, hi: e.hi })).filter(e => LIB[e.id]) })).filter(w => w.ex.length).slice(0, OWN_MAX); return l.length ? l : undefined; };
// A new plan starts straight away, unless that would cut this week short. Then it waits for Monday, or starts today without a boss.
const whenStart = async n => { const by = K.shortBy(state, n, today()); return !by ? 'now' : choice('Start on Monday?', `This takes ${by === 1 ? 'a day' : `${by} days`} off this week. Start on Monday to keep your shot at the boss, or start today and the boss sits this week out.`, [['monday', 'Start on Monday'], ['today', 'Start today, no boss']]); };
const usePlan = (n, how) => { if (how === 'monday') K.waitPlan(state, n, today()); else (how === 'today' ? K.startToday : K.startPlan)(state, n, today()); useProgram(state.program); };
function showPlan(how, done) { ui.tab = 'today'; ui.day = today(); ui.lift = Object.values(PROGRAM)[0]?.ex[0].id; save(); render(true); toast(how === 'monday' ? 'Saved. Your new week starts on Monday' : done); }
const restFrom = i => { const a = state.active; a.restEnd = a.cur < 0 || a.prior ? null : Date.now() + ((i < 2 ? REST_LONG : REST_SHORT) + (Y.HOWS[cycNow() || (a.easy ? 'easy' : 'normal')].rest)) * 1000; beeped = false; };
const ACT = {
  tab: d => { ui.tab = d.t; if (d.t === 'meals' || d.t === 'mate') pair(); if (d.t === 'today' || d.t === 'meals') ui.day = today(); ui.edit = null; render(true); },
  day: d => { ui.day = d.d; render(); },
  open: d => { if (state.active) return toast('Finish the current session first.'); ui.tab = 'today'; ui.day = d.d; render(true); },
  light: () => { const k = C.monday(today()); state.lightWeeks[k] ? delete state.lightWeeks[k] : state.lightWeeks[k] = true; save(); render(); toast(state.lightWeeks[k] ? 'This week is now a lighter week' : 'Back to a normal week'); },
  fresh: () => { if (state.active) return toast('Finish the current session first.'); ui.fresh = { back: ui.tab === 'more' ? 'more' : 'today', list: freshSwaps(state).map(s => ({ ...s, on: true })) }; ui.tab = 'fresh'; render(true); },
  week: d => { if (state.active) return toast('Finish the current session first.'); ui.wk = { ...K.draftWeek(state), back: ui.tab === 'more' ? 'more' : 'today', at: d.day === undefined ? null : +d.day }; ui.tab = 'week'; render(true); },
  wkday: d => { ui.wk.at = +d.i; render(true); },
  wkback: () => { ui.wk.at = null; render(true); },
  wknew: d => { const q = ui.wk; if (!K.setNew(q, q.at, d.v, state.me)) return toast('Save this week first, then add another.'); q.at = null; render(true); },
  wkuse: d => { const q = ui.wk; K.setWorkout(q, q.at, d.v); q.at = null; render(true); },
  wkact: d => { const q = ui.wk; K.setActivity(q, q.at, d.v); q.at = null; render(true); },
  wkrest: () => { const q = ui.wk; K.setRest(q, q.at); q.at = null; render(true); },
  wkoff: d => { K.toggleOff(ui.wk, ui.wk.at, d.v); render(); },
  wksave: async () => { const q = ui.wk; if (state.active || !K.changed(q) || K.weekProblem(q)) return; const n = K.planOf(q), how = await whenStart(n); if (!how || ui.wk !== q) return; usePlan(n, how); ui.wk = null; showPlan(how, 'Your new week is ready'); },
  nextno: () => { state.next = null; save(); render(); toast('Cancelled. Your week stays as it is'); },
  freshpick: d => { const s = ui.fresh.list[+d.i]; s.on = !s.on; render(); },
  freshgo: () => { const l = ui.fresh?.list.filter(s => s.on) || []; if (!l.length || state.active) return; useFresh(state, l, today()); ui.fresh = null; ui.tab = 'today'; ui.day = today(); save(); render(true); toast('Your fresh plan is ready'); },
  freshno: () => { if (!freshDue(state, today())) return ACT.tab({ t: 'more' }); useFresh(state, [], today()); ui.fresh = null; ui.tab = 'today'; ui.day = today(); save(); render(true); toast(`No problem. We’ll ask again after another ${FRESH} weeks of training`); },
  cycle: () => { const c = cycle(); ui.cy = { cyKind: c?.kind || null, cyStart: c?.start || '', cyLen: String(c?.len || Y.USUAL), online: !!c?.online }; ui.tab = 'cycle'; render(true); },
  cyq: d => { ui.cy[d.k] = d.v; render(); },
  cysave: () => { const o = Q.cycleOf(ui.cy), bad = Y.problem(o, today()); if (bad) return toast(bad); cycSet({ ...o, len: +o.len }, !!ui.cy.online); ui.tab = 'more'; render(true); toast(cyc.online ? 'Saved on this phone and to your account' : 'Saved on this phone'); },
  cydrop: async () => { if (!await ask('Delete your cycle details?', `They are removed from this phone${cycle()?.online ? ', your account and any other phone you use' : ''}. Your workouts go back to normal and your log stays.`, 'Delete')) return; cycDrop(); ui.tab = 'more'; render(true); toast('Cycle details deleted'); },
  codeagain: () => { const q = ui.acct; if (q?.m === 'digits' && !q.busy) sendMeCode(q, q.email, q.why, q.ticket); },
  missdo: () => { const x = missedNow(), t = today(); if (!x) return render(); const b = C.moveTo(state, x, t, t); if (b === false) return render(); save(); render(true); toast(b ? `${sName(x.w)} is on today. ${sName(C.planFor(state, b))} is now on ${weekday(b)}` : `${sName(x.w)} is on today`); },
  missmove: async () => { const x = missedNow(), t = today(); if (!x) return render(); const to = await choice(`Move ${sName(x.w)}`, 'These days are free this week.', C.freeDays(state, t).filter(d => d > t).map(d => [d, weekday(d)])); if (!to || C.moveTo(state, x, to, t) === false) return; save(); render(); toast(`${sName(x.w)} is now on ${weekday(to)}`); },
  // Knowing ahead: the workout moves before its day comes, so it never counts as missed.
  cant: async d => {
    const t = today(), x = { w: d.w, date: d.d }, days = C.freeDays(state, t).filter(f => C.monday(d.d) === C.monday(t)), free = days.length || C.monday(d.d) === C.monday(t) ? days : C.freeDays(state, C.monday(d.d));
    const to = await choice(`Move ${sName(x.w)}`, free.length ? 'These days are free that week. Do it on any of them and it still counts for the boss.' : 'There’s no other free day that week.', [...free.map(f => [f, f === t ? 'Today' : weekday(f)]), ['no', 'I can’t fit it in']]); if (!to) return;
    if (to === 'no') { const base = C.slots(state, x.date).filter(s => s.w === x.w && !s.by).map(s => s.date); C.setDay(state, x.date, 'rest'); for (const k of new Set([x.date, ...base])) askedNow(`${k} ${x.w}`); save(); render(); return toast(`That’s okay. The rest of the week still earns EXP${C.monday(x.date) >= C.WHOLE_WEEKS ? ', but the boss needs every workout' : ''}`); }
    if (C.moveTo(state, x, to, t) === false) return; save(); render(); toast(`${sName(x.w)} is now on ${to === t ? 'today' : weekday(to)}`);
  },
  missno: () => { const x = missedNow(), left = C.expLeft(state, today()); if (x) askedNow(`${x.date} ${x.w}`); render(); toast(left ? `That’s okay. There’s still ${left} EXP to get this week` : 'That’s okay. A fresh week starts Monday'); },
  daysok: () => { askedNow(`days ${today()}`); render(); },
  fewer: () => { askedNow(`days ${today()}`); ACT.redo(); },
  cyfeel: d => { const t = today(), was = cyc.day?.date === t ? cyc.day.feel : null; cyc.day = { date: t, feel: was === d.v ? null : d.v, plain: false }; cycKeep(); render(); },
  cyplain: () => { const t = today(), was = cyc.day?.date === t ? cyc.day : { date: t, feel: null }; cyc.day = { ...was, plain: !was.plain }; cycKeep(); render(); },
  cystart: async () => { const t = today(), n = await choice('When did it start?', 'The day you first noticed it.', [['0', 'Today'], ['1', 'Yesterday'], ['2', 'Two days ago'], ['x', 'Another day']]); if (n === null || !cycle()) return; if (n === 'x') return ACT.cycle(); cycSet({ ...cyc, start: C.addDays(t, -n) }); render(); toast('Got it'); },
  start: d => {
    if (doneOn(d.d)) return toast('That day already has a session. Edit it instead.');
    unlockAudio();
    const how = cycToday(d.d)?.how; if (how) { cyc.now = { id: String(Date.now()), how }; cycKeep(); }
    state.active = { id: how ? cyc.now.id : String(Date.now()), date: d.d, workout: d.w, ...(PROGRAM[d.w].name !== NAMES[d.w] && { name: PROGRAM[d.w].name }), ...(state.program && { plan: state.program.ex[d.w] }), light: C.isLight(state, d.d), ...(how === 'easy' && { easy: true }), note: '', cur: 0, restEnd: null, entries: cycList(d.w, how).map(e => ({ id: e.id, ...(e.id !== e.baseId && { sub: e.baseId }), sets: [] })) };
    ui.edit = ui.doneMsg = ui.drop = null; save(); navigator.storage?.persist?.(); render(true);
  },
  bump: d => {
    const el = $('#' + d.f), v = readNum('#' + d.f), e = activeEx(state.active.cur);
    let n = Math.round(((isNaN(v) ? (d.f === 'w' && e.bar && +d.n > 0 ? e.bar - +d.n : 0) : v) + +d.n) * 100) / 100;
    if (d.f === 'r' || e.unit !== 'body') n = Math.max(0, n);
    el.value = n; showPlates();
  },
  log: () => {
    unlockAudio();
    const was = weekFull(), a = state.active, i = a.cur, e = activeEx(i), en = a.entries[i], w = readNum('#w'), r = readNum('#r');
    if (isNaN(w) || w > 2000 || w < -500 || (e.unit !== 'body' && w < 0)) return toast('Enter the weight you used.');
    if (!Number.isInteger(r) || r < 0 || r > 200) return toast('Enter the reps as a whole number.');
    if (ui.edit != null) { en.sets[ui.edit] = { ...en.sets[ui.edit], w, r }; ui.edit = null; save(); return render(); }
    const had = newBests(i, i + 1).length; en.sets.push({ w, r }); ui.doneMsg = null;
    const won = had ? [] : newBests(i, i + 1);
    const moved = en.sets.length >= need(i);
    if (moved) completed(i);
    if (moved && e.unit !== 'reps' && ui.doneMsg) ui.doneMsg[2] = i;
    restFrom(i);
    save(); render(moved); if (moved) xpPop(earned(i)); if (!was && weekFull() && !bossHeld()) weekWon(); else if (won.length) bestParty(...won[0]); checkBadges();
  },
  edit: d => { ui.edit = +d.j; render(); },
  drop: d => { const a = state.active, i = +d.i, n = a.entries[i].sets.length; ui.edit = ui.doneMsg = null; ui.drop = { i, j: d.j === undefined ? n - 1 : +d.j }; a.cur = i; a.restEnd = null; save(); render(true); },
  droplog: () => {
    const a = state.active, i = a.cur, e = activeEx(i), s = a.entries[i].sets[dropFor(i)], w = readNum('#w'), r = readNum('#r'), last = s?.drops?.[s.drops.length - 1] || s; if (!s) return;
    if (isNaN(w) || w < -500 || (e.unit !== 'body' && w < 0)) return toast('Enter the weight you used.');
    if (!Number.isInteger(r) || r < 1 || r > 200) return toast('Enter the reps as a whole number.');
    if (w >= last.w) return toast('A drop set is lighter than the set before it.');
    s.drops = [...(s.drops || []), { w, r }]; save(); render();
  },
  dropcut: d => { const a = state.active, s = a.entries[a.cur].sets[dropFor(a.cur)]; s.drops = s.drops.filter((_, k) => k !== +d.k); if (!s.drops.length) delete s.drops; save(); render(); },
  dropend: () => { // on to the next set or exercise, with the rest starting now
    const a = state.active, i = a.cur, got = a.entries[i].sets[dropFor(i)]?.drops; ui.drop = null;
    if (isDone(i)) a.cur = nextIncomplete(i);
    if (got) restFrom(i); save(); render(true);
  },
  unedit: () => { ui.edit = null; render(); },
  delset: () => { const en = state.active.entries[state.active.cur]; en.sets.splice(ui.edit, 1); delete en.mark; delete en.done; ui.edit = null; ui.doneMsg = null; save(); render(); },
  warmtick: d => {
    const a = state.active, did = Array.isArray(a.warm) ? a.warm : []; a.warm = did.includes(d.id) ? did.filter(x => x !== d.id) : [...did, d.id];
    if (warmList(a.workout).every(m => a.warm.includes(m.id))) { a.warm = true; ui.doneMsg = ['Warmed up', 'Your first lift is ready.']; }
    save(); render(a.warm === true);
  },
  cooltick: d => { const a = state.active, did = a.cool || []; a.cool = did.includes(d.id) ? did.filter(x => x !== d.id) : [...did, d.id]; save(); render(); },
  warmdone: () => { state.active.warm = true; save(); render(true); },
  go: d => { state.active.warm = true; state.active.cur = +d.i; ui.edit = ui.doneMsg = ui.drop = null; save(); render(true); },
  rest: d => { const a = state.active; if (!a) return; a.restEnd = +d.n ? Math.max(a.restEnd, +d.n > 0 ? Date.now() : 0) + d.n * 1000 : null; if (+d.n > 0) beeped = false; save(); tick(); },
  mark: async d => {
    unlockAudio();
    if (!state.active) { ACT.start(d); if (!state.active) return; }
    const a = state.active, i = +d.i, en = a.entries[i], was = weekFull();
    ui.edit = null;
    if (isDone(i)) {
      if (en.mark === undefined && en.sets.length && !await ask('Not complete?', `This removes the ${en.sets.length} sets you logged for ${activeEx(i).name}.`, 'Remove sets')) return;
      unfill(en); a.cur = i; ui.doneMsg = null; save(); render(); return toast('Unticked');
    }
    const had = newBests(i, i + 1).length;
    fillSets(i); const won = had ? [] : newBests(i, i + 1); completed(i); a.restEnd = null; save(); render(); xpPop(earned(i));
    if (!was && weekFull() && !bossHeld()) weekWon(); else if (won.length) bestParty(...won[0]); checkBadges();
  },
  markall: async d => {
    unlockAudio();
    if (!state.active) { ACT.start(d); if (!state.active) return; }
    const a = state.active, was = weekFull(), n = a.entries.reduce((k, x, i) => k + (isDone(i) ? 0 : need(i)), 0);
    const had = new Set(newBests().map(x => x[0].id));
    a.entries.forEach((x, i) => { if (!isDone(i)) fillSets(i); });
    const won = newBests().filter(x => !had.has(x[0].id));
    await ACT.finish(() => { if (!was && weekFull()) weekWon(); else if (won.length) bestParty(...won[0], won.length - 1); });
  },
  unmarkall: d => {
    ACT.reopen(d); const a = state.active; if (!a) return;
    a.entries.forEach(x => { if (x.mark !== undefined) unfill(x); });
    delete a.prior; a.cur = Math.max(0, nextIncomplete(0));
    if (!a.entries.some(x => x.sets.length || x.done || x.note) && !a.note) { state.active = null; ui.day = a.date; }
    save(); render(true); toast('Workout unticked');
  },
  testlevel: () => { unlockAudio(); levelUp(true); },
  mini: () => { unlockAudio(); test = null; const m = C.nextMini(state, today()); if (m) playMini(m); },
  play: () => { unlockAudio(); test = null; if (bossHeld()) { ui.tab = 'today'; render(true); return toast('Cool down and finish your session first'); } if (C.bossesWaiting(state)) playStage(C.nextStage(state, today())); },
  later: () => { ui.levelNext = false; levelUp(); },
  openchest: () => { unlockAudio(); hitChest(); },
  wearloot: d => { useItem(d.v); save(); render(); ACT.chestdone(); },
  use: d => { const id = d.v.slice(5), room = d.v.startsWith('room:') && id, l = state.look; if (d.v === 'hat:none') delete l.top; else if (d.v === 'pet:buddy') delete l.pet; else useItem(d.v.startsWith('room:') ? d.v : d.v, !(room && l.den?.[DECOR[room][3]] === room)); save(); render(); },
  goal: d => { C.setGoal(state, +d.v, C.goalStart(state, today())); if (state.me?.mode === 'moves') state.me.times = +d.v; save(); render(); },
  goalgo: () => { ui.tab = 'you'; render(true); $('#goal')?.scrollIntoView({ block: 'start' }); },
  takequest: d => { if (!S.take(state, d.id, today())) return; (ui.open ||= {}).side = true; save(); render(); toast('Quest accepted!'); },
  collect: d => { unlockAudio(); const n = S.collect(state, d.w, d.id, today()); if (!n) return; save(); render(); jingle([988, 1319], .09); fireworks(); toast(`+${n} coins. You have ${C.coins(state)}.`); },
  buy: async d => { const x = LOOT[d.v]; if (!x || !await ask(`Buy ${x[0]}?`, `It costs ${PRICE[x[1]]} of your ${C.coins(state)} coins.`, 'Buy it') || !C.buy(state, d.v)) return; useItem(d.v); save(); render(); jingle([784, 1047, 1319], .09); toast(`${x[0]} is yours`); },
  map: () => { ui.tab = 'map'; render(true); },
  playteam: () => { unlockAudio(); test = null; const t = C.teamBoss(state, today()); if (t?.waiting) playTeam(t); },
  testteam: () => { unlockAudio(); test = true; ui.levelNext = false; playTeam({ n: 0, boss: TEAM[Math.floor(Math.random() * TEAM.length)] }); },
  chestdone: () => { const up = ui.levelNext && !test; test = null; ui.levelNext = false; fxRun++; $('#fx').hidden = true; closeParty(); if (up) levelUp(); else if (ui.walk) ACT.map(); else render(); },
  testgame: d => { unlockAudio(); test = true; ui.levelNext = false; playStage({ ...stageFor(+d.v, d.b === 'dash' ? DASH : null), only: d.b === 'boss' ? 'boss' : 'warm', week: C.monday(today()) }); },
  endrun: endRun,
  reset: () => {
    const d = $('#dlg'), last = state.lastBackup;
    d.innerHTML = `<h2>Delete everything?</h2><p class="dim" style="margin-top:8px">Your log, level, plan, meals and character will be deleted from this phone. ${Cloud.account() ? 'You will be signed out, and the copy in your account stays.' : "This can't be undone."}</p><p style="margin-top:8px">${last ? `Last backup: ${C.longDate(last)}. Anything logged since then will be lost.` : 'You have no backup.'}</p>
      <div class="stack" style="margin-top:20px"><button class="btn main" value="backup">Save a backup first</button><button class="btn" value="reset">Delete and start again</button><button class="btn" value="">Cancel</button></div>`;
    d.returnValue = ''; d.showModal(); d.querySelectorAll('button').forEach(b => { b.onclick = () => d.close(b.value); });
    d.addEventListener('close', async () => {
      if (d.returnValue === 'backup') return ACT.backup();
      if (d.returnValue !== 'reset') return;
      await quiet();
      Cloud.forget(); localStorage.removeItem(KEY); localStorage.removeItem(OLD); localStorage.removeItem(INBOX); localStorage.removeItem(PAIR); localStorage.removeItem(CYCLE); sessionStorage.removeItem(DRAFT);
      location.reload();
    }, { once: true });
  },
  change: async () => {
    const a = state.active, i = a.cur, en = a.entries[i], base = sessionEx(a)[i], list = choices(i), d = $('#dlg'), n = en.sets.length;
    if (!list.length) return toast('No similar exercise fits your equipment and injuries.');
    d.innerHTML = `<h2>Change ${esc(activeEx(i).name.toLowerCase())}</h2><p class="dim" style="margin-top:8px">${n ? `The ${n > 1 ? `${n} sets` : 'set'} you logged for it will be removed.` : 'Similar exercises for the same muscles.'}</p>
      <ul class="list picks">${list.map(e => `<li><button class="item" value="${e.id}">${sprite(e.id, a.workout, state.look, 56)}<span class="grow"><b>${esc(e.name)}</b><span class="dim small">${e.id === base.id ? 'Back to your plan' : targetLine(e)}</span></span></button></li>`).join('')}</ul><div class="row"><button class="btn" value="">Cancel</button></div>`;
    d.returnValue = ''; d.showModal(); d.scrollTop = 0; d.querySelectorAll('button').forEach(b => { b.onclick = () => d.close(b.value); });
    d.addEventListener('close', () => {
      const id = d.returnValue; if (!list.some(e => e.id === id)) return;
      en.id = id; en.sets = []; delete en.done; delete en.mark; if (id === base.id) delete en.sub; else en.sub = base.id;
      ui.edit = ui.doneMsg = ui.drop = null; save(); render(); toast(`Changed to ${activeEx(i).name.toLowerCase()}`);
    }, { once: true });
  },
  always: d => {
    const a = state.active, base = sessionEx(a)[a.cur];
    if (d.v) state.always[base.id] = d.v; else delete state.always[base.id];
    save(); render(); toast(d.v ? `${LIB[d.v].name} from now on` : `Back to ${base.name.toLowerCase()} from next time`);
  },
  acct: d => {
    const was = ui.acct, m = (INVITE && { up: 'mail', in: 'mail', pass: 'in' }[d.m]) || d.m;
    if (m !== 'privacy' && m !== 'agree') { codeKeep(null); if (agreeing) agreeing(false); }
    if (was?.m === 'privacy' && was.back) { ui.acct = was.back; return render(true); }
    ui.acct = m ? { m, email: $('#am')?.value.trim() || was?.email || Cloud.account()?.email || Cloud.moved() || '', say: '', from: m === 'privacy' ? was?.m : null, back: m === 'privacy' ? was : null } : null;
    render(true);
  },
  earlier: async () => {
    const list = earlier(), when = t => `${C.longDate(C.iso(new Date(t))).slice(0, -5)}, ${new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
    const pick = await choice('Bring back an earlier log?', `These were replaced on this phone. The log you have now is kept in this list too, so you can switch back.${Cloud.account() ? ' Your account will follow.' : ''}`, list.map((x, i) => [String(i), `${when(x.at)}: ${sessions(x.state.sessions.length)}`]));
    if (pick === null) return;
    try { takeState({ ...C.validate(list[+pick].state), cycle: state.cycle }); save(); toast('Earlier log is back'); } catch (e) { toast(e.message); }
  },
  syncnow: async () => { await Cloud.sync(); const a = Cloud.account(); if (a) toast(a.problem || 'Saved online'); },
  signout: async () => {
    if (!Cloud.account().out) await Cloud.sync();
    const a = Cloud.account(); if (!a) return;
    const left = a.waiting || a.out, pick = await choice('Sign out?', left ? 'Some changes are only on this phone and have not been saved online. Keep them here unless you have a backup.' : "Your log is saved in your account. You'll need to sign in again to use the app.", [['keep', 'Keep my log on this phone'], ['wipe', 'Remove it from this phone']]);
    if (!pick || (pick === 'wipe' && left && !await ask('Lose those changes?', 'The changes not saved online will be deleted.', 'Remove'))) return;
    Cloud.forget(); if (pick === 'keep') { render(); return toast('Signed out'); }
    await quiet(); localStorage.removeItem(KEY); localStorage.removeItem(OLD); localStorage.removeItem(INBOX); localStorage.removeItem(PAIR); localStorage.removeItem(CYCLE); sessionStorage.removeItem(DRAFT); location.reload();
  },
  alerts: async () => {
    if (alertsOn()) { localStorage.removeItem(ALERTS); tick(); render(); return toast('Rest alerts off'); }
    const ok = await Notification.requestPermission() === 'granted'; if (ok) localStorage.setItem(ALERTS, '1');
    render(); toast(ok ? 'Rest alerts on' : 'Notifications were not allowed');
  },
  remind: async () => {
    if (ui.reminding) return; ui.reminding = true;
    try {
      if (Remind.on()) { await Remind.stop(); toast('Reminders off'); }
      else toast(await Remind.start(state, $('#rtime').value || '07:00') ? 'Reminders on' : 'Notifications were not allowed');
    } catch { toast('Could not turn on reminders. Check your signal and try again.'); }
    ui.reminding = false; render();
  },
  remindtest: () => Remind.sync(state, true).then(() => toast('Sent. It should arrive within a minute.'), () => toast('Could not send it. Check your signal and try again.')),
  testrun: () => runToGym(),
  testdone: () => { unlockAudio(); const n = ui.pose = ((ui.pose ?? -1) + 1) % 3, l = ['bench', 'squat', 'cs-row', 'chest-press'].map(id => [C.resolve(state, { ...LIB[id], sets: 3, lo: 6, hi: 8 }), [{ w: 60, r: 8 }, { w: 60, r: 8 }]]); sessionDone('Just a test', 'upperA', l, 8, 1, null, POSES_END[n]); },
  feedkind: d => { ui.feed.k = d.v; ui.feed.say = ''; render(); },
  feedsend: async () => {
    const f = ui.feed, m = f.m.trim(); if (f.busy) return;
    if (!m) { f.say = 'Write a message first.'; return render(); }
    if (!Cloud.usable()) { f.say = 'Sign in again under More, then send it.'; return render(); }
    f.busy = true; f.say = ''; render();
    try {
      await Cloud.feedbackSend({ k: f.k, m, n: (state.name || '').slice(0, 12), v: await appVersion(), reply: f.reply });
      ui.feed = null; if (ui.tab === 'feed') ui.tab = 'more'; ui.feedAt = 0; render(true); toast('Thanks! Your feedback was sent.');
    } catch (e) { f.busy = false; f.say = e.status === 403 ? 'Feedback can’t be sent just yet. Please try again later.' : Cloud.explain(e); if (ui.tab === 'feed') render(); }
  },
  check: () => { ui.check = null; ui.tab = 'check'; render(true); },
  checktest: () => { ui.check = { a: {}, say: '', reply: false, bad: '', test: true }; ui.tab = 'check'; render(true); },
  checklater: () => { A.putOff(state, today()); save(); render(); toast(state.asked.done ? 'No problem. You can still send feedback under More' : 'No problem. We’ll ask again next week'); },
  score: d => { const f = ui.check, v = +d.v; if (f.a[d.k] === v) delete f.a[d.k]; else f.a[d.k] = v; f.bad = ''; render(); },
  checksend: async () => {
    const f = ui.check, bad = t => { f.busy = false; f.bad = t; if (ui.tab === 'check') render(); }; if (f.busy) return;
    if (!Object.keys(f.a).length) return bad('Give at least one score first.');
    if (f.test) { ui.check = null; ui.tab = 'more'; render(true); return toast('Just a test. Nothing was sent.'); }
    if (!Cloud.usable()) return bad('Sign in again under More, then send it.');
    f.busy = true; f.bad = ''; render();
    try { await Cloud.feedbackSend({ k: 'other', m: A.report(f.a, f.say), n: (state.name || '').slice(0, 12), v: await appVersion(), reply: f.reply }); }
    catch (e) { return bad(e.status === 403 ? 'This can’t be sent just yet. Please try again later.' : Cloud.explain(e)); }
    state.asked = { done: true }; save(); ui.check = null; if (ui.tab === 'check') ui.tab = 'today'; render(true); toast('Thanks! Your scores were sent.');
  },
  inbox: () => { ui.feedWas = localStorage.getItem(FEEDSEEN) || ''; ui.tab = 'inbox'; if (ui.inbox?.[0]) localStorage.setItem(FEEDSEEN, ui.inbox[0].at); feedLoad(true); render(true); },
  waitlist: () => { ui.waitWas = +(localStorage.getItem(WAITSEEN) || 0); ui.tab = 'wait'; if (ui.wait?.[0]) localStorage.setItem(WAITSEEN, ui.wait[0].at); waitLoad(true); render(true); },
  bell: async () => {
    if (ui.belling) return; const on = Remind.bellOn(), tell = bell => Cloud.waiting({ bell });
    if (!on && await Notification.requestPermission() !== 'granted') { render(); return toast('Notifications were not allowed'); }
    ui.belling = true; render();
    try { await (on ? Remind.bellStop(tell) : Remind.bell(tell)); toast(on ? 'Alerts off' : 'Alerts on'); } catch { toast(on ? 'Alerts off' : 'Could not turn them on. Check your signal and try again.'); }
    ui.belling = false; render();
  },
  waitlook: () => { waitLoad(true); render(); },
  waitcopy: d => navigator.clipboard.writeText(d.v || ui.wait.filter(x => !x.invited).map(x => x.email).join('\n')).then(() => toast('Copied'), () => toast('Could not copy')),
  letin: async d => {
    const email = (d.v || $('#inv').value).trim().toLowerCase(); if (ui.inviting) return;
    if (!/^\S+@\S+\.\S{2,}$/.test(email)) return toast('Check the email address.');
    if (!await ask(d.again ? 'Send the invite again?' : 'Let them in?', d.again ? `${email} gets the same email again.` : `${email} gets an account and an email with how to get started.`, 'Send')) return;
    ui.inviting = email; ui.waitSay = ''; render(); let r;
    try { r = await Cloud.waiting({ invite: email }); waitGot(r); } catch (e) { ui.waitSay = e.status === 400 ? 'Check the email address.' : Cloud.explain(e); }
    ui.inviting = null; const no = r?.done; if (no?.error) ui.waitSay = no.error === 'add' ? `They weren’t added and no email was sent. Firebase said: ${no.why}` : no.error === 'mail' ? `They have an account now, but the email didn’t send. Try again. Resend said: ${no.why}` : 'Invites aren’t switched on yet.';
    render(); if (no && !no.error) toast(no.fresh || d.again ? 'Invite sent!' : 'They already had an account. Invite sent.');
  },
  waitdrop: async d => {
    if (!await ask('Remove this email?', `${d.v} comes off this list for good. If they have an account, it stays.`, 'Remove')) return;
    try { waitGot(await Cloud.waiting({ drop: d.v })); render(); } catch (e) { toast(Cloud.explain(e)); }
  },
  feedlook: () => { feedLoad(true); render(); },
  feedcopy: () => navigator.clipboard.writeText(ui.inbox.map(x => `${feedKind(x)} (${x.n || 'No name'}, ${feedWhen(x)}, ${x.v})\n${x.m}`).join('\n\n')).then(() => toast('Copied'), () => toast('Could not copy')),
  feeddrop: async d => {
    if (!await ask('Delete this message?', 'It is removed for good.', 'Delete')) return;
    try { await Cloud.feedbackDrop(d.id); ui.inbox = ui.inbox.filter(x => x.id !== d.id); render(); } catch (e) { toast(Cloud.explain(e)); }
  },
  testfive: () => { unlockAudio(); fireworks(); activityDone('pilates', 0, true); },
  sessiondone: () => { const then = ui.after; ui.after = null; fxRun++; $('#fx').hidden = true; closeParty(); then?.(); if ($('#party').hidden && C.nextMini(state, today())) { ui.prize = true; offer(); } checkBadges(); },
  closeparty: () => { closeParty(); fxRun++; $('#fx').hidden = true; if (ui.walk) ACT.map(); else offer(); },
  finish: async then => {
    unlockAudio();
    const a = state.active, got = a.entries.some(x => x.sets.length || x.done), missing = a.entries.filter((x, i) => !isDone(i)).length;
    if (!got) return toast('Log at least one set, or discard the session.');
    if (missing && !await ask('Finish early?', `${missing} exercise${missing > 1 ? 's are' : ' is'} not complete. Targets for skipped exercises stay the same.`, 'Finish')) return;
    const held = bossHeld(), list = a.entries.map((x, i) => [activeEx(i), x.sets]).filter((x, i) => x[1].length || a.entries[i].done), best = newBests().length, name = sName(a.workout, a), count = s => sessionEx(s).reduce((n, b) => n + C.setsDone(state, s, b), 0), sets = count(a), old = a.prior ? count(a.prior) : -1;
    state.sessions.push({ id: a.id, date: a.date, workout: a.workout, ...(a.name && { name: a.name }), ...(a.plan && { plan: a.plan }), light: a.light, ...(a.easy && { easy: true }), ...((a.prior?.cooled || coolList(a.workout).every(m => a.cool?.includes(m.id))) && { cooled: true }), note: a.note.trim(), done: true, entries: a.entries.filter(x => x.sets.length || x.done || x.note?.trim()).map(({ id, sub, sets, done, mark, note }) => ({ id, ...(sub && { sub }), sets, ...(note?.trim() && { note: note.trim() }), ...(done && { done }), ...(mark !== undefined && { mark }) })) });
    a.entries.forEach(x => { if (x.sets.length && !a.light && !a.easy && state.known[x.id]?.date <= a.date) delete state.known[x.id]; });
    state.active = null; ui.day = a.date; ui.edit = ui.doneMsg = ui.drop = null; save(); render(true);
    // Fixing an old log saves quietly. Adding to one, or finishing a new one, is worth a cheer.
    if (sets > old) sessionDone(name, a.workout, list, sets, best, typeof then === 'function' ? then : held ? weekWon : null); else { toast('Session saved. Next targets are set.'); checkBadges(); }
  },
  discard: async () => {
    const a = state.active;
    if (!await ask(a.prior ? 'Discard changes?' : 'Discard session?', a.prior ? 'The session goes back to how it was.' : 'Every set and note in it will be lost.', 'Discard')) return;
    if (a.prior) state.sessions.push(a.prior);
    state.active = null; ui.edit = ui.doneMsg = ui.drop = null; save(); render(true);
  },
  jot: d => {
    const s = state.sessions.find(x => x.id === d.id), en = s?.entries.find(x => x.id === d.e), g = $('#dlg'); if (!en) return;
    g.innerHTML = `<h2>${esc(entryEx(en).name)}</h2><label style="margin-top:12px">What did you do on ${C.longDate(s.date).slice(0, -5)}?<textarea rows="4" maxlength="${C.NOTE}">${esc(en.note || '')}</textarea></label><div class="stack" style="margin-top:16px"><button class="btn main" value="save">Save note</button><button class="btn" value="">Cancel</button></div>`;
    g.returnValue = ''; g.showModal(); g.querySelectorAll('button').forEach(b => { b.onclick = () => g.close(b.value); });
    g.addEventListener('close', () => {
      if (g.returnValue !== 'save') return;
      const now = state.sessions.find(x => x.id === d.id)?.entries.find(x => x.id === d.e), t = g.querySelector('textarea').value.trim(); if (!now) return; // the log may have synced meanwhile
      if (t) now.note = t; else delete now.note; save(); render(); toast(t ? 'Note saved' : 'Note removed');
    }, { once: true });
  },
  reopen: d => {
    const s = state.sessions.find(x => x.id === d.id); if (!s) return;
    state.sessions = state.sessions.filter(x => x !== s);
    const entries = sessionEx(s).map(b => { const en = C.entryFor(s, b); return en ? { ...en, sets: en.sets.map(x => ({ ...x })) } : { id: b.id, sets: [] }; });
    state.active = { id: s.id, date: s.date, workout: s.workout, ...(s.name && { name: s.name }), light: !!s.light, ...(s.easy && { easy: true }), note: s.note || '', ...(s.plan && { plan: s.plan }), cur: 0, restEnd: null, entries, prior: s };
    save(); render(true);
  },
  class: d => { const on = C.didActivity(state, 'pilates', d.d); C.setClass(state, d.d, d.k); ui.pick = null; if (on) { save(); render(); } else ACT.activity({ id: 'pilates', d: d.d, picked: true }); },
  hand: d => { C.setHand(state, d.d, d.l, +d.v); save(); render(); },
  activity: d => {
    if (d.id === 'pilates' && !d.picked && !C.didActivity(state, 'pilates', d.d)) { ui.pick = ui.pick === d.d ? null : d.d; return render(); }
    unlockAudio();
    const was = weekFull(), had = C.quest(state), days = state.act[d.id] ||= {}, on = !days[d.d];
    if (on) days[d.d] = true; else { delete days[d.d]; if (d.id === 'pilates') delete state.classes?.[d.d]; } C.keepWeek(state, d.d);
    const got = C.quest(state); ui.prize = on && (got.minis > had.minis || got.bosses > had.bosses);
    save(); render(); if (on && !was && weekFull() && !bossHeld()) weekWon(); else if (on) { fireworks(); activityDone(d.id, C.activityInWeek(state, d.id, d.d)); } else { fxRun++; $('#fx').hidden = true; closeParty(); }
    if (on) checkBadges();
  },
  sportday: d => {
    if (C.noLifts()) state.banked = C.fullWeeks(state).filter(w => w !== C.monday(today())); // earned levels stay earned
    if (state.program?.moves?.[d.v] === d.k) return toast('That’s part of your week. Change it under More, Change my workout days.');
    const v = +d.v, l = state.sportDays[d.k] || []; state.sportDays[d.k] = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; if (state.me) state.me.sportDays = state.sportDays; save(); render();
  },
  sport: d => { if (Object.values(state.program?.moves || {}).includes(d.v)) return toast('That’s part of your week. Change it under More, Change my workout days.'); if (C.noLifts()) state.banked = C.fullWeeks(state).filter(w => w !== C.monday(today())); state.sports = state.sports.includes(d.v) ? state.sports.filter(x => x !== d.v) : [...state.sports, d.v]; if (state.me) state.me.sports = state.sports; save(); render(); },
  fem: d => { ui.look = true; state.look.fem = d.v === '1'; if (!ui.setup) save(); render(); },
  /* setup */
  q: d => {
    const q = ui.setup, v = /^\d+$/.test(d.v) ? +d.v : d.v, flip = l => l.includes(v) ? l.filter(x => x !== v) : [...l, v];
    if (d.k.startsWith('sd:')) { const k = d.k.slice(3); q.sportDays[k] = flip(q.sportDays[k] || []); }
    else if (d.k === 'focus' && !q.focus.includes(v) && q.focus.length >= FOCUS_MAX) return toast(`Pick up to ${FOCUS_MAX}. Tap one to take it off first.`);
    else if (Array.isArray(q[d.k])) q[d.k] = flip(q[d.k]);
    else q[d.k] = v;
    if (d.k === 'sex') Object.assign(state.look, v === 'f' ? { fem: true, style: 'tail', beard: false } : v === 'm' ? { fem: false, style: 'short' } : {});
    render();
  },
  other: d => { ui.other = { kind: ui.other.kind === d.k ? null : d.k, text: '' }; render(); const o = $('#other'); o?.focus({ preventScroll: true }); o?.closest('.card').scrollIntoView({ block: 'start' }); },
  addother: () => addOther(),
  qnext: () => { if (ui.setup.step === 0 && needsAccount()) return ACT.acct({ m: 'up' }); if (ui.other.kind && ui.other.text.trim() && !addOther()) return; ui.other = { kind: null, text: '' }; const bad = Q.problem(ui.setup); if (bad) return toast(bad); Q.move(ui.setup, 1); $('#toast').classList.remove('on'); render(true); },
  qback: () => { ui.other = { kind: null, text: '' }; Q.move(ui.setup, -1); render(true); },
  qcancel: () => { ui.setup = null; ui.other = { kind: null, text: '' }; if (ui.oldLook) state.look = ui.oldLook; ui.oldLook = null; sessionStorage.removeItem(DRAFT); render(true); },
  redo: () => {
    if (state.active) return toast('Finish the current session first.');
    const m = state.me, kg = C.latestWeight(state);
    ui.oldLook = { ...state.look };
    ui.setup = Q.newSetup({ ...(m || {}), ...(cycle() && { cyUse: 'y', cyKind: cyc.kind, cyStart: cyc.start || '', cyLen: String(cyc.len || Y.USUAL) }), redo: true, build: myBuild(), name: state.name, cm: m?.cm ?? state.plan.heightCm ?? '', kg: kg ?? m?.kg ?? '', ...Q.splitDob(state.dob, state.birthday), target: m?.target ?? state.plan.goalHigh ?? '', own: [...state.own], sports: [...state.sports], sportDays: structuredClone(state.sportDays), diet: state.food.diet, avoid: [...state.food.avoid] });
    render(true);
  },
  // Straight to the builder, without the other questions, for anyone whose equipment we already know.
  ownedit: () => {
    if (state.active) return toast('Finish the current session first.');
    if (state.me && !state.me.place) { ACT.redo(); ui.setup.mode = 'own'; return; }
    ui.setup = Q.newSetup({ ...(state.me || { place: 'gym' }), redo: true, only: true, mode: 'own', build: myBuild(), step: Q.BUILD }); render(true);
  },
  // Same answers as before, with a new split or focus. Anyone we don't have full answers for goes through the questions.
  focusedit: () => {
    if (state.active) return toast('Finish the current session first.');
    if (!state.me?.level || !state.me.place || state.me.days.length < 2) return ACT.redo();
    ui.setup = Q.newSetup({ ...structuredClone(state.me), redo: true, only: 'focus', mode: 'full', step: 1 }); render(true);
  },
  focussave: async () => {
    const a = cleanAnswers(ui.setup), n = { program: buildPlan(a), clear: true }, how = await whenStart(n); if (!how) return;
    state.me = a; usePlan(n, how); ui.setup = null; showPlan(how, 'Your new week is ready');
  },
  own: async d => {
    const q = ui.setup, w = q.build[+d.i], v = +d.v;
    if (d.do === 'day') { const on = w.days.includes(v); q.build.forEach(x => { x.days = x.days.filter(y => y !== v); }); if (!on) w.days.push(v); }
    if (d.do === 'pick') q.pick = +d.i;
    if (d.do === 'done') q.pick = null;
    if (d.do === 'add') q.build.push({ name: '', days: [], ex: [] });
    if (d.do === 'drop' && w.ex.length && !await ask('Remove this workout?', 'Its exercises are taken off your list. Nothing you have logged is lost.', 'Remove')) return;
    if (d.do === 'drop') q.build.splice(+d.i, 1);
    if (d.do === 'up') w.ex.splice(v - 1, 0, ...w.ex.splice(v, 1));
    if (d.do === 'cut') w.ex.splice(v, 1);
    if (d.do === 'ex') { const at = w.ex.findIndex(x => x.id === d.v); if (at >= 0) w.ex.splice(at, 1); else if (w.ex.length >= OWN_EX) return toast(`${OWN_EX} exercises is the most for one workout.`); else w.ex.push(Q.ownEx(d.v, q.goal)); }
    render(['pick', 'done'].includes(d.do)); if (d.do === 'done') $(`#own-${d.i}`)?.scrollIntoView({ block: 'start' });
  },
  ownsave: async () => {
    const q = ui.setup, bad = ownProblem(q.build); if (bad) return toast(bad);
    const n = { program: ownPlan(q.build), clear: true }, how = await whenStart(n); if (!how) return; usePlan(n, how);
    if (state.me) Object.assign(state.me, { mode: 'own', days: Q.ownDays(q) });
    ui.setup = null; showPlan(how, 'Your workouts are saved');
  },
  qdone: async () => {
    const next = { program: Q.planOf(ui.setup, Q.answers(ui.setup)), clear: true }, how = state.onboarded ? await whenStart(next) : 'now'; if (!how) return;
    if (Q.asksCycle(ui.setup)) { if (ui.setup.cyUse === 'y') cycSet({ ...Q.cycleOf(ui.setup), len: +ui.setup.cyLen }); else if (ui.setup.cyUse === 'n' && cycle()) cycDrop(); }
    const q = ui.setup, a = Q.answers(q), food = Q.calories(a), t = today();
    if (a.times) C.setGoal(state, a.times, state.onboarded ? C.goalStart(state, t) : C.monday(t));
    usePlan({ ...next, sports: a.sports, sportDays: a.sportDays }, how);
    Object.assign(state, { me: a, dob: Q.dobOf(q), birthday: `${q.bm}-${q.bd}`, name: q.name.trim().slice(0, 12), onboarded: true });
    state.food = { ...state.food, kcal: food.kcal, protein: food.protein, diet: q.diet, avoid: q.avoid, swaps: {} }; delete state.food.tuned;
    state.plan = { heightCm: a.cm, ...(food.cut && a.target && { goalLow: a.target, goalHigh: a.target }) }; delete state.mdHead;
    state.body = [...state.body.filter(b => b.date !== t), { waist: null, ...state.body.find(b => b.date === t), date: t, kg: a.kg }];
    useProgram(state.program); ui.setup = null; ui.oldLook = null; ui.tab = 'today'; ui.day = t; ui.lift = Object.values(PROGRAM)[0]?.ex[0].id;
    sessionStorage.removeItem(DRAFT); save(); navigator.storage?.persist?.(); runToGym(() => { toast(how === 'monday' ? 'Saved. Your new plan starts on Monday' : `Welcome, ${myName()}. Your plan is ready.`); setTimeout(askNotify, 1500); }); render(true); offerMate();
  },
  matesend: async () => {
    if (!state.name) return toast('Name your character on the You page first, so they know who it is.');
    if (F.baseTargets(state).guessed) return toast('Add your weight on the You page first.');
    if (Cloud.usable() && !state.pair) { state.pair = newId(); save(); }
    if (Cloud.usable()) pair(false);
    const url = F.mateLink(state, homeUrl(), Cloud.usable() ? state.pair : null, today());
    try { if (navigator.share) return await navigator.share({ title: 'Cook with me on +EXP', text: `${myName()} wants to share meals with you on +EXP. Open this link:`, url }); await navigator.clipboard.writeText(url); toast('Link copied'); }
    catch (e) { if (e.name !== 'AbortError') toast('Could not share the link.'); }
  },
  matepaste: () => { const m = F.readMate($('#ml').value); m ? offerMate(m) : toast('That is not a partner link. Copy the whole link and try again.'); },
  mateslot: d => { const m = state.mate, s = m.slots.includes(d.k) ? m.slots.filter(x => x !== d.k) : [...m.slots, d.k]; if (!s.length) return toast('Share at least one meal.'); m.slots = Object.keys(F.SLOTS).filter(k => s.includes(k)); m.slotsAt = Date.now(); save(); render(); },
  mateday: d => { const q = ui.mf, v = +d.v; q.days = q.days.includes(v) ? q.days.filter(x => x !== v) : [...q.days, v]; render(); },
  mateavoid: d => { const q = ui.mf; q.avoid = q.avoid.includes(d.k) ? q.avoid.filter(x => x !== d.k) : [...q.avoid, d.k]; render(); },
  mateadd: () => {
    const q = ui.mf, n = v => { const x = Number(String(v).trim().replace(',', '.')); return String(v).trim() && Number.isFinite(x) ? x : null; }, a = { ...cleanAnswers({ ...q, age: n(q.age), cm: n(q.cm), kg: n(q.kg) }), days: q.days };
    if (!a.age) return toast('Enter their age. They need to be 13 or over.');
    if (!a.cm) return toast('Enter their height in cm, 120 to 230.');
    if (!a.kg) return toast('Enter their weight in kg, 30 to 300.');
    const c = calories(a);
    state.mate = F.cleanMate({ name: q.name, kcal: Math.max(1200, c.kcal), protein: Math.max(40, c.protein), diet: q.diet, avoid: q.avoid, week: [...Array(7)].map((_, i) => q.days.includes(i) ? 'sport' : 'rest') });
    state.food.swaps = {}; ui.mf = null; save(); render(true); toast(`${state.mate.name} added`);
  },
  matedrop: async () => { if (await ask('Stop cooking for two?', `Meals go back to portions for one. You can add them again later.${state.pair ? ' Their phone stops getting your changes.' : ''}`, 'Stop')) { const id = state.pair; if (id && !Cloud.usable()) return toast('Sign in first, so your shared details can be removed.'); if (id) { try { await Cloud.pairDrop(id); } catch (e) { if (e.status !== 403 && e.status !== 404) return toast('No connection. Try again when you have a signal.'); } } state.mate = state.pair = null; localStorage.removeItem(PAIR); save(); render(true); } },
  moveto: async () => {
    if (!Cloud.account()) return toast('Sign in under More first, so your log is saved online.');
    if (state.active) return toast('Finish your session first, then move.');
    toast('Checking your log is saved…'); await Cloud.sync(); const a = Cloud.account();
    if (!a || a.out) return toast('Sign in again under More, then try again.');
    if (a.waiting || a.problem) return toast(a.problem || 'Your log isn’t saved online yet. Try again when you have a signal.');
    const bell = Remind.on() && Remind.time();
    if (!await ask('Your log is saved online', `Next, sign in at the new address as ${a.email}, with the same password. Your email is filled in for you, so it’s just the password.${bell ? ' Reminders turn off here, and you can turn them back on there.' : ''}`, 'Next')) return;
    if (bell) await quiet(); try { localStorage.setItem(GONE, '1'); } catch { /* only changes the words here */ }
    render(); location.href = `${HOME}?${new URLSearchParams({ moved: 1, ...(bell && { bell }) })}#${new URLSearchParams({ email: a.email })}`;
  },
  movego: () => { location.href = `${HOME}?visit=1`; },
  moveinstall: async () => { const e = installer; if (!e) return; installer = null; try { e.prompt(); if ((await e.userChoice).outcome === 'accepted') keepMoving({ ...moving(), in: 1 }); } catch { /* the written steps show instead */ } render(); },
  movein: () => { keepMoving({ ...moving(), in: 1 }); render(); },
  movebell: async () => { try { toast(await Remind.start(state, moving()?.bell || '07:00') ? 'Reminders on' : 'Notifications were not allowed'); } catch { toast('Reminders aren’t on yet. Try again when you have a signal.'); } render(); },
  movequiet: () => { keepMoving({ ...moving(), quiet: 1 }); render(); },
  movedone: () => { keepMoving(null); render(true); toast('You’re all moved in. Welcome to the new +EXP!'); },
  movehide: async () => { if (await ask('Hide this list?', 'You can still use everything. Reminders are under More.', 'Hide')) { keepMoving(null); render(); } },
  share: async () => {
    const url = homeUrl();
    try { if (navigator.share) return await navigator.share({ title: '+EXP', text: 'Train, earn EXP and level up.', url }); await navigator.clipboard.writeText(url); toast('Link copied'); }
    catch (e) { if (e.name !== 'AbortError') toast(url); }
  },
  wear: d => { state.look[d.k] = d.v; save(); render(); },
  testhat: d => { ui.hat = ui.hat === d.v ? null : d.v; if (ui.hat) ui.tab = 'you'; render(!!ui.hat); toast(ui.hat ? 'Hat on until you close the app' : 'Hat off'); },
  testbest: () => { unlockAudio(); const e = C.resolve(state, { ...LIB.bench, sets: 3, lo: 6, hi: 8 }); bestParty(e, { w: 100, r: 5 }, null); },
  testunlock: () => { ui.unlock = !ui.unlock; if (ui.unlock) { ui.tab = 'you'; ui.open = { ...ui.open, wear: true }; } render(ui.unlock); toast(ui.unlock ? 'Every outfit, hat and pet is open until you close the app' : 'Outfits, hats and pets are locked again'); },
  tune: async d => {
    const now = F.baseTargets(state).kcal, to = now + +d.n; if (to < 1200 || to > 6000) return;
    if (!await ask(`${to} calories a day?`, `That is ${Math.abs(+d.n)} ${+d.n > 0 ? 'more' : 'less'} than now. Every meal is resized to match, and you can undo it.`, 'Change')) return;
    state.food.tuned = { date: today(), from: state.food.kcal }; state.food.kcal = to; save(); render(); toast(`Meals now aim for ${to} a day`);
  },
  untune: () => { state.food.kcal = state.food.tuned?.from ?? null; delete state.food.tuned; save(); render(); toast(`Back to ${F.baseTargets(state).kcal} calories a day`); },
  fav: d => { const on = !F.isFav(state.food, d.id); F.setFav(state.food, d.id, on, today()); save(); render(); toast(on ? 'Favourite. You will see it more often' : 'No longer a favourite'); },
  swapmeal: d => { const k = `${ui.day}:${d.slot}`; state.food.swaps[k] = (state.food.swaps[k] || 0) + 1; save(); render(); if (ui.day >= today()) toast('Swapped. Your shopping list has changed too.'); },
  made: d => {
    const had = S.toCollect(state, today()).length, c = state.cooked ||= {}; if (c[d.k] === d.id) delete c[d.k]; else c[d.k] = d.id; save(); render();
    if (c[d.k]) { jingle([784, 988], .08); const q = S.toCollect(state, today()); toast(q.length > had ? 'Quest done! Collect your coins on Today.' : 'Nice cooking!'); }
  },
  shop: d => { state.food.shop[d.k] ? delete state.food.shop[d.k] : state.food.shop[d.k] = true; save(); render(); },
  copyshop: async () => { try { await navigator.clipboard.writeText(F.shopping(state, shopFrom()).map(([a, xs]) => `${a}\n${xs.map(x => `- ${x.text}`).join('\n')}`).join('\n\n')); toast('Shopping list copied'); } catch { toast('Could not copy the list.'); } },
  avoid: d => { const f = state.food; f.avoid = f.avoid.includes(d.k) ? f.avoid.filter(a => a !== d.k) : [...f.avoid, d.k]; f.swaps = {}; save(); render(); },
  look: d => { ui.look = true; const l = state.look; d.v === undefined ? l[d.k] = !l[d.k] : l[d.k] = d.k === 'style' ? d.v : d.k === 'shorts' ? d.v === '1' : +d.v; if (!ui.setup) save(); render(); },
  lifts: () => { ui.tab = 'lifts'; render(true); },
  saveinfo: () => {
    const v = { h: readNum('#ph'), w: readNum('#pw'), lo: readNum('#pl'), hi: readNum('#pg') }, d = $('#pd')?.value, bad = (x, a, b) => !isNaN(x) && (x < a || x > b);
    if (['#ph', '#pw', '#pl', '#pg'].some(q => $(q).value.trim() && isNaN(readNum(q)))) return toast('Use numbers only.');
    if (bad(v.h, 100, 250)) return toast('Height should be in cm, 100 to 250.');
    if (bad(v.w, 20, 400) || bad(v.lo, 20, 400) || bad(v.hi, 20, 400)) return toast('Weights should be in kg. Check the numbers.');
    const b = ui.dob, blank = b && !b.bd && !b.bm && !b.by; if (b && !blank) { const bad = Q.dobProblem(b); if (bad) return toast(bad); }
    if (isNaN(v.lo) !== isNaN(v.hi) || v.lo > v.hi) return toast('Fill in both target weights, lowest first.');
    const p = state.plan = { ...state.plan };
    if (b) { state.dob = blank ? null : Q.dobOf(b); state.birthday = blank ? null : `${b.bm}-${b.bd}`; ui.dob = null; keepAge(); }
    isNaN(v.h) ? delete p.heightCm : p.heightCm = v.h;
    if (isNaN(v.lo)) { delete p.goalLow; delete p.goalHigh; } else Object.assign(p, { goalLow: v.lo, goalHigh: v.hi });
    d ? p.deficitStart = d : delete p.deficitStart;
    if (!isNaN(v.w)) { const t = today(), old = state.body.find(b => b.date === t); state.body = [...state.body.filter(b => b !== old), { waist: null, ...old, date: t, kg: v.w }]; }
    save(); navigator.storage?.persist?.(); render(); toast('Info saved');
  },
  weigh: () => {
    const date = $('#bd').value, kg = readNum('#bk'), waist = readNum('#bw');
    if (!date || date > today()) return toast('Pick a date up to today.');
    if (isNaN(kg) && isNaN(waist)) return toast('Enter a weight or a waist measurement.');
    if (!isNaN(kg) && (kg < 20 || kg > 400) || !isNaN(waist) && (waist < 30 || waist > 300)) return toast('That number looks wrong. Check it.');
    const old = state.body.find(b => b.date === date) || {};
    state.body = [...state.body.filter(b => b.date !== date), { date, kg: isNaN(kg) ? old.kg ?? null : kg, waist: isNaN(waist) ? old.waist ?? null : waist }];
    save(); render(); toast('Weigh-in saved'); checkBadges();
  },
  delbody: async d => { if (await ask('Delete this entry?', C.longDate(d.d), 'Delete')) { state.body = state.body.filter(b => b.date !== d.d); save(); render(); } },
  backup: async () => {
    let file = null; if (cycle() || state.cycle?.kind) { const p = await choice('Include your cycle details?', 'Anyone who opens the backup file could read them.', [['no', 'Leave them out'], ['yes', 'Include them']]); if (!p) return; if (p === 'yes') file = Y.clean(cyc || state.cycle); }
    state.lastBackup = today(); save(); download(`plus-exp-${today()}.json`, JSON.stringify({ ...state, cycle: file }, null, 1), 'application/json'); render(); toast('Backup saved to Downloads'); },
  raw: () => download('plus-exp-raw.txt', broken, 'text/plain'),
  import: () => { ui.picking = Date.now(); $('#file').click(); },
  md: () => download(`plus-exp-${today()}.md`, C.toMarkdown(state, today()), 'text/markdown'),
  copymd: async () => { try { await navigator.clipboard.writeText(C.toMarkdown(state, today())); toast('Copied'); } catch { toast('Could not copy. Save the file instead.'); } },
  update: () => { sawNews(); ui.update?.postMessage('update'); },
  newsok: () => { sawNews(); ui.news = []; render(); },
  uplater: () => { ui.later = true; render(); },
};
const CHANGE = {
  ownset: (d, v) => { const e = ui.setup.build[+d.i].ex[+d.j]; if (d.k === 'sets') e.sets = +v; else [e.lo, e.hi] = v.split('-').map(Number); keepDraft(); },
  feedreply: (d, v, el) => { ui.feed.reply = el.checked; },
  checkreply: (d, v, el) => { ui.check.reply = el.checked; },
  remindtime: (d, v) => { if (v && Remind.on()) Remind.start(state, v).then(() => toast(`Reminders at ${v}`), () => toast('Saved. It will update when you have a signal.')); },
  plan: (d, v) => {
    const was = C.planFor(state, d.d); C.setDay(state, d.d, v); save(); render();
    if (v === 'rest' && PROGRAM[was] && C.monday(d.d) >= C.WHOLE_WEEKS && d.d >= today() && C.slots(state, d.d).some(x => !x.by && x.w === was)) toast(`Set to rest. The boss still needs ${sName(was)} this week, so pick another day for it.`);
  },
  diet: (d, v) => { state.food.diet = v; state.food.swaps = {}; save(); render(); },
  foodnum: (d, v) => {
    const n = Number(v), [a, b] = d.k === 'kcal' ? [1200, 6000] : [40, 400];
    if (v.trim() === '') state.food[d.k] = null;
    else if (!(n >= a && n <= b)) return toast(`Use a number from ${a} to ${b}.`);
    else state.food[d.k] = n;
    if (d.k === 'kcal') delete state.food.tuned;
    save(); render();
  },
  cyonline: (d, v, el) => { ui.cy.online = el.checked; },
  name: (d, v) => { state.name = v.trim().slice(0, 12); save(); render(); toast(`Hello, ${myName()}`); },
  lift: (d, v) => { ui.lift = v; render(); },
  known: (d, v, el) => {
    const li = el.closest('.know'), id = li.dataset.id, e = C.allExercises(state).find(x => x.id === id);
    const get = f => { const t = li.querySelector(`[data-f=${f}]`).value.trim().replace(',', '.'); return t === '' ? null : Number(t); };
    const w = get('w'), r = get('r');
    if (w === null || r === null) delete state.known[id];
    else if (!(w <= 2000 && w >= (e.unit === 'body' ? -500 : 0))) { li.querySelector('p').textContent = 'Check the weight'; return; }
    else if (!(Number.isInteger(r) && r >= 1 && r <= 30)) { li.querySelector('p').textContent = 'Reps should be 1 to 30'; return; }
    else state.known[id] = { date: today(), w, r };
    save(); li.querySelector('p').textContent = recommend(e);
  },
  step: (d, v) => { const n = Number(v.replace(',', '.')); if (!(n >= .1 && n <= 100)) { toast('Use a number from 0.1 to 100.'); return; } state.steps[d.id] = n; save(); toast('Saved'); },
};
const keepDraft = () => { try { if (!ui.setup.redo) sessionStorage.setItem(DRAFT, JSON.stringify({ ...ui.setup, look: state.look })); } catch { /* only a convenience */ } };
const showPlates = () => { const p = $('#plates'), h = $('#warm'), e = (p || h) && activeEx(state.active.cur); if (p) p.innerHTML = plateHtml(readNum('#w'), e.bar); if (h) h.innerHTML = warmHtml(e, readNum('#w')); };
document.addEventListener('click', e => { const b = e.target.closest('button[data-act], #scene[data-act]'); if (b && !b.disabled) { e.preventDefault(); ACT[b.dataset.act]?.(b.dataset); } });
document.addEventListener('submit', e => { e.preventDefault(); accountForm(); });
document.addEventListener('change', e => { const f = CHANGE[e.target.dataset?.act]; if (f) f(e.target.dataset, e.target.value, e.target); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'other') { e.preventDefault(); addOther(); } });
document.addEventListener('input', e => { if ('vol' in e.target.dataset) return setLoud(e.target); if ('check' in e.target.dataset && ui.check) { ui.check.say = e.target.value; return; } if (e.target.id === 'cd') { if (e.target.value.replace(/\D/g, '').length === 6 && ui.acct?.why !== 'delete') accountForm(); return; } if (e.target.dataset.cy && ui.cy) { ui.cy[e.target.dataset.cy] = e.target.value; return; } if (e.target.dataset.feed !== undefined) { ui.feed.m = e.target.value; return; } const bk = e.target.dataset.dob; if (bk) { ui.dob = { ...(ui.dob || Q.splitDob(state.dob, state.birthday)), [bk]: e.target.value }; return; } const nt = e.target.dataset.note; if (nt) { if (e.target.value.trim()) state.notes[nt] = e.target.value.slice(0, 200); else delete state.notes[nt]; return save(); } if (e.target.dataset.jot !== undefined) { const en = state.active?.entries[state.active.cur]; if (!en) return; if (e.target.value.trim()) en.note = e.target.value; else delete en.note; return save(); } const an = e.target.dataset.actnote; if (an) { const l = state.actNotes[an] ||= {}; if (e.target.value.trim()) l[e.target.dataset.d] = e.target.value; else delete l[e.target.dataset.d]; return save(); } if (ui.setup && e.target.dataset.own) { ui.setup.build[+e.target.dataset.own].name = e.target.value; keepDraft(); return; } if (e.target.dataset.mf) { ui.mf[e.target.dataset.mf] = e.target.value; return; } if (e.target.id === 'other') { ui.other.text = e.target.value; $('#pv').innerHTML = Q.preview(ui.other.kind, ui.other.text, state.look); return; } if (ui.setup && e.target.dataset.q) { ui.setup[e.target.dataset.q] = e.target.value; keepDraft(); } if (e.target.id === 'w') showPlates(); if (e.target.id === 'note') { state.active.note = e.target.value; save(); } });
document.addEventListener('click', e => { const el = e.target.closest('summary')?.parentElement; if (el?.dataset.keep) ui.open = { ...ui.open, [el.dataset.keep]: !el.open }; });
document.addEventListener('focusin', e => { if (e.target.id === 'w' || e.target.id === 'r') e.target.select(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { if (remindT) remindNow(); if (Cloud.account()?.waiting) Cloud.sync(false); return; }
  wake(); tick(); Cloud.sync(); pair(); remindSoon(); setTimeout(offerCheck, 2000);
  if (ui.seen !== today()) { ui.seen = today(); if (!state.active && !ui.setup) { ui.day = today(); render(); } }
});

// The same app can be open in Chrome and from the home screen. Pick up the other one's changes rather than overwrite them.
window.addEventListener('storage', e => { if (e.key === KEY || e.key === null) location.reload(); });
window.addEventListener('storage', e => { if (e.key === 'workout-coach:cloud') { Cloud.load(); if (!ui.acct) render(); } });
window.addEventListener('storage', e => { if (e.key === CYCLE) { cycLoad(); if (!ui.setup && !ui.acct && ui.tab !== 'cycle') render(); } });
window.addEventListener('online', () => { Cloud.sync(); pair(); artFailed = false; pickArt(); });
window.addEventListener('hashchange', () => { takeLink(); offerMate(); });
if (left && !state.onboarded && !Cloud.account() && navigator.onLine) location.replace(HOME + location.search + location.hash); // new here: start at the new address
localStorage.removeItem('workout-coach:art'); // the old setting for the look
takeMove(); takeMail(); takeCode(); takeLink();
if (location.hash === '#waiting') { history.replaceState(null, '', location.pathname); openWait(); }
navigator.serviceWorker?.addEventListener('message', e => { if (e.data === 'waiting') openWait(); });
await Promise.race([pickArt(), new Promise(done => setTimeout(done, 1500))]); // so the app opens in its own look, but never waits long
await readNews(); drawn = true; render(); offerMate(); Cloud.sync().then(() => pair()); remindNow(); setTimeout(askNotify, 2500); setTimeout(offerCheck, 4000);
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const ready = async w => { await readNews(true); ui.update = w; upBar(); if (locked()) render(); };
    reg.getNotifications?.({ tag: 'update' }).then(l => l.forEach(n => n.close())).catch(() => {}); // they are here now
    // Phones keep apps open for days, so look for a new version on coming back, on getting a signal and every ten minutes.
    let last = Date.now(), away;
    const shown = () => document.visibilityState === 'visible';
    const look = () => { if (shown() && Date.now() - last > 60000) { last = Date.now(); reg.update().catch(() => {}); } };
    // It installs itself only once the app has been out of sight for a bit. With someone looking, the bar waits for them, so there is time to read what is new.
    const calm = () => !state.active && !ui.setup && !ui.acct && !$('#dlg').open && !['party', 'game', 'scene'].some(id => !$(`#${id}`).hidden) && !(Date.now() - ui.picking < 600000) && !ui.feed?.m && ui.tab !== 'check'
      && ![...document.querySelectorAll('#app input, #app textarea')].some(x => x === document.activeElement || (x.type !== 'checkbox' && x.value !== x.defaultValue));
    const quietly = () => { if (ui.update && calm() && !shown()) ui.update.postMessage('update'); };
    const got = ready, watch = w => { const check = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) got(w); }; w?.addEventListener('statechange', check); if (w) check(); };
    document.addEventListener('visibilitychange', () => { clearTimeout(away); if (shown()) look(); else away = setTimeout(quietly, 20000); });
    window.addEventListener('online', look); setInterval(look, 600000);
    if (reg.waiting && had) got(reg.waiting);
    watch(reg.installing); // the phone may have found it before this line ran
    reg.addEventListener('updatefound', () => watch(reg.installing));
  }).catch(() => {});
  let once; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
}
