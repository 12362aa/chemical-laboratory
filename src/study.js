import {escapeHTML, chemHTML} from './labs/kit.js';
import {pointsFor, scoreStudy} from './study-model.js';

const nf = new Intl.NumberFormat('ar-EG', {maximumFractionDigits: 2});
const text = value => escapeHTML(String(value ?? ''));
const rich = value => chemHTML(String(value ?? ''));
const asArray = value => Array.isArray(value) ? value : value == null ? [] : [value];
const storageRead = key => {try {return JSON.parse(localStorage.getItem(key)) || {};} catch {return {};}};

export function mountStudy(host, questions = [], options = {}) {
  const list = Array.isArray(questions) ? questions : [];
  const key = `chemical-lab:study:${options.key || 'practice'}`;
  const saved = storageRead(key);
  const answers = saved.answers && typeof saved.answers === 'object' ? saved.answers : {};
  const isExam = Boolean(options.exam);
  const ids = list.map((q, index) => String(q.id || `${options.key || 'question'}-${index}`));
  const mcqs = list.filter(q => q.type === 'mcq');
  const writtens = list.filter(q => q.type !== 'mcq');
  const maxMcq = mcqs.reduce((n, q) => n + pointsFor(q), 0);
  const maxWritten = writtens.reduce((n, q) => n + pointsFor(q), 0);
  let interval = null;
  let closed = false;
  let clock = saved.clock && typeof saved.clock === 'object' ? saved.clock : null;
  let timerEnabled = typeof saved.timerEnabled === 'boolean' ? saved.timerEnabled : Boolean(clock);
  let storageWarned = false;
  let scoreVisible = false;

  const save = () => {
    try {localStorage.setItem(key, JSON.stringify({answers, clock, timerEnabled}));}
    catch {
      if (!storageWarned) {
        storageWarned = true;
        const notice = host.querySelector('.study-storage');
        if (notice) {notice.hidden = false; notice.textContent = 'التخزين المحلي غير متاح؛ ستظل إجاباتك هنا حتى تغادر الصفحة.';}
      }
    }
  };

  if (!list.length) {
    host.innerHTML = '<p class="status-card">لم تُحمّل أسئلة هذا الجزء بعد. لا توجد درجة يمكن حسابها حاليًا.</p>';
    return () => {};
  }

  host.innerHTML = `<div class="study-topline"><p>${nf.format(list.length)} سؤالًا · <span>${nf.format(mcqs.length)} اختيارًا و${nf.format(writtens.length)} بإجابة مكتوبة</span></p><p>${nf.format(maxMcq + maxWritten)} درجة تدريبية</p></div>
    <p class="study-disclaimer">أسئلة أصلية للتعلّم والتدريب؛ الأزمنة والدرجات إعدادات الموقع، وليست مواصفة رسمية للامتحان. تُصحّح الاختيارات آليًا، وتراجع الإجابة المكتوبة بنفسك باستخدام نموذج الإجابة ونقاط التصحيح.</p>
    <p class="study-storage status-card" role="status" hidden></p>
    ${isExam ? `<div class="exam-tools"><div><label class="timer-option"><input type="checkbox" data-timer-enabled ${timerEnabled ? 'checked' : ''}> استخدم المؤقت الاختياري</label><p class="muted">المدة المقترحة ${nf.format(Number(options.durationMinutes) || 45)} دقيقة؛ يمكنك التوقف والاستكمال.</p></div><div class="timer-controls" ${timerEnabled ? '' : 'hidden'}><output data-timer-readout aria-label="الوقت المتبقي"></output><button type="button" class="secondary" data-timer-toggle>ابدأ الوقت</button></div><button type="button" class="secondary" data-print>اطبع الورقة</button></div>` : ''}
    <div class="question-list">${list.map((q, index) => {
      const id = ids[index]; const answer = answers[id] || {};
      const optionsMarkup = q.type === 'mcq' ? `<fieldset><legend class="sr-only">اختيارات السؤال ${nf.format(index + 1)}</legend>${asArray(q.options).map((choice, choiceIndex) => `<label class="answer-option"><input type="radio" name="choice-${index}" value="${choiceIndex}" data-question-index="${index}" ${Number(answer.choice) === choiceIndex && answer.choice !== undefined ? 'checked' : ''}><span class="option-letter" aria-hidden="true">${['أ', 'ب', 'ج', 'د', 'هـ'][choiceIndex] || nf.format(choiceIndex + 1)}</span><span>${rich(choice)}</span></label>`).join('')}</fieldset><button type="button" class="secondary check-answer" data-check="${index}">تحقّق من إجابتي</button><div class="answer-feedback" data-feedback="${index}" role="status" hidden></div>` : `<label class="sr-only" for="written-${index}">إجابتك عن السؤال ${nf.format(index + 1)}</label><textarea id="written-${index}" rows="4" data-written="${index}" placeholder="اكتب فكرتك أو المعادلات وخطوات الحل…">${text(answer.written || '')}</textarea><button type="button" class="secondary" data-model="${index}" aria-expanded="false" aria-controls="model-${index}">اعرض نموذج الإجابة</button><div class="model-answer" id="model-${index}" hidden><h4>قارن إجابتك بالنموذج</h4>${asArray(q.modelAnswer || q.answer || '').map(p => `<p>${rich(p)}</p>`).join('')}${asArray(q.markingPoints).length ? `<fieldset class="self-marking"><legend>نقاط التصحيح — حدّد ما حققته بنفسك</legend>${asArray(q.markingPoints).map((point, pointIndex) => `<label><input type="checkbox" data-self-mark="${index}" value="${pointIndex}" ${asArray(answer.marked).includes(pointIndex) ? 'checked' : ''}><span>${rich(typeof point === 'object' ? point.text || point.description || '' : point)}</span></label>`).join('')}</fieldset>` : '<p class="muted">راجع صحة الفكرة والخطوات والمعادلات مع النموذج؛ لا تُمنح درجة آلية لهذه الإجابة.</p>'}</div>`;
      return `<article class="question-card" data-question-card="${index}"><header><span class="question-number">${nf.format(index + 1)}</span><span class="question-kind">${q.type === 'mcq' ? 'اختيار من متعدد' : 'إجابة مكتوبة'}</span><span class="question-marks">${nf.format(pointsFor(q))} ${pointsFor(q) === 1 ? 'درجة' : 'درجات'}</span></header><h3>${rich(q.prompt || q.question || '')}</h3>${q.context ? `<p>${rich(q.context)}</p>` : ''}${optionsMarkup}</article>`;
    }).join('')}</div>
    <div class="study-finish"><button type="button" class="primary" data-grade>صحّح الاختيارات واعرض الحصيلة</button><button type="button" class="secondary" data-new-attempt>ابدأ محاولة جديدة</button><div class="study-score" data-score role="status" aria-live="polite"></div><p class="muted">تُحفظ إجاباتك على هذا المتصفح عند إتاحة التخزين المحلي. سجلّك خاص بالجهاز، ولا يُرسل إلى خادم.</p></div>`;

  const checkOne = index => {
    const q = list[index]; if (!q || q.type !== 'mcq') return;
    const answer = answers[ids[index]] || {};
    const feedback = host.querySelector(`[data-feedback="${index}"]`);
    const card = host.querySelector(`[data-question-card="${index}"]`);
    feedback.hidden = false;
    if (answer.choice === undefined) {
      feedback.className = 'answer-feedback pending'; feedback.textContent = 'اختَر إجابة أولًا، ثم قارن تفسيرك بالحل.'; return;
    }
    const correctIndex = Number.isInteger(q.answer) ? q.answer : asArray(q.options).indexOf(q.answer);
    if (correctIndex < 0 || correctIndex >= asArray(q.options).length) {
      feedback.className = 'answer-feedback pending'; feedback.textContent = 'تعذر التحقق من مفتاح الإجابة لهذا السؤال؛ لا تُحتسب درجة آلية له.'; return;
    }
    const correct = Number(answer.choice) === correctIndex;
    card.dataset.correct = String(correct);
    feedback.className = `answer-feedback ${correct ? 'correct' : 'incorrect'}`;
    feedback.innerHTML = `<strong>${correct ? 'إجابة صحيحة.' : 'راجع الفكرة مرة أخرى.'}</strong>${correct ? '' : `<p>الإجابة الصحيحة: ${rich(q.options[correctIndex])}</p>`}<p>${rich(q.explanation || '')}</p>`;
    answer.checked = true; answers[ids[index]] = answer; save();
  };

  const updateScore = () => {
    const {score, attempted, selfScore} = scoreStudy(list.map((q,i) => ({...q,id:ids[i]})),answers);
    const el = host.querySelector('[data-score]');
    el.innerHTML = `<strong>الاختيارات: ${nf.format(score)} / ${nf.format(maxMcq)}</strong><span>أجبت عن ${nf.format(attempted)} من ${nf.format(mcqs.length)}.</span>${maxWritten ? `<span>المكتوب: ${nf.format(selfScore)} / ${nf.format(maxWritten)} حسب العلامات التي حددتها لنفسك، وليس تصحيحًا آليًا.</span>` : ''}`;
  };

  const duration = Math.max(1, Number(options.durationMinutes) || 45) * 60;
  const remaining = () => !clock ? duration : clock.running ? Math.max(0, Math.ceil((clock.deadline - Date.now()) / 1000)) : Math.max(0, Number(clock.remaining) || 0);
  const paintClock = () => {
    const output = host.querySelector('[data-timer-readout]'); if (!output) return;
    const seconds = remaining(); const minutes = Math.floor(seconds / 60);
    output.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
    output.dir = 'ltr';
    const button = host.querySelector('[data-timer-toggle]');
    button.textContent = clock?.running ? 'أوقف الوقت' : seconds === 0 ? 'ابدأ مدة جديدة' : clock ? 'استكمل الوقت' : 'ابدأ الوقت';
    if (clock?.running && seconds === 0) {
      clock = {...clock, running: false, remaining: 0}; save();
      host.querySelector('[data-score]').textContent = 'انتهى الوقت الاختياري. إجاباتك محفوظة؛ يمكنك مراجعتها وتصحيح الاختيارات.';
      button.textContent = 'ابدأ مدة جديدة';
    }
  };

  const onInput = event => {
    const target = event.target;
    if (target.matches('[data-written]')) {
      const index = Number(target.dataset.written); const id = ids[index];
      answers[id] = {...answers[id], written: target.value}; save();
    }
  };
  const onChange = event => {
    const target = event.target;
    if (target.matches('[data-question-index]')) {
      const index = Number(target.dataset.questionIndex); const id = ids[index];
      answers[id] = {...answers[id], choice: Number(target.value), checked: false}; save();
      const card = host.querySelector(`[data-question-card="${index}"]`); delete card.dataset.correct;
      host.querySelector(`[data-feedback="${index}"]`).hidden = true;
      if (scoreVisible) updateScore();
    }
    if (target.matches('[data-self-mark]')) {
      const index = Number(target.dataset.selfMark); const id = ids[index];
      const marked = [...host.querySelectorAll(`[data-self-mark="${index}"]:checked`)].map(input => Number(input.value));
      answers[id] = {...answers[id], marked}; save();
      if (scoreVisible) updateScore();
    }
    if (target.matches('[data-timer-enabled]')) {
      timerEnabled = target.checked;
      host.querySelector('.timer-controls').hidden = !target.checked;
      if (!target.checked && clock) clock = {...clock, remaining: remaining(), running: false};
      save();
      paintClock();
    }
  };
  const onClick = event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.hasAttribute('data-check')) checkOne(Number(button.dataset.check));
    if (button.hasAttribute('data-model')) {
      const panel = host.querySelector(`#model-${button.dataset.model}`); panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden)); button.textContent = panel.hidden ? 'اعرض نموذج الإجابة' : 'أخفِ نموذج الإجابة';
    }
    if (button.hasAttribute('data-grade')) {scoreVisible = true; list.forEach((q, i) => {if (q.type === 'mcq') checkOne(i);}); updateScore();}
    if (button.hasAttribute('data-new-attempt') && window.confirm('تبدأ محاولة جديدة لهذا الجزء؟ ستُمسح إجاباته وعلامات التصحيح الذاتي والمؤقت المحفوظ لهذا الجزء فقط.')) {
      for (const id of ids) delete answers[id];
      host.querySelectorAll('input[type="radio"],input[data-self-mark]').forEach(input => {input.checked = false;});
      host.querySelectorAll('textarea').forEach(input => {input.value = '';});
      host.querySelectorAll('[data-feedback],.model-answer').forEach(panel => {panel.hidden = true;});
      host.querySelectorAll('[data-question-card]').forEach(card => {delete card.dataset.correct;});
      host.querySelectorAll('[data-model]').forEach(control => {control.setAttribute('aria-expanded','false');control.textContent = 'اعرض نموذج الإجابة';});
      host.querySelector('[data-score]').textContent = 'بدأت محاولة جديدة.';
      scoreVisible = false;
      clock = null; timerEnabled = false;
      const timerOption = host.querySelector('[data-timer-enabled]');
      if (timerOption) {timerOption.checked = false;host.querySelector('.timer-controls').hidden = true;}
      save();paintClock();
    }
    if (button.hasAttribute('data-print')) window.print();
    if (button.hasAttribute('data-timer-toggle')) {
      const seconds = remaining();
      clock = clock?.running ? {remaining: seconds, running: false} : {remaining: seconds || duration, running: true, deadline: Date.now() + (seconds || duration) * 1000};
      save(); paintClock();
    }
  };
  host.addEventListener('input', onInput); host.addEventListener('change', onChange); host.addEventListener('click', onClick);
  if (isExam) {paintClock(); interval = setInterval(() => {if (!closed) paintClock();}, 1000);}
  list.forEach((q, i) => {if (q.type === 'mcq' && answers[ids[i]]?.checked) checkOne(i);});
  return () => {closed = true; clearInterval(interval); host.removeEventListener('input', onInput); host.removeEventListener('change', onChange); host.removeEventListener('click', onClick);};
}
