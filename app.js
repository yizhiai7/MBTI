let quizState = { level: 'basic', current: 0, answers: [], scores: {} };
let currentResult = null;

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

function startQuiz(level) {
  quizState = { level, current: 0, answers: [], scores: initScores() };
  showPage('page-quiz');
  loadQuestion();
}

function getQuestions() {
  if (quizState.level === 'basic') return questionsBasic;
  if (quizState.level === 'advanced') return questionsBasic.concat(questionsExtraAdvanced);
  return questionsBasic.concat(questionsExtraAdvanced).concat(questionsExtraFull);
}

function loadQuestion() {
  const qs = getQuestions();
  const q = qs[quizState.current];
  const pct = ((quizState.current + 1) / qs.length) * 100;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('question-counter').textContent = `${String(quizState.current + 1).padStart(2, '0')} / ${qs.length}`;
  document.getElementById('question-text').textContent = q.t;
  const container = document.getElementById('options-container');
  container.innerHTML = '';
  q.o.forEach((opt, idx) => {
    const div = document.createElement('div');
    div.className = 'option-card fade-in' + (quizState.answers[quizState.current] === idx ? ' selected' : '');
    div.textContent = opt.t;
    div.style.animationDelay = (idx * 0.08) + 's';
    div.onclick = () => selectOption(idx);
    container.appendChild(div);
  });
}

function selectOption(idx) {
  const qs = getQuestions();
  const q = qs[quizState.current];
  if (quizState.answers[quizState.current] !== undefined) {
    const oldOpt = q.o[quizState.answers[quizState.current]];
    for (let k in oldOpt.s) quizState.scores[k] -= oldOpt.s[k];
  }
  quizState.answers[quizState.current] = idx;
  const newOpt = q.o[idx];
  for (let k in newOpt.s) quizState.scores[k] = (quizState.scores[k] || 0) + newOpt.s[k];
  document.querySelectorAll('.option-card').forEach((el, i) => el.classList.toggle('selected', i === idx));
  setTimeout(() => {
    if (quizState.current < qs.length - 1) { quizState.current++; loadQuestion(); }
    else finishQuiz();
  }, 300);
}

function nextQuestion() {
  if (quizState.answers[quizState.current] === undefined) return;
  const qs = getQuestions();
  if (quizState.current < qs.length - 1) { quizState.current++; loadQuestion(); }
  else finishQuiz();
}

function prevQuestion() {
  if (quizState.current > 0) { quizState.current--; loadQuestion(); }
}

function finishQuiz() {
  const s = quizState.scores;
  const mbti = calculateMBTI(s);
  const cognitive = getCognitiveFunctions(s);
  const atData = calculateAT(s);
  const ennea = quizState.level !== 'basic' ? calculateEnneagram(s) : null;
  const bigFive = quizState.level === 'full' ? calculateBigFive(s) : null;
  const attachment = quizState.level === 'full' ? calculateAttachment(s) : null;
  const synthesis = getSynthesisWord(mbti);
  const advices = getAdvice(mbti, atData.type, cognitive, ennea, attachment);

  currentResult = { level: quizState.level, mbti, at: atData.type, atPct: atData.pct, cognitive, ennea, bigFive, attachment, synthesis, scores: s, answers: quizState.answers, advices };

  // 保存到 localStorage
  const history = JSON.parse(localStorage.getItem('selfmap_history') || '[]');
  history.unshift({ id: 'res_' + Date.now(), created_at: new Date().toISOString(), mbti, at_type: atData.type, synthesis, cognitive });
  localStorage.setItem('selfmap_history', JSON.stringify(history.slice(0, 50)));

  renderResult();
  showPage('page-result');
}

function renderResult() {
  if (!currentResult) return;
  const r = currentResult;
  const dom = r.cognitive[0].name;
  const aux = r.cognitive[1].name;
  const inf = r.cognitive[7].name;

  document.getElementById('result-mbti').textContent = r.mbti + '-' + r.at;
  let sub = [];
  if (r.ennea) sub.push(`${r.ennea.core}w${r.ennea.wing} · Tritype ${r.ennea.tritype}`);
  if (r.bigFive) sub.push(`大五: O${r.bigFive.O} C${r.bigFive.C} E${r.bigFive.E} A${r.bigFive.A} N${r.bigFive.N}`);
  if (r.attachment) sub.push(`依恋: ${r.attachment === 'secure' ? '安全' : r.attachment === 'anxious' ? '焦虑' : r.attachment === 'avoidant' ? '回避' : '恐惧'}型`);
  document.getElementById('result-subtypes').textContent = sub.join(' · ');
  document.getElementById('synthesis-word').textContent = r.synthesis;
  document.getElementById('synthesis-desc').innerHTML = `你的主导功能<strong style="color:#A78BFA">${dom}</strong>让你${getFuncDesc(dom)}，辅助功能<strong style="color:#A78BFA">${aux}</strong>让你${getFuncDesc(aux)}。但你的劣势功能<strong style="color:#F472B6">${inf}</strong>常常是阴影区——${getInfDesc(inf)}。${r.at === 'T' ? '<br><br>作为<strong style="color:#F472B6">Turbulent（动荡型）</strong>，你比同类型更敏感、更追求完美。' : ''}`;

  drawRadar(r.cognitive);

  const dims = document.getElementById('cognitive-dims');
  dims.innerHTML = '';
  r.cognitive.forEach(c => {
    const max = r.cognitive[0].val || 1;
    const pct = (c.val / max) * 100;
    dims.innerHTML += `<div class="bg-surface/60 rounded-xl p-3 border border-primary/10"><div class="text-text-muted text-xs">${c.name}</div><div class="text-lg font-bold">${c.val}分</div><div class="h-1 bg-white/10 rounded-full mt-1 overflow-hidden"><div class="h-full rounded-full transition-all duration-1000" style="width:${pct}%;background:${c.color}"></div></div></div>`;
  });

  const extra = document.getElementById('extra-results');
  extra.innerHTML = '';
  if (r.bigFive) {
    extra.innerHTML += `<div class="neu-card p-5 mt-4"><h3 class="text-primary font-bold text-sm mb-3">大五人格 (OCEAN)</h3><div class="grid grid-cols-5 gap-2">${[{k:'O',l:'开放性',c:'#A78BFA'},{k:'C',l:'尽责性',c:'#10B981'},{k:'E',l:'外向性',c:'#FBBF24'},{k:'A',l:'宜人性',c:'#F472B6'},{k:'N',l:'神经质',c:'#EF4444'}].map(({k,l,c}) => `<div class="bg-surface/60 rounded-xl p-2 border border-primary/10 text-center"><div class="text-text-muted text-xs">${l}</div><div class="text-lg font-bold">${r.bigFive[k]}%</div><div class="h-1 bg-white/10 rounded-full mt-1 overflow-hidden"><div class="h-full rounded-full" style="width:${r.bigFive[k]}%;background:${c}"></div></div></div>`).join('')}</div></div>`;
  }
  if (r.attachment) {
    extra.innerHTML += `<div class="neu-card p-5 mt-4"><h3 class="text-primary font-bold text-sm mb-2">依恋类型</h3><div class="text-lg font-bold">${r.attachment === 'secure' ? '安全型' : r.attachment === 'anxious' ? '焦虑型' : r.attachment === 'avoidant' ? '回避型' : '恐惧型'}</div><div class="text-text-muted text-sm mt-1">${getAttachmentDesc(r.attachment)}</div></div>`;
  }

  const list = document.getElementById('advice-list');
  list.innerHTML = '';
  r.advices.forEach(a => {
    list.innerHTML += `<div class="bg-surface/60 rounded-xl p-3 border-l-4 border-primary"><strong class="text-primary text-sm block mb-1">${a.title}</strong><span class="text-text-muted text-xs">${a.desc}</span></div>`;
  });
}

function drawRadar(cognitive) {
  const canvas = document.getElementById('radarCanvas');
  const ctx = canvas.getContext('2d');
  const size = 320, center = size / 2, radius = 110;
  const labels = ['Ne', 'Ni', 'Se', 'Si', 'Te', 'Ti', 'Fe', 'Fi'];
  const valMap = {}; cognitive.forEach(c => valMap[c.name] = c.val);
  const maxVal = Math.max(...cognitive.map(c => c.val)) || 1;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(167,139,250,0.15)'; ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath();
    for (let j = 0; j < 8; j++) { const angle = (Math.PI * 2 / 8) * j - Math.PI / 2; const r = (radius / 4) * i; const x = center + Math.cos(angle) * r; const y = center + Math.sin(angle) * r; if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.closePath(); ctx.stroke();
  }
  for (let j = 0; j < 8; j++) { const angle = (Math.PI * 2 / 8) * j - Math.PI / 2; ctx.beginPath(); ctx.moveTo(center, center); ctx.lineTo(center + Math.cos(angle) * radius, center + Math.sin(angle) * radius); ctx.stroke(); }

  ctx.beginPath();
  for (let j = 0; j < 8; j++) { const angle = (Math.PI * 2 / 8) * j - Math.PI / 2; const val = valMap[labels[j]] || 0; const r = (val / maxVal) * radius; const x = center + Math.cos(angle) * r; const y = center + Math.sin(angle) * r; if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.closePath(); ctx.fillStyle = 'rgba(167,139,250,0.2)'; ctx.fill(); ctx.strokeStyle = '#A78BFA'; ctx.lineWidth = 2.5; ctx.stroke();

  ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#E2E8F0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let j = 0; j < 8; j++) { const angle = (Math.PI * 2 / 8) * j - Math.PI / 2; ctx.fillText(labels[j], center + Math.cos(angle) * (radius + 22), center + Math.sin(angle) * (radius + 22)); }
  for (let j = 0; j < 8; j++) { const angle = (Math.PI * 2 / 8) * j - Math.PI / 2; const val = valMap[labels[j]] || 0; const r = (val / maxVal) * radius; ctx.beginPath(); ctx.arc(center + Math.cos(angle) * r, center + Math.sin(angle) * r, 3, 0, Math.PI * 2); ctx.fillStyle = '#F472B6'; ctx.fill(); }
}

function generateShareImage() {
  const el = document.getElementById('page-result');
  html2canvas(el, { backgroundColor: '#0F172A', scale: 2, useCORS: true }).then(canvas => {
    const container = document.getElementById('share-image-container');
    container.innerHTML = '';
    const img = document.createElement('img');
    img.src = canvas.toDataURL('image/png');
    img.style.maxWidth = '100%';
    img.style.borderRadius = '12px';
    container.appendChild(img);
    document.getElementById('share-overlay').style.display = 'flex';
  });
}

function showHoroscope() {
  if (!currentResult) return;
  const mbti = currentResult.mbti;
  const zodiac = prompt('请输入你的星座（如：天蝎）：');
  if (!zodiac) return;

  const h = generateHoroscope(mbti, zodiac);
  const s = h.scores;
  const a = h.advice;
  const content = document.getElementById('horoscope-content');
  content.innerHTML = `
    <div class="text-center mb-4"><div class="text-2xl font-bold">${mbti} × ${zodiac}</div></div>
    <div class="grid grid-cols-2 gap-2 mb-4">
      <div class="bg-primary/10 rounded-xl p-3 text-center"><div class="text-xs text-text-muted">能量</div><div class="text-xl font-bold text-primary">${s.energy}</div></div>
      <div class="bg-accent/10 rounded-xl p-3 text-center"><div class="text-xs text-text-muted">感情</div><div class="text-xl font-bold text-accent">${s.love}</div></div>
      <div class="bg-warning/10 rounded-xl p-3 text-center"><div class="text-xs text-text-muted">事业</div><div class="text-xl font-bold text-warning">${s.career}</div></div>
      <div class="bg-success/10 rounded-xl p-3 text-center"><div class="text-xs text-text-muted">健康</div><div class="text-xl font-bold text-success">${s.health}</div></div>
    </div>
    <div class="space-y-3">
      <div class="bg-surface/60 rounded-xl p-4 border border-primary/10"><div class="text-primary text-sm font-bold mb-1">本周建议</div><div class="text-text-muted text-sm">${a.element}</div></div>
      <div class="bg-surface/60 rounded-xl p-4 border border-primary/10"><div class="text-primary text-sm font-bold mb-1">MBTI专属</div><div class="text-text-muted text-sm">${a.mbti}</div></div>
      <div class="bg-surface/60 rounded-xl p-4 border border-primary/10"><div class="text-primary text-sm font-bold mb-1">星座指引</div><div class="text-text-muted text-sm">${a.zodiac}</div></div>
      <div class="grid grid-cols-2 gap-2">
        <div class="bg-primary/10 rounded-xl p-3 text-center"><div class="text-xs text-text-muted">幸运日</div><div class="text-sm font-bold">${a.lucky_day}</div></div>
        <div class="bg-primary/10 rounded-xl p-3 text-center"><div class="text-xs text-text-muted">幸运色</div><div class="text-sm font-bold" style="color:${a.lucky_color}">${a.lucky_color_name}</div></div>
      </div>
    </div>
  `;
  showPage('page-horoscope');
}

function showHistory() {
  showPage('page-history');
  const list = document.getElementById('history-list');
  const history = JSON.parse(localStorage.getItem('selfmap_history') || '[]');
  if (history.length === 0) { list.innerHTML = '<div class="text-center text-text-muted py-8">暂无历史记录</div>'; return; }
  list.innerHTML = '';
  history.forEach(item => {
    list.innerHTML += `<div class="neu-card p-4 cursor-pointer" onclick="loadHistory('${item.id}')"><div class="text-3xl font-black gradient-text">${item.mbti}-${item.at_type}</div><div class="text-text-muted text-xs mt-1">${new Date(item.created_at).toLocaleString('zh-CN')}</div></div>`;
  });
}

function loadHistory(id) {
  const history = JSON.parse(localStorage.getItem('selfmap_history') || '[]');
  const item = history.find(h => h.id === id);
  if (!item) return;
  alert('历史结果：' + item.mbti + '-' + item.at_type + '\n\n（详细功能请重新测试）');
}

function restart() { showPage('page-home'); }
