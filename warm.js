// The five-minute warm-up before each workout: get moving, loosen the joints the session uses, then rehearse its movements.
// The lighter sets before the first two lifts are separate (warmups in coach.js). Never logged, no EXP.
// pose: the picture. avoid: sore areas that rule it out, using the letters in SORE. needs: equipment, as in KIT.
const M = (pose, name, amount, tip, avoid = '', needs = []) => ({ pose, name, amount, tip, avoid, needs });
export const WARM = {
  walk: M('stroll', 'Walk or march', '2 minutes', 'Brisk enough to feel warmer, easy enough to talk'),
  jacks: M('jacks', 'Jumping jacks', '1 minute', 'Land softly. Step side to side if you’d rather not jump', 'kbsha'),
  arms: M('hooray', 'Arm raises', '10 slow', 'Reach forward and overhead, then lower. Go only as high as feels easy', 's'),
  blades: M('flex', 'Shoulder blade squeezes', '10', 'Elbows bent and out to the sides. Pull them back, hold for a second', 's'),
  turns: M('guard', 'Torso turns', '8 each side', 'Turn your chest slowly from side to side. Keep your hips still', 'bc'),
  apart: M('pull-apart', 'Band pull-aparts', '12', 'Light band. Pull it to your chest and squeeze', 's', ['bands']),
  pushups: M('inc-pushup', 'Raised push-ups', '8 easy', 'Hands on a bench or wall. Stop well before it gets hard', 'wse'),
  swings: M('kick', 'Leg swings', '10 each leg', 'Hold on to something. Swing forward and back, a little higher each time', 'hb'),
  bridge: M('glute-bridge', 'Glute bridges', '10', 'Squeeze at the top for a second'),
  squats: M('bw-squat', 'Bodyweight squats', '8 slow', 'Go a little deeper each rep', 'k'),
  lunges: M('bw-lunge', 'Lunges', '5 each leg', 'Short, slow steps. Hold on to something if you wobble', 'kha'),
  heels: M('bw-calf', 'Heel raises', '12', 'All the way up, then slowly down', 'a'),
  bug: M('dead-bug', 'Dead bugs', '6 each side', 'Lower back flat on the floor. Move slowly'),
};
// Best first. The first four that suit the person follow the walk.
const LOWER = 'swings bridge squats lunges heels bug', UPPER = 'arms blades apart pushups turns bug';
const FOR = {
  upperA: UPPER, upperB: 'arms apart blades turns pushups bug', push: 'arms blades pushups turns apart bug', pull: 'arms apart blades turns bug bridge',
  lowerA: LOWER, lowerB: 'bridge swings lunges squats heels bug', legs: LOWER,
  fullA: 'arms bridge squats blades swings pushups bug', fullB: 'swings arms bridge blades lunges turns bug', fullC: 'arms squats bridge pushups blades swings bug',
};
export function warmupFor(workout, kit, sore = []) {
  const ok = id => WARM[id].needs.every(k => kit.has(k)) && ![...WARM[id].avoid].some(a => sore.includes(a));
  const list = [...new Set([...FOR[workout].split(' '), 'bridge', 'bug'])].filter(ok).slice(0, 4);
  // Without equipment there is often no room to walk, so jumping jacks top up the start.
  return [...(kit.size || !ok('jacks') ? ['walk'] : ['walk', 'jacks']), ...list].map(id => ({ id, ...WARM[id] }));
}

// The cool-down after the last set: slow down, stretch what the session trained, then breathe. Never logged, no EXP.
export const COOL = {
  walk: M('stroll', 'Easy walk', '2 minutes', 'Slower and slower, until your breathing settles'),
  quad: M('st-quad', 'Front of thigh', '30 seconds each leg', 'Hold on to something. Pull your heel towards your bottom, knees close together', 'kha'),
  ham: M('st-ham', 'Back of thigh', '30 seconds', 'Sit with your legs out and reach for your toes. Bend your knees a little if it’s tight', 'hb'),
  hip: M('st-hip', 'Front of hip', '30 seconds each side', 'Back knee on something soft. Squeeze your bottom and lean forward a little', 'kh'),
  calf: M('st-calf', 'Calves', '30 seconds each leg', 'Hands on a wall. Back leg straight, heel pressed into the floor', 'aw'),
  chest: M('st-chest', 'Chest', '30 seconds each side', 'Hand on a wall behind you, then turn slowly away from it', 'swe'),
  cross: M('st-cross', 'Back of shoulder', '30 seconds each side', 'Bring one arm across your chest and hold it there with the other', 's'),
  side: M('st-side', 'Side of your back', '30 seconds each side', 'One arm overhead, then lean to the other side. Keep your hips still', 'sbc'),
  child: M('st-child', 'Child’s pose', '30 seconds', 'Sit back towards your heels and reach your hands forward', 'ksha'),
  knees: M('st-knees', 'Knees to chest', '30 seconds', 'Lie on your back and hug your knees in gently', 'khb'),
  breathe: M('st-breathe', 'Slow breathing', '1 minute', 'In through your nose, then a longer breath out'),
};
const LEGS = 'quad ham hip calf knees', PUSHED = 'chest cross side child', PULLED = 'side child cross chest', WHOLE = 'quad ham chest side hip child';
const AFTER = { upperA: PUSHED, upperB: PULLED, push: PUSHED, pull: PULLED, lowerA: LEGS, lowerB: 'ham hip quad calf knees', legs: LEGS, fullA: WHOLE, fullB: 'ham hip side cross quad child', fullC: WHOLE };
export function cooldownFor(workout, sore = []) {
  const ok = id => ![...COOL[id].avoid].some(a => sore.includes(a));
  return ['walk', ...[...new Set([...AFTER[workout].split(' '), 'child', 'knees', 'ham', 'cross', 'calf'])].filter(ok).slice(0, 4), 'breathe'].map(id => ({ id, ...COOL[id] }));
}
