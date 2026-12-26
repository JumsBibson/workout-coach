// Works out what someone typed. Runs on the phone, so it is keyword matching: longest match wins, small typos are forgiven.
const ACT = { // pose: [flags, words]. h = counts as hard training for food, l = tiring for the legs
  football: ['hl', 'football,soccer,futsal,five a side,5 a side,footy'], cricket: ['h', 'cricket,baseball,softball,rounders'], running: ['hl', 'running,run,jogging,jog,sprinting,sprints,athletics,marathon,parkrun,triathlon,track,orienteering,treadmill,tag'],
  cycling: ['hl', 'cycling,cycle,biking,bike,bmx,spinning,spin class,peloton'], swimming: ['h', 'swimming,swim,water polo,aqua aerobics,aquafit,diving,snorkelling,scuba'],
  tennis: ['hl', 'tennis,badminton,squash,padel,pickleball,racquetball,racketball,table tennis,ping pong'], basketball: ['hl', 'basketball,netball,korfball'], boxing: ['h', 'boxing,boxercise,sparring,punching'],
  golf: ['', 'golf,mini golf,crazy golf,croquet'], hiking: ['l', 'hiking,hike,rambling,trekking,hill walking,mountaineering,rucking'], yoga: ['', 'yoga,stretching,stretch,tai chi,meditation,mobility,barre,qigong'], teaser: ['', 'pilates,reformer'],
  dance: ['hl', 'dancing,dance,ballet,zumba,salsa,ballroom,hip hop,street dance,breakdancing,breaking,tap,jazzercise,aerobics,cheerleading,line dancing,pole dancing'],
  kick: ['hl', 'martial arts,karate,kick boxing,taekwondo,kickboxing,muay thai,thai boxing,mma,kung fu,judo,jiu jitsu,bjj,wrestling,krav maga,aikido,capoeira,self defence,grappling'],
  climb: ['h', 'climbing,climb,bouldering,boulder,rock climbing,abseiling'], skateboard: ['l', 'skateboarding,skateboard,longboarding,scootering,scooter'],
  glide: ['hl', 'ice skating,skating,skate,roller skating,rollerblading,roller derby,inline skating,figure skating,speed skating'], ski: ['hl', 'skiing,ski,snowboarding,snowboard,cross country skiing,sledging'],
  row: ['h', 'rowing,row,kayaking,kayak,canoeing,canoe,rafting,dragon boat,rowing machine'], ride: ['', 'horse riding,horse,horseback,equestrian,dressage,show jumping,pony,polo'],
  volley: ['h', 'volleyball,beach volleyball,handball'], stick: ['hl', 'hockey,field hockey,ice hockey,lacrosse,hurling,shinty,floorball,camogie'], surf: ['h', 'surfing,surf,paddleboarding,paddle board,paddle boarding,sup,wakeboarding,windsurfing,kitesurfing,water skiing,bodyboarding,sailing'],
  bowl: ['', 'bowling,bowls,ten pin bowling,boules,petanque,curling'], toss: ['hl', 'rugby,rugby league,touch rugby,tag rugby,american football,nfl,flag football,afl,aussie rules,australian football,gaelic football,frisbee,ultimate frisbee,dodgeball,disc golf,shot put,discus,javelin,darts'],
  fish: ['', 'fishing,angling,fly fishing'], dig: ['', 'gardening,garden,allotment,digging,landscaping'], walk: ['', 'walking,walk,dog walking,power walking,nordic walking,steps'],
  handstand: ['h', 'gymnastics,gymnastic,handstand,acrobatics,parkour,free running,freerunning,tumbling,circus'], hula: ['', 'hula hoop,hula hooping,hooping,hula'], archery: ['', 'archery,bow and arrow,shooting'], sword: ['hl', 'fencing,sword fighting,kendo,hema,larp'],
  tramp: ['hl', 'trampolining,trampoline,rebounding,bouncing'], skip: ['hl', 'skipping,jump rope,skipping rope,double dutch'], gym: ['h', 'gym,gym session,gym class,workout,work out,working out,lifting,lifting weights,weights,weight training,strength training,resistance training,personal training,f45'], ohp: ['h', 'crossfit,weightlifting,weight lifting,powerlifting,olympic lifting,strongman,bodypump,hyrox,kettlebells,kettlebell'],
  pullup: ['h', 'calisthenics,pull ups,street workout'], pushup: ['h', 'push ups,press ups,bootcamp,circuits,circuit training,hiit,burpees,military fitness'],
};
const HURT = { // area: words
  k: 'knee,knees,acl,mcl,pcl,meniscus,patella,patellar,kneecap,runners knee,jumpers knee,osgood,quad,quads,quadriceps,thigh',
  b: 'back,lower back,spine,spinal,disc,disk,slipped disc,herniated disc,sciatica,lumbar,scoliosis,si joint,sacroiliac,tailbone,coccyx',
  s: 'shoulder,shoulders,rotator cuff,rotator,labrum,frozen shoulder,collarbone,collar bone,clavicle,ac joint,impingement,shoulder blade,pec,pecs,chest muscle,chest strain,armpit',
  e: 'elbow,elbows,tennis elbow,golfers elbow,golfer elbow,bicep,biceps,tricep,triceps,forearm,forearms,arm,arms,epicondylitis',
  w: 'wrist,wrists,hand,hands,finger,fingers,thumb,thumbs,carpal tunnel,carpal,knuckle,knuckles,de quervain,rsi',
  n: 'neck,whiplash,trap,traps,trapezius,cervical,trapped nerve in neck', h: 'hip,hips,groin,hamstring,hamstrings,glute,glutes,buttock,adductor,abductor,hip flexor,piriformis,pelvis,it band',
  a: 'ankle,ankles,foot,feet,achilles,plantar fasciitis,plantar,heel,toe,toes,shin,shins,shin splints,calf,calves,bunion,arch',
  c: 'hernia,stomach,tummy,belly,abdominal,abdomen,abs,ab strain,rib,ribs,oblique,obliques,side strain,diastasis,c section,caesarean',
};
const DOCTOR = 'heart,cardiac,angina,chest pain,chest pains,blood pressure,hypertension,stroke,pregnant,pregnancy,postpartum,birth,c section,caesarean,surgery,operation,operated,replacement,broken,break,broke,fracture,fractured,concussion,head injury,torn,tear,rupture,ruptured,dislocated,dislocation,epilepsy,seizures,asthma,diabetes,diabetic,dizzy,dizziness,fainting,cancer,osteoporosis,arthritis,hernia,slipped disc,herniated disc,numb,numbness,tingling,copd,blood clot,dvt,aneurysm'.split(',');

const norm = t => ` ${String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;
function near(a, b) { // one letter wrong, missing, extra, or two swapped
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
// How well a keyword fits: its length if found as whole words, a bit less if misspelt, 0 if not there.
function fit(text, word) {
  if (text.includes(` ${word} `)) return word.length;
  if (word.length < 5) return 0;
  const n = word.split(' ').length, t = text.trim().split(' ');
  for (let i = 0; i + n <= t.length; i++) { const w = t.slice(i, i + n).join(' '); if (w[0] === word[0] && near(w, word)) return word.length - .5; }
  return 0;
}
export function matchActivity(text) {
  const t = norm(text); let best = null, top = 0;
  for (const [pose, [flags, words]] of Object.entries(ACT)) for (const w of words.split(',')) { const f = fit(t, w); if (f > top) { top = f; best = { pose, hard: flags.includes('h'), legs: flags.includes('l') }; } }
  return best;
}
// "broken hand", "sore left hip and knee": every area mentioned. A longer phrase uses up its words, so "tennis elbow" or "shoulder blade" isn't read twice.
export function matchInjury(text) {
  let t = norm(text); const doctor = DOCTOR.some(w => fit(t, w)), areas = new Set();
  const all = Object.entries(HURT).flatMap(([a, l]) => l.split(',').map(w => [a, w])).sort((x, y) => y[1].length - x[1].length);
  for (const [a, w] of all) if (fit(t, w)) { areas.add(a); t = t.replace(` ${w} `, ' '); }
  return { areas: [...areas], doctor };
}
