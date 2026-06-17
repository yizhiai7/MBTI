function initScores() {
  return {
    Ne:0, Ni:0, Se:0, Si:0, Te:0, Ti:0, Fe:0, Fi:0,
    E:0, I:0, S:0, N:0, T:0, F:0, J:0, P:0,
    A:0, T:0,
    t1:0,t2:0,t3:0,t4:0,t5:0,t6:0,t7:0,t8:0,t9:0,
    O:0, C:0, E:0, A:0, N:0,
    secure:0, anxious:0, avoidant:0, fearful:0
  };
}

function calculateMBTI(scores) {
  const ei = scores.E > scores.I ? 'E' : 'I';
  const sn = (scores.S + scores.Se + scores.Si) > (scores.N + scores.Ne + scores.Ni) ? 'S' : 'N';
  const tf = (scores.T + scores.Te + scores.Ti) > (scores.F + scores.Fe + scores.Fi) ? 'T' : 'F';
  const jp = scores.J > scores.P ? 'J' : 'P';
  return ei + sn + tf + jp;
}

function getCognitiveFunctions(scores) {
  const functions = [
    {name:'Ne', val:scores.Ne, color:'#A78BFA'},
    {name:'Ni', val:scores.Ni, color:'#6366F1'},
    {name:'Se', val:scores.Se, color:'#F97316'},
    {name:'Si', val:scores.Si, color:'#10B981'},
    {name:'Te', val:scores.Te, color:'#FBBF24'},
    {name:'Ti', val:scores.Ti, color:'#E2E8F0'},
    {name:'Fe', val:scores.Fe, color:'#F472B6'},
    {name:'Fi', val:scores.Fi, color:'#EF4444'}
  ];
  return functions.sort((a,b) => b.val - a.val);
}

function calculateAT(scores) {
  const total = scores.A + scores.T;
  if (total === 0) return { type: 'A', pct: 50 };
  const type = scores.A > scores.T ? 'A' : 'T';
  const pct = Math.round(Math.max(scores.A, scores.T) / total * 100);
  return { type, pct };
}

function calculateEnneagram(scores) {
  const types = [
    {n:1,v:scores.t1},{n:2,v:scores.t2},{n:3,v:scores.t3},{n:4,v:scores.t4},
    {n:5,v:scores.t5},{n:6,v:scores.t6},{n:7,v:scores.t7},{n:8,v:scores.t8},{n:9,v:scores.t9}
  ].sort((a,b) => b.v - a.v);
  const core = types[0].n;
  const possibleWings = [core-1, core+1].filter(x => x>=1 && x<=9);
  let wing = 0;
  for (let t of types) { if (possibleWings.includes(t.n)) { wing = t.n; break; } }
  const heart = [2,3,4].sort((a,b) => scores['t'+b] - scores['t'+a])[0];
  const head = [5,6,7].sort((a,b) => scores['t'+b] - scores['t'+a])[0];
  const gut = [1,8,9].sort((a,b) => scores['t'+b] - scores['t'+a])[0];
  return { core, wing, tritype: `${heart}-${head}-${gut}` };
}

function calculateBigFive(scores) {
  const total = (scores.O + scores.C + scores.E + scores.A + scores.N) || 1;
  return {
    O: Math.round(scores.O / total * 100),
    C: Math.round(scores.C / total * 100),
    E: Math.round(scores.E / total * 100),
    A: Math.round(scores.A / total * 100),
    N: Math.round(scores.N / total * 100)
  };
}

function calculateAttachment(scores) {
  const att = [
    {n:'secure', v:scores.secure},
    {n:'anxious', v:scores.anxious},
    {n:'avoidant', v:scores.avoidant},
    {n:'fearful', v:scores.fearful}
  ].sort((a,b) => b.v - a.v);
  return att[0].n;
}

function getSynthesisWord(mbti) {
  const map = {
    'ENFP':'受伤版的理想主义者','INFP':'沉默的燃烧者','ENTP':'孤独的辩论家','INTP':'深海观察者',
    'ENFJ':'疲惫的照亮者','INFJ':'破碎的罗盘','ENTJ':'铁腕下的潮汐','INTJ':'冰原上的火焰',
    'ESFP':'瞬间的收藏家','ISFP':'温柔的叛逆者','ESTP':'锋利的直觉','ISTP':'冷静的匠人',
    'ESFJ':'温暖的守望者','ISFJ':'安静的信使','ESTJ':'秩序的守护者','ISTJ':'沉默的基石'
  };
  return map[mbti] || '独特的灵魂';
}

function getFuncDesc(name) {
  const map = {
    'Ne':'对世界充满好奇，总能看到可能性','Ni':'洞察深层规律，相信直觉的指引',
    'Se':'活在当下，享受感官体验','Si':'珍视经验与传统，细节控',
    'Te':'追求效率，用逻辑组织世界','Ti':'构建内在逻辑，追求真理',
    'Fe':'敏感于他人情绪，维护和谐','Fi':'忠于内心价值观，情感真挚'
  };
  return map[name] || '拥有独特视角';
}

function getInfDesc(name) {
  const map = {
    'Ne':'害怕混乱，不敢拥抱可能性','Ni':'忽视直觉，困在表象中',
    'Se':'与身体失联，忽视当下感受','Si':'排斥经验，重复踩坑',
    'Te':'难以行动，被完美主义 paralysis','Ti':'逻辑混乱，被情绪带跑',
    'Fe':'在关系中冷漠，或过度讨好','Fi':'迷失自我，活在别人的期待里'
  };
  return map[name] || '需要被关注';
}

function getAdvice(mbti, at, cognitive, ennea, attach) {
  const dom = cognitive[0].name;
  const inf = cognitive[7].name;
  const advices = [];
  if (dom === 'Ne') advices.push({ title:'给Ne一个锚点', desc:'拿张纸，把脑中所有想法乱画成思维导图，不整理，只倾倒（10分钟）。' });
  if (dom === 'Ni') advices.push({ title:'给Ni一个出口', desc:'每天睡前写一句"今天我明白的一个道理"，哪怕很幼稚。' });
  if (dom === 'Se') advices.push({ title:'给Se一个边界', desc:'选一件今天摸到的最舒服的质感，专注感受10秒钟。' });
  if (dom === 'Si') advices.push({ title:'给Si一个变化', desc:'本周尝试一件"固定流程"之外的小事，比如换条路回宿舍。' });
  if (dom === 'Te') advices.push({ title:'给Te一个暂停', desc:'完成一件小事就好，不需要整个清单都打完勾。' });
  if (dom === 'Ti') advices.push({ title:'给Ti一个连接', desc:'把你的一个理论讲给一个朋友听，不需要TA听懂。' });
  if (dom === 'Fe') advices.push({ title:'给Fe一个边界', desc:'今天对一个人说"我现在需要独处"，不解释理由。' });
  if (dom === 'Fi') advices.push({ title:'给Fi一个表达', desc:'选一首本周专属BGM，在焦虑时单曲循环。' });
  if (inf === 'Si') advices.push({ title:'唤醒Si', desc:'每天睡前记录1件"今天摸到的具体质感"，重建你与物理世界的连接。' });
  if (inf === 'Se') advices.push({ title:'唤醒Se', desc:'去操场走一圈，不看手机，只注意风吹在皮肤上的感觉。' });
  if (inf === 'Fi') advices.push({ title:'唤醒Fi', desc:'问自己："如果不需要考虑任何人，我现在真正想做什么？"' });
  if (inf === 'Fe') advices.push({ title:'唤醒Fe', desc:'给一个重要的人发一句真诚的感谢，不需要对方回复。' });
  if (at === 'T') advices.push({ title:'给T型一个慈悲', desc:'把"我应该"换成"我可以"，允许今天只完成目标的60%。' });
  if (attach === 'anxious') advices.push({ title:'给焦虑一个暂停键', desc:'当想发消息确认对方是否爱你时，等15分钟，先做一件别的事。' });
  if (attach === 'avoidant') advices.push({ title:'给回避一个邀请', desc:'今天对一个人说"我今天需要陪伴"，哪怕只是线上。' });
  if (attach === 'fearful') advices.push({ title:'给恐惧一个命名', desc:'写下你此刻害怕的具体事情，给这个恐惧起个名字，比如"小黑"。' });
  return advices.slice(0, 3);
}

function getAttachmentDesc(type) {
  const descs = {
    secure: '你能在亲密关系中感到舒适，既能依赖他人，也能保持独立。',
    anxious: '你渴望亲密，但常常担心被抛弃，需要持续的回应来确认安全感。',
    avoidant: '你重视独立，亲密会让你感到束缚，习惯在关系中保持距离。',
    fearful: '你既渴望亲密又害怕受伤，在关系中容易陷入追逐与逃跑的循环。'
  };
  return descs[type] || '';
}

// 纯前端运势生成
function generateHoroscope(mbti, zodiac) {
  const mbtiElement = { 'INTJ':'水','INFJ':'水','ENTJ':'火','ENFJ':'火','INTP':'风','ENTP':'风','INFP':'水','ENFP':'火','ISTJ':'土','ISFJ':'土','ESTJ':'火','ESFJ':'土','ISTP':'土','ISFP':'水','ESTP':'火','ESFP':'火' };
  const element = mbtiElement[mbti] || '风';
  const energy = 60 + Math.floor(Math.random() * 35);
  const love = 50 + Math.floor(Math.random() * 40);
  const career = 55 + Math.floor(Math.random() * 35);
  const health = 50 + Math.floor(Math.random() * 40);
  const adviceTemplates = {
    '火': ['本周你的行动力爆棚，但记得在行动前深呼吸3秒，避免冲动决策。','适合发起新项目，但周三前后注意沟通方式。'],
    '土': ['本周适合整理和规划，把堆积的任务一个个完成。','周四前后可能有突发变动，保持灵活但不动摇核心目标。'],
    '风': ['本周灵感迸发，随身携带笔记本，随时记录闪现的想法。','社交运旺盛，周三可能遇到有趣的对话或合作机会。'],
    '水': ['本周情绪波动较大，允许自己脆弱，但不必沉溺。','适合深度对话，周五前后的一次深夜聊天可能改变关系。']
  };
  const mbtiAdvice = {
    'INTJ':'你的Ni可能告诉你"有什么不对劲"，不要忽视直觉，但也需要用Te验证。','INFJ':'Fe让你想照顾所有人，但本周请先检查自己的能量余额。',
    'INTP':'Ti的过度运转让你疲惫，本周允许自己"不知道"。','INFP':'Fi的深海需要浮出水面，找一个信任的人说出你的真实感受。',
    'ENTP':'Ne的爆炸期，把想法写下来，不要全部执行，选最重要的3个。','ENFP':'新的可能性让你兴奋，但记得完成一个项目再开始下一个。',
    'ENTJ':'Te的效率模式本周可能遇到阻力，用Fe软化你的表达方式。','ENFJ':'Fe的燃烧模式，本周练习说"我需要休息"。',
    'ISTJ':'Si的稳定是你的力量，但本周尝试一件计划外的小事。','ISFJ':'Si的记忆库让你怀旧，整理旧照片或联系一位老朋友。',
    'ESTJ':'Te的控制欲本周可能被挑战，练习"delegating"。','ESFJ':'Fe的照顾模式，本周问自己：我这样做是为了谁？',
    'ISTP':'Se的实用主义，本周尝试一个纯粹为了乐趣而非实用的活动。','ISFP':'Fi的审美雷达，用摄影或绘画捕捉本周的一个瞬间。',
    'ESTP':'Se的刺激需求，本周选一个有身体参与的活动，如攀岩或舞蹈。','ESFP':'Se的社交能量，但本周留一个晚上完全独处，不问任何人。'
  };
  const zodiacAdvice = {
    '白羊':'火星守护的你，本周需要找到合适的竞争对象，而不是和所有人较劲。','金牛':'金星让你渴望舒适，但本周的突破来自走出舒适区的一小步。',
    '双子':'水星加速了你的思维，本周选一本书深度阅读，而不是刷碎片信息。','巨蟹':'月亮让你的情绪潮汐明显，本周用日记追踪情绪，找到规律。',
    '狮子':'太阳需要舞台，本周找一个"被看见"的机会，哪怕是在小圈子里。','处女':'水星的精确让你挑剔，本周练习"足够好"而不是"完美"。',
    '天秤':'金星追求和谐，但本周需要做出一个选择，哪怕不完美。','天蝎':'冥王星的深度，本周和一个信任的人分享一个秘密，建立深层连接。',
    '射手':'木星的扩张，本周学一个新东西，哪怕只是看一部纪录片。','摩羯':'土星的纪律，本周允许自己休息一天，不做任何"有用"的事。',
    '水瓶':'天王星的突变，本周接受一个意外，把它变成机会。','双鱼':'海王星的模糊，本周练习设定一个清晰边界，哪怕只是对一个人。'
  };
  const elementAdvices = adviceTemplates[element] || adviceTemplates['风'];
  const days = ['周一','周二','周三','周四','周五','周六','周日'];
  const colors = ['#A78BFA','#F472B6','#10B981','#FBBF24','#6366F1','#EF4444','#3B82F6','#EC4899'];
  const luckyColor = colors[Math.floor(Math.random() * colors.length)];
  return {
    scores: { energy, love, career, health },
    advice: {
      element: elementAdvices[Math.floor(Math.random() * elementAdvices.length)],
      mbti: mbtiAdvice[mbti] || '相信你的主导功能，但也给劣势功能一些空间。',
      zodiac: zodiacAdvice[zodiac] || '关注你的守护星动向。',
      lucky_day: days[Math.floor(Math.random() * 7)],
      lucky_color: luckyColor,
      lucky_color_name: ['紫色','粉色','绿色','金色','靛蓝','红色','蓝色','玫红'][colors.indexOf(luckyColor)]
    }
  };
}
