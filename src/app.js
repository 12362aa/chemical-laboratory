import {chapters, lessons, curriculumErrors} from './data/curriculum.js';
import {escapeHTML, chemHTML} from './labs/kit.js';
import {mountStudy} from './study.js';
import {chemistryHeroArt} from './identity.js';
import {mountLabAudio} from './lab-audio.js';

const main = document.getElementById('main-content');
const nf = new Intl.NumberFormat('ar-EG');
const text = value => escapeHTML(String(value ?? ''));
const rich = value => chemHTML(String(value ?? ''));
const arr = value => Array.isArray(value) ? value : value == null ? [] : [value];
const bookURL = 'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry3/Term1/StudentBook/Chemistry_Arabic_Sec3.pdf';
const accents = ['#9a6236', '#28796e', '#726d3b', '#386f8b', '#8d526a'];
const symbols = ['Fe', 'Ag', '⇌', 'e⁻', 'C'];
let generation = 0;
let cleanups = [];
let labExpanded = false;
let firstRender = true;

function readLocal(key, fallback) {try {const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback;} catch {return fallback;}}
function writeLocal(key, value) {try {localStorage.setItem(key, JSON.stringify(value)); return true;} catch {return false;}}
function completedSet() {const ids = readLocal('chemical-lab:reviewed', []); return new Set(Array.isArray(ids) ? ids.filter(x => typeof x === 'string') : []);}
function chapterAccent(chapter) {return /^#[\da-f]{3,8}$/i.test(chapter.accent || '') ? chapter.accent : accents[(Number(chapter.id) - 1) % accents.length];}
function pageRange(pages) {const p = arr(pages); return p.length ? p.length === 1 || p[0] === p[1] ? nf.format(p[0]) : `${nf.format(p[0])}–${nf.format(p.at(-1))}` : '';}
function paragraphs(value) {return arr(value).map(p => `<p>${rich(p)}</p>`).join('');}
function conditions(value) {return arr(value).join(' · ');}

function equations(items = []) {
  return arr(items).map(item => {
    const value = typeof item === 'string' ? {equation: item} : item || {};
    return `<div class="equation-card"><div class="chemical-equation" dir="ltr">${rich(value.equation || '')}</div>${value.conditions ? `<p class="reaction-conditions"><span>الشروط:</span> ${rich(conditions(value.conditions))}</p>` : ''}${value.explanation ? paragraphs(value.explanation) : ''}</div>`;
  }).join('');
}

function examples(items = []) {
  return arr(items).map((example, index) => `<article class="worked-example"><div class="example-kicker">تطبيق محلول ${nf.format(index + 1)}</div><h3>${rich(example.question || example.title || '')}</h3>${arr(example.steps).length ? `<ol>${arr(example.steps).map(step => `<li>${rich(step)}</li>`).join('')}</ol>` : ''}<div class="example-answer"><strong>النتيجة والتفسير</strong>${paragraphs(example.answer || '')}</div></article>`).join('');
}

function breadcrumbs(chapter, current) {
  return `<nav class="breadcrumbs" aria-label="مسار الصفحة"><a href="#home">الأبواب الخمسة</a>${chapter ? `<span aria-hidden="true">/</span><a href="#chapter-${text(chapter.id)}">${text(chapter.title)}</a>` : ''}${current ? `<span aria-hidden="true">/</span><span aria-current="page">${text(current)}</span>` : ''}</nav>`;
}

function chapterLinks(chapter, active = '') {
  return `<nav class="chapter-jump" aria-label="دروس ${text(chapter.title)}"><a href="#chapter-${text(chapter.id)}" ${active === 'chapter' ? 'aria-current="page"' : ''}>خريطة الباب</a>${chapter.lessons.map((lesson, i) => `<a href="#lesson-${text(lesson.id)}" ${active === lesson.id ? 'aria-current="page"' : ''}><span>${nf.format(i + 1)}</span>${text(lesson.title)}</a>`).join('')}<a href="#review-${text(chapter.id)}" ${active === 'review' ? 'aria-current="page"' : ''}>المراجعة</a><a href="#exam-${text(chapter.id)}" ${active === 'exam' ? 'aria-current="page"' : ''}>ورقة التدريب</a></nav>`;
}

function sourceBox(chapter, lesson) {
  const p = lesson?.printedPages || chapter.printedPages;
  const pdf = arr(lesson?.pdfPages)[0];
  return `<aside class="source-box"><span class="eyebrow">مرجع هذا الجزء</span><p>كتاب الكيمياء الرسمي ٢٠٢٦ / ٢٠٢٧${pageRange(p) ? ` · الصفحات المطبوعة ${pageRange(p)}` : ''}. الشرح والرسوم والأسئلة هنا معاد إعدادها للموقع.</p><a href="${bookURL}${Number.isInteger(Number(pdf)) && Number(pdf) > 0 ? `#page=${Number(pdf)}` : ''}" target="_blank" rel="noopener noreferrer">افتح المرجع الرسمي <span aria-hidden="true">↗</span></a></aside>`;
}

function homePage() {
  const completed = completedSet();
  const reviewed = lessons.filter(({lesson}) => completed.has(lesson.id)).length;
  main.innerHTML = `<div class="home-page"><section class="hero chemical-hero"><div class="hero-copy"><p class="eyebrow"><span class="tiny-dot"></span> كيمياء الصف الثالث الثانوي · ٢٠٢٦ / ٢٠٢٧</p><h1>شوف المادة.<br><em>وافهم التفاعل.</em></h1><p class="hero-description">من قطرة الكاشف إلى حركة الأيونات وتركيب الجزيء: تعامل مع أدوات التجربة، وابحث عن الدليل، ثم اربط ما لاحظته بالتفسير الكيميائي.</p><div class="hero-actions"><a class="primary" href="#films">▶ أفلام الكيمياء</a>${chapters[0]?.lessons[0] ? `<a class="primary" href="#lesson-${text(chapters[0].lessons[0].id)}">ابدأ أول تجربة <span aria-hidden="true">←</span></a>` : '<a class="primary" href="#course-map">استكشف مساحة التعلّم</a>'}<a class="text-link" href="#practice">اختبر فهمك <span aria-hidden="true">↗</span></a></div><div class="hero-topics" aria-label="مسارات المعمل"><span>كشوف ورواسب</span><span>اتزان وخلايا</span><span>جزيئات وتفاعلات</span></div><p class="hero-footnote">محاكاة تعليمية تفاعلية · شرح وتدريب · مراجع الصفحات واضحة</p></div>${chemistryHeroArt()}</section>
    <section class="learning-ribbon" aria-label="طريقة التعلّم"><div><span>01</span><strong>توقّع</strong><p>كوّن تفسيرًا قبل التجربة.</p></div><div><span>02</span><strong>جرّب ولاحظ</strong><p>غيّر عاملًا وتابع أثره.</p></div><div><span>03</span><strong>فسّر وطبّق</strong><p>اربط المشهد بالمعادلة والمسألة.</p></div></section>
    <section id="course-map" class="course-section"><header class="section-heading"><div><p class="eyebrow">أبواب المعمل</p><h2>خمسة أبواب.<br>صورة واحدة أوضح للكيمياء.</h2></div><p>اختر بابًا، أو استكمل من آخر فكرة. كل درس يجمع التجربة والتفسير والتطبيق.</p></header>
    ${curriculumErrors.length ? `<div class="status-card incomplete-content" role="status"><strong>بعض وحدات المحتوى لم تُحمّل.</strong><p>هذه حالة تحميل أو دمج وليست قائمة منهج مكتملة. الأبواب غير المتاحة: ${curriculumErrors.map(e => nf.format(e.chapter)).join('، ')}. أعد تحميل الصفحة بعد اكتمال الملفات.</p><button type="button" class="secondary" data-reload>أعد تحميل المحتوى</button></div>` : ''}
    <div class="chapter-grid">${chapters.map(chapter => {
      const n = chapter.lessons.filter(lesson => completed.has(lesson.id)).length;
      return `<a class="chapter-card" href="#chapter-${text(chapter.id)}" style="--chapter-accent:${chapterAccent(chapter)}"><div class="chapter-card-top"><span class="chapter-number">الباب ${nf.format(chapter.id)}</span><span class="element-tile" aria-hidden="true"><small>${String(chapter.id).padStart(2, '0')}</small>${text(symbols[Number(chapter.id) - 1] || '◇')}</span></div><h3>${text(chapter.title)}</h3><p>${rich(chapter.subtitle || '')}</p><div class="chapter-card-bottom"><span>${nf.format(chapter.lessons.length)} درسًا</span><span class="card-arrow" aria-hidden="true">↗</span></div><div class="chapter-progress"><span style="width:${chapter.lessons.length ? n / chapter.lessons.length * 100 : 0}%"></span></div><span class="sr-only">سجلت مراجعة ${nf.format(n)} من ${nf.format(chapter.lessons.length)} دروس.</span></a>`;
    }).join('')}</div></section>
    <section class="personal-progress"><div><p class="eyebrow">رحلتك على هذا الجهاز</p><h2>الفهم خطوة… ورا خطوة.</h2><p>علّم الدرس بعد مراجعته؛ العلامة تذكير شخصي، وليست اختبارًا لمستوى فهمك.</p></div><div class="progress-figure"><strong>${nf.format(reviewed)}<small> / ${nf.format(lessons.length)}</small></strong><span>دروس سجلت مراجعتها</span><progress max="${lessons.length || 1}" value="${reviewed}" aria-label="الدروس التي سجلت مراجعتها"></progress></div></section>
    <aside class="simulation-note"><strong>داخل المعمل الرقمي</strong><p>الأجهزة والمشاهد نماذج تعليمية. الحركة قد تكون مبطأة، والجسيمات رمزية حيث يوضح المعمل ذلك. التجارب الكيميائية المادية تُجرى في معمل مجهز وبإشراف متخصص؛ المحاكاة ليست إرشادًا لتجربتها في المنزل.</p></aside></div>`;
}

function chapterPage(chapter) {
  const completed = completedSet();
  main.innerHTML = `<div class="content-page" style="--chapter-accent:${chapterAccent(chapter)}">${breadcrumbs(chapter)}<header class="chapter-heading"><div><p class="eyebrow">الباب ${nf.format(chapter.id)} · ${nf.format(chapter.lessons.length)} درسًا</p><h1>${text(chapter.title)}</h1><p>${rich(chapter.subtitle || '')}</p></div><span class="heading-symbol" aria-hidden="true">${text(symbols[Number(chapter.id) - 1] || '◇')}</span></header><div class="chapter-tools"><a class="primary" href="#film-${chapter.id}">▶ فيلم الباب</a>${chapter.lessons[0] ? `<a class="primary" href="#lesson-${text(chapter.lessons[0].id)}">ادخل أول معمل <span aria-hidden="true">←</span></a>` : ''}<a class="secondary" href="#review-${text(chapter.id)}">مراجعة الباب</a><a class="secondary" href="#exam-${text(chapter.id)}">ورقة تدريب مستقلة</a></div><section aria-labelledby="lessons-title"><div class="section-heading compact"><div><p class="eyebrow">خريطة الباب</p><h2 id="lessons-title">من الفكرة إلى التجربة</h2></div><span class="muted">الترتيب مقترح؛ يمكنك فتح أي درس.</span></div><div class="lesson-grid">${chapter.lessons.map((lesson, i) => `<a class="lesson-card" href="#lesson-${text(lesson.id)}"><span class="lesson-order">${String(i + 1).padStart(2, '0')}</span><div><h3>${text(lesson.title)}</h3><p>${rich(lesson.lab?.description || lesson.intro || '')}</p><span class="lesson-meta">${lesson.lab ? 'معمل وتفسير وتدريب' : 'شرح وتطبيق وتدريب'}${completed.has(lesson.id) ? ' · سجلت مراجعته ✓' : ''}</span></div><span class="card-arrow" aria-hidden="true">←</span></a>`).join('')}</div></section>${sourceBox(chapter)}</div>`;
}

async function lessonPage(chapter, lesson, ownGeneration) {
  const i = lessons.findIndex(item => item.lesson.id === lesson.id);
  const prev = lessons[i - 1]; const next = lessons[i + 1];
  const reviewed = completedSet().has(lesson.id);
  main.innerHTML = `<article class="content-page lesson-page" style="--chapter-accent:${chapterAccent(chapter)}">${breadcrumbs(chapter, lesson.title)}<header class="lesson-heading"><p class="eyebrow">الباب ${nf.format(chapter.id)} · تجربة وتفسير</p><h1>${text(lesson.title)}</h1><p>${rich(lesson.intro || '')}</p><div class="lesson-heading-meta"><a class="primary" href="#film-${lesson.id}">▶ شاهد الدرس</a>${pageRange(lesson.printedPages) ? `<span>من الكتاب · ص${pageRange(lesson.printedPages)}</span>` : ''}<button type="button" class="review-toggle" data-review-lesson="${text(lesson.id)}" aria-pressed="${reviewed}">${reviewed ? '✓ سجلت مراجعة الدرس' : 'سجّل أنني راجعت الدرس'}</button></div></header>${chapterLinks(chapter, lesson.id)}
    <section class="lab-card" aria-labelledby="lab-title"><header class="lab-card-heading"><div><p class="eyebrow"><span class="live-dot" aria-hidden="true"></span> منضدة التجربة</p><h2 id="lab-title">${text(lesson.lab?.title || lesson.title)}</h2></div><button type="button" class="secondary" data-expand-lab aria-expanded="false">وسّع مساحة المعمل <span aria-hidden="true">⤢</span></button></header>${lesson.lab?.description ? `<p class="lab-intro">${rich(lesson.lab.description)}</p>` : ''}<div id="lesson-lab" class="lesson-lab"><p class="lab-loading" role="status">نجهّز أجهزة التجربة…</p></div></section>
    <div class="lesson-body"><section class="explanation-section" aria-labelledby="explanation-title"><p class="eyebrow">افهم ما لاحظته</p><h2 id="explanation-title">ما تفسير اللي حصل؟</h2>${paragraphs(lesson.explanation)}${equations(lesson.equations)}</section>${arr(lesson.workedExamples).length ? `<section aria-labelledby="applications-title"><p class="eyebrow">حوّل الفهم إلى حل</p><h2 id="applications-title">تطبيقات محلولة</h2>${examples(lesson.workedExamples)}</section>` : ''}<section class="misconceptions" aria-labelledby="mistakes-title"><div class="section-icon" aria-hidden="true">!</div><div><h2 id="mistakes-title">خلي بالك من الفرق</h2><ul>${arr(lesson.misconceptions).map(item => `<li>${rich(item)}</li>`).join('')}</ul></div></section><section aria-labelledby="lesson-practice-title"><p class="eyebrow">دورك أنت</p><h2 id="lesson-practice-title">جرّب فهمك</h2><div id="lesson-study"></div></section><section class="lesson-summary" aria-labelledby="summary-title"><p class="eyebrow">ورقة صغيرة قبل ما تمشي</p><h2 id="summary-title">خلاصة الدرس</h2><ul>${arr(lesson.summary).map(item => `<li>${rich(item)}</li>`).join('')}</ul></section></div>${sourceBox(chapter, lesson)}<nav class="lesson-pagination" aria-label="الدرس السابق والتالي">${prev ? `<a href="#lesson-${text(prev.lesson.id)}"><span>الدرس السابق</span><strong>→ ${text(prev.lesson.title)}</strong></a>` : '<span></span>'}${next ? `<a href="#lesson-${text(next.lesson.id)}"><span>الدرس التالي</span><strong>${text(next.lesson.title)} ←</strong></a>` : `<a href="#review-${text(chapter.id)}"><span>أكملت دروس الباب</span><strong>انتقل إلى المراجعة ←</strong></a>`}</nav></article>`;
  cleanups.push(mountStudy(document.getElementById('lesson-study'), lesson.questions, {key: `lesson-${lesson.id}`}));
  const labHost = document.getElementById('lesson-lab');
  if (!lesson.lab) {labHost.innerHTML = '<p class="status-card">لم تُربط تجربة لهذا الدرس بعد؛ لا تُعرض بيانات تجريبية غير موثقة.</p>'; return;}
  try {
    const module = await import(`./labs/chapter${Number(chapter.id)}.js`);
    if (generation !== ownGeneration) return;
    if (typeof module.mountLab !== 'function') throw new Error('Lab export unavailable');
    labHost.replaceChildren();
    const cleanup = await module.mountLab(labHost, lesson);
    if (generation !== ownGeneration) {if (typeof cleanup === 'function') cleanup(); return;}
    let disposeAudio = () => {};
    try {disposeAudio = mountLabAudio(labHost, {lesson, chapter});}
    catch { /* Optional audio must not hide a working apparatus. */ }
    cleanups.push(() => {
      try {disposeAudio();}
      finally {if (typeof cleanup === 'function') cleanup();}
    });
    mountLabViewTools(labHost);
  } catch {
    if (generation === ownGeneration) labHost.innerHTML = '<div class="status-card lab-error" role="status"><strong>لم يكتمل تحميل المعمل.</strong><p>تأكد من الاتصال ومن اكتمال ملفات هذه التجربة، ثم أعد تحميل الصفحة. الشرح المتاح لا يعني أن المعمل اشتغل بنجاح.</p><button type="button" class="secondary" data-reload>أعد تحميل التجربة</button></div>';
  }
}

function mountLabViewTools(host) {
  const viewport = host.querySelector('.lab-viewport');
  if (!viewport) return;
  viewport.id = 'lab-device-view'; viewport.tabIndex = 0;
  if (!viewport.hasAttribute('role')) viewport.setAttribute('role', 'region');
  if (!viewport.hasAttribute('aria-label')) viewport.setAttribute('aria-label', 'رسم جهاز التجربة');
  const tools = document.createElement('div'); tools.className = 'lab-view-tools';
  tools.innerHTML = '<button type="button" class="secondary" data-magnify-lab aria-pressed="false" aria-controls="lab-device-view">كبّر تفاصيل الجهاز</button><span data-magnify-hint hidden>اسحب داخل الرسم أفقيًا ورأسيًا. بلوحة المفاتيح: ركّز الرسم ثم استخدم <bdi dir="ltr">Shift</bdi> مع الأسهم.</span>';
  viewport.before(tools);
  const pan = event => {
    if (!host.closest('.lab-card')?.classList.contains('is-magnified') || !event.shiftKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault(); event.stopImmediatePropagation();
    viewport.scrollBy({left:event.key === 'ArrowRight' ? 100 : event.key === 'ArrowLeft' ? -100 : 0, top:event.key === 'ArrowDown' ? 100 : event.key === 'ArrowUp' ? -100 : 0, behavior:'auto'});
  };
  viewport.addEventListener('keydown', pan, true);
  cleanups.push(() => viewport.removeEventListener('keydown', pan, true));
}

function reviewPage(chapter) {
  const review = chapter.review || {};
  main.innerHTML = `<article class="content-page review-page" style="--chapter-accent:${chapterAccent(chapter)}">${breadcrumbs(chapter, 'مراجعة الباب')}<header class="lesson-heading"><p class="eyebrow">اربط الأفكار ببعضها</p><h1>مراجعة ${text(chapter.title)}</h1>${paragraphs(review.intro || '')}</header>${chapterLinks(chapter, 'review')}<div class="review-topic-grid">${arr(review.topics).map((topic, i) => `<section class="review-topic"><span class="review-topic-number">${String(i + 1).padStart(2, '0')}</span><h2>${text(topic.title)}</h2>${paragraphs(topic.explanation)}${equations(topic.equations)}${examples(topic.workedExamples)}</section>`).join('')}</div><section class="review-practice"><p class="eyebrow">تدريب يجمع مهارات الباب</p><h2>تأكد إن الصورة اكتملت</h2><div id="review-study"></div></section><div class="next-action"><div><h2>جاهز لورقة كاملة؟</h2><p>انقل الفهم من السؤال المنفرد إلى تدريب مترابط.</p></div><a class="primary" href="#exam-${text(chapter.id)}">افتح ورقة الباب ←</a></div>${sourceBox(chapter)}</article>`;
  cleanups.push(mountStudy(document.getElementById('review-study'), review.questions, {key: `review-${chapter.id}`}));
}

function examPage(chapter) {
  const exam = chapter.exam || {};
  main.innerHTML = `<article class="content-page exam-page" style="--chapter-accent:${chapterAccent(chapter)}">${breadcrumbs(chapter, 'ورقة تدريب مستقلة')}<header class="lesson-heading exam-heading"><p class="eyebrow">مساحة هادئة للتطبيق</p><h1>${text(exam.title || `ورقة تدريب — ${chapter.title}`)}</h1><p>تدريب من إعداد المعمل الكيميائي. اقرأ المعطيات وحدّد المطلوب، واكتب المعادلات والشروط وخطوات الحل.</p>${arr(exam.instructions).length ? `<ul class="exam-instructions">${exam.instructions.map(instruction => `<li>${rich(instruction)}</li>`).join('')}</ul>` : ''}</header>${chapterLinks(chapter, 'exam')}<div id="exam-study"></div>${sourceBox(chapter)}</article>`;
  cleanups.push(mountStudy(document.getElementById('exam-study'), exam.questions, {key: `exam-${chapter.id}`, exam: true, durationMinutes: exam.durationMinutes}));
}

function practicePage() {
  main.innerHTML = `<div class="content-page practice-page">${breadcrumbs(null, 'مساحة التدريب')}<header class="lesson-heading"><p class="eyebrow">تدرّب على قدر خطوتك</p><h1>خلّي السؤال يكشف لك الفكرة.</h1><p>اختر بابًا ونوع تدريب، ثم كوّن مجموعة أسئلة من الدروس الموجودة. راجع التفسير بعد كل محاولة.</p></header><form id="practice-builder" class="practice-builder"><div class="control-field"><label for="practice-chapter">الباب</label><select id="practice-chapter"><option value="all">كل الأبواب</option>${chapters.map(chapter => `<option value="${text(chapter.id)}">${text(chapter.title)}</option>`).join('')}</select></div><div class="control-field"><label for="practice-kind">نوع السؤال</label><select id="practice-kind"><option value="all">اختيار ومكتوب</option><option value="mcq">اختيار من متعدد</option><option value="written">إجابة مكتوبة</option></select></div><div class="control-field"><label for="practice-count">حجم المجموعة</label><select id="practice-count"><option value="6">٦ أسئلة</option><option value="10" selected>١٠ أسئلة</option><option value="20">٢٠ سؤالًا</option><option value="all">كل الأسئلة المطابقة</option></select></div><button type="submit" class="primary">كوّن تدريبك ←</button></form><p id="practice-availability" class="muted"></p><div id="practice-study"><div class="practice-empty"><span aria-hidden="true">?</span><h2>ما الباب اللي عايز تختبر فهمك فيه؟</h2><p>اضبط الاختيارات بالأعلى، ثم اضغط «كوّن تدريبك».</p></div></div></div>`;
  const form = document.getElementById('practice-builder');
  const availability = document.getElementById('practice-availability');
  let cleanStudy = () => {};
  const pool = () => {
    const chapterId = document.getElementById('practice-chapter').value; const kind = document.getElementById('practice-kind').value;
    return lessons.filter(item => chapterId === 'all' || String(item.chapter.id) === chapterId).flatMap(item => arr(item.lesson.questions).map((question, index) => ({...question, id: question.id || `${item.lesson.id}-q${index + 1}`}))).filter(question => kind === 'all' || question.type === kind);
  };
  const update = () => {availability.textContent = `${nf.format(pool().length)} سؤالًا متاحًا للاختيارات الحالية. يمكنك استكمال الإجابات المحفوظة إذا ظهر السؤال نفسه في مجموعة لاحقة.`;};
  const submit = event => {
    event.preventDefault(); const candidates = pool(); const count = document.getElementById('practice-count').value;
    for (let i = candidates.length - 1; i > 0; i--) {const j = Math.floor(Math.random() * (i + 1)); [candidates[i], candidates[j]] = [candidates[j], candidates[i]];}
    cleanStudy(); cleanStudy = mountStudy(document.getElementById('practice-study'), count === 'all' ? candidates : candidates.slice(0, Number(count)), {key: 'mixed-practice'});
    document.getElementById('practice-study').scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'});
  };
  form.addEventListener('submit', submit); form.addEventListener('change', update); update();
  cleanups.push(() => {cleanStudy(); form.removeEventListener('submit', submit); form.removeEventListener('change', update);});
}

function expandLab(expand) {
  const card = main.querySelector('.lab-card'); const button = main.querySelector('[data-expand-lab]');
  if (!card || !button) return;
  labExpanded = expand; card.classList.toggle('is-expanded', expand); document.body.classList.toggle('lab-is-open', expand);
  button.setAttribute('aria-expanded', String(expand)); button.innerHTML = expand ? 'ارجع إلى صفحة الدرس <span aria-hidden="true">⤡</span>' : 'وسّع مساحة المعمل <span aria-hidden="true">⤢</span>';
  if (expand) {card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); button.focus();}
  else {card.removeAttribute('role'); card.removeAttribute('aria-modal'); button.focus({preventScroll: true});}
  requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
}

async function renderRoute() {
  const ownGeneration = ++generation;
  cleanups.forEach(cleanup => {try {cleanup();} catch { /* Cleanup must not block navigation. */ }}); cleanups = [];
  labExpanded = false; document.body.classList.remove('lab-is-open');
  let route;
  try {route = decodeURIComponent(location.hash.slice(1) || 'home');} catch {route = 'invalid-route';}
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === route) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  let pageTitle = 'جرّب، لاحظ، افهم';
  if (route === 'home') homePage();
  else if (/^films$|^film-[1-5](?:-\d+(?:-\d+)?)?$/.test(route)) {
    pageTitle = 'أفلام الكيمياء';
    const [,n,l,shot] = route.split('-').map(Number);
    main.innerHTML='<div id="film-view" tabindex="-1" aria-label="قاعة أفلام الكيمياء"></div>';
    const {openCinema}=await import('./cinema/player.js');
    if(generation!==ownGeneration)return;
    const close=openCinema(main.firstElementChild,n,l,{read:readLocal,write:writeLocal},shot);
    if(close)cleanups.push(close);
  }
  else if (route === 'practice') {pageTitle = 'مساحة التدريب'; practicePage();}
  else if (route === 'course-map') {homePage(); requestAnimationFrame(() => document.getElementById('course-map')?.scrollIntoView());}
  else if (route.startsWith('lesson-')) {
    const item = lessons.find(entry => String(entry.lesson.id) === route.slice(7));
    if (item) {pageTitle = item.lesson.title; await lessonPage(item.chapter, item.lesson, ownGeneration);}
    else missingPage();
  } else {
    const match = route.match(/^(chapter|review|exam)-(\d+)$/);
    const chapter = match && chapters.find(item => Number(item.id) === Number(match[2]));
    if (!chapter) missingPage();
    else {pageTitle = chapter.title; if (match[1] === 'chapter') chapterPage(chapter); else if (match[1] === 'review') reviewPage(chapter); else examPage(chapter);}
  }
  if (generation !== ownGeneration) return;
  document.title = `${pageTitle} | المعمل الكيميائي`;
  if (!firstRender && route !== 'course-map') {window.scrollTo({top: 0, behavior: 'auto'}); const heading = main.querySelector('h1'); if (heading) {heading.tabIndex = -1; heading.focus({preventScroll: true});}}
  firstRender = false;
}

function missingPage() {main.innerHTML = `<section class="content-page missing-page"><p class="eyebrow">نرجع خطوة للخريطة</p><h1>الصفحة دي مش متاحة حاليًا.</h1><p>قد يكون الرابط غير صحيح، أو لم يكتمل تحميل ملف هذا الباب.</p><a class="primary" href="#home">افتح أبواب المعمل ←</a></section>`;}

main.addEventListener('click', event => {
  const reload = event.target.closest('[data-reload]'); if (reload) location.reload();
  const magnify = event.target.closest('[data-magnify-lab]');
  if (magnify) {
    const card = magnify.closest('.lab-card'); const enlarged = card.classList.toggle('is-magnified');
    magnify.setAttribute('aria-pressed', String(enlarged)); magnify.textContent = enlarged ? 'اعرض الجهاز كاملًا' : 'كبّر تفاصيل الجهاز';
    card.querySelector('[data-magnify-hint]').hidden = !enlarged;
    return;
  }
  const expand = event.target.closest('[data-expand-lab]'); if (expand) expandLab(!labExpanded);
  const review = event.target.closest('[data-review-lesson]');
  if (review) {
    const completed = completedSet(); const id = review.dataset.reviewLesson;
    if (completed.has(id)) completed.delete(id); else completed.add(id);
    const stored = writeLocal('chemical-lab:reviewed', [...completed]); const checked = completed.has(id);
    review.setAttribute('aria-pressed', String(checked)); review.textContent = checked ? '✓ سجلت مراجعة الدرس' : 'سجّل أنني راجعت الدرس';
    if (!stored) document.getElementById('app-notice').textContent = 'تم تغيير العلامة هنا، لكن التخزين المحلي غير متاح لحفظها بعد مغادرة الصفحة.';
  }
});

const themeToggle = document.getElementById('theme-toggle');
function paintThemeButton() {const dark = document.documentElement.dataset.theme === 'dark'; themeToggle.setAttribute('aria-pressed', String(dark)); themeToggle.setAttribute('aria-label', dark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'); document.querySelector('meta[name="theme-color"]').content = dark ? '#181524' : '#f5f3fa';}
themeToggle.addEventListener('click', () => {const dark = document.documentElement.dataset.theme === 'dark'; document.documentElement.dataset.theme = dark ? 'light' : 'dark'; try {localStorage.setItem('chemical-lab:theme', dark ? 'light' : 'dark');} catch { /* Theme still works without storage. */ } paintThemeButton();});
paintThemeButton();

const searchDialog = document.getElementById('search-dialog'); const searchInput = document.getElementById('site-search'); const searchResults = document.getElementById('search-results');
const normalize = value => String(value).normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').toLowerCase();
function search() {
  const query = normalize(searchInput.value.trim());
  if (!query) {searchResults.innerHTML = '<p class="muted">ابدأ بكتابة اسم درس أو مفهوم؛ البحث يشمل عناوين الدروس وملخصاتها.</p>'; return;}
  const found = lessons.filter(({chapter, lesson}) => normalize([chapter.title, lesson.title, lesson.intro, ...arr(lesson.summary)].join(' ')).includes(query)).slice(0, 30);
  searchResults.innerHTML = found.length ? `<p class="search-count">${nf.format(found.length)} نتيجة${found.length === 30 ? ' أولى' : ''}</p>${found.map(({chapter, lesson}) => `<a href="#lesson-${text(lesson.id)}"><span>${text(chapter.title)}</span><strong>${text(lesson.title)}</strong><small>${rich(lesson.intro || '')}</small></a>`).join('')}` : '<p class="status-card">مفيش نتيجة للاسم ده. جرّب كلمة أقصر أو افتح خريطة الأبواب.</p>';
}
document.getElementById('open-search').addEventListener('click', () => {if (!searchDialog.open) searchDialog.showModal(); search(); searchInput.focus();});
document.getElementById('close-search').addEventListener('click', () => searchDialog.close());
searchInput.addEventListener('input', search);
searchResults.addEventListener('click', event => {if (event.target.closest('a')) searchDialog.close();});
document.querySelector('.skip-link').addEventListener('click', event => {event.preventDefault(); main.focus(); main.scrollIntoView({block: 'start'});});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && searchDialog.open) {event.preventDefault(); searchDialog.close(); return;}
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest('input,textarea,select,[contenteditable="true"]')) {event.preventDefault(); if (!searchDialog.open) searchDialog.showModal(); search(); searchInput.focus();}
  if (labExpanded && event.key === 'Escape') {event.preventDefault(); expandLab(false);}
  if (labExpanded && event.key === 'Tab') {
    const focusable = [...main.querySelectorAll('.lab-card button:not([disabled]),.lab-card input:not([disabled]),.lab-card select:not([disabled]),.lab-card textarea:not([disabled]),.lab-card [tabindex="0"]')].filter(el => el.getClientRects().length);
    const first = focusable[0]; const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last?.focus();}
    else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first?.focus();}
  }
});
window.addEventListener('hashchange', renderRoute);
renderRoute();
