import {readFile, readdir, access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {LAB_AUDIO_RECORDINGS,LAB_AUDIO_PROFILES} from '../src/lab-audio.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = message => errors.push(message);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const list = value => Array.isArray(value) ? value : [];
const bounds = {1:[5,28],2:[29,48],3:[49,74],4:[75,103],5:[104,186]};
const counts = {chapters:0,lessons:0,lessonQuestions:0,reviewQuestions:0,examQuestions:0,labTypes:0};
const ids = new Set();
const labTypes = new Set();
function unique(id, label) {
  if (!nonempty(id)) { fail(`${label}: missing id`); return; }
  if (ids.has(id)) fail(`${label}: duplicate id ${id}`);
  ids.add(id);
}
function strings(values, label, minimum = 1) {
  if (!Array.isArray(values) || values.length < minimum || values.some(value => !nonempty(value))) fail(`${label}: expected at least ${minimum} nonempty strings`);
}
function pageRange(value, label, range) {
  if (!Array.isArray(value) || value.length !== 2 || value.some(v => !Number.isInteger(v)) || value[0] > value[1] || value[0] < range[0] || value[1] > range[1]) fail(`${label}: invalid source page range`);
}
function examples(values, label) {
  if (!Array.isArray(values) || !values.length) { fail(`${label}: no worked examples`); return; }
  values.forEach((example, i) => {
    if (!nonempty(example.question) || !nonempty(example.answer)) fail(`${label}/${i + 1}: missing question or answer`);
    strings(example.steps, `${label}/${i + 1}/steps`);
  });
}
function questions(values, label, lesson = false) {
  if (!Array.isArray(values) || !values.length) { fail(`${label}: no questions`); return; }
  let mcq = 0, written = 0;
  values.forEach((q, i) => {
    const name = `${label}/${i + 1}`;
    unique(q.id, name);
    if (!nonempty(q.prompt)) fail(`${name}: missing prompt`);
    if (q.marks != null && (!Number.isFinite(q.marks) || q.marks <= 0)) fail(`${name}: invalid marks`);
    if (q.type === 'mcq') {
      mcq++;
      strings(q.options, `${name}/options`, 3);
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= list(q.options).length || !nonempty(q.explanation)) fail(`${name}: invalid answer or explanation`);
      if (new Set(q.options).size !== list(q.options).length) fail(`${name}: duplicate options`);
    } else if (q.type === 'written') {
      written++;
      if (!nonempty(q.modelAnswer)) fail(`${name}: missing written model answer`);
      if (!Array.isArray(q.markingPoints) || !q.markingPoints.length) fail(`${name}: no marking rubric`);
      if (q.markingWeights != null) {
        const weights = q.markingWeights;
        if (!Array.isArray(weights) || weights.length !== list(q.markingPoints).length ||
            weights.some(value => !Number.isFinite(value) || value <= 0) ||
            Math.abs(weights.reduce((sum,value) => sum + value,0) - (q.marks ?? 2)) > 1e-8) {
          fail(`${name}: rubric weights must be positive and sum to the question marks`);
        }
      }
    } else fail(`${name}: unsupported question type`);
  });
  if (lesson && (mcq < 3 || written < 3)) fail(`${label}: fewer than 3 MCQ and 3 written questions`);
  if (!lesson && (!mcq || !written)) fail(`${label}: both MCQ and written practice are required`);
}
function contentStrings(value, label) {
  if (typeof value === 'string') {
    if (/<\/?(?:script|img|iframe|span|div|sub|sup|br|bdi)\b/i.test(value)) fail(`${label}: HTML in scientific content`);
    if (/\b(?:TODO|FIXME|Lorem ipsum)\b|سيضاف لاحقًا|محتوى قيد الإعداد/i.test(value)) fail(`${label}: unresolved placeholder`);
  } else if (Array.isArray(value)) value.forEach((item, i) => contentStrings(item, `${label}/${i}`));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key,item]) => contentStrings(item, `${label}/${key}`));
}
async function exists(relative) {
  try { await access(path.join(root, relative)); return true; }
  catch { fail(`Missing required file: ${relative}`); return false; }
}
for (let n = 1; n <= 5; n++) {
  await exists(`specs/chapter${n}.md`);
  await exists(`tests/chapter${n}.test.js`);
  await exists(`src/chemistry/chapter${n}.js`);
  const hasLab = await exists(`src/labs/chapter${n}.js`);
  const labSource = hasLab ? await readFile(path.join(root, `src/labs/chapter${n}.js`), 'utf8') : '';
  if (hasLab && !/export\s+(?:async\s+)?function\s+mountLab|export\s+(?:const|let)\s+mountLab/.test(labSource)) fail(`chapter${n}: mountLab export missing`);
  let chapter;
  try { chapter = (await import(pathToFileURL(path.join(root, `src/data/chapter${n}.js`)).href))[`chapter${n}`]; }
  catch (error) { fail(`chapter${n}: data import failed (${error.code || error.name})`); continue; }
  if (!chapter || chapter.id !== n || !nonempty(chapter.title)) { fail(`chapter${n}: invalid export`); continue; }
  counts.chapters++;
  contentStrings(chapter, `chapter${n}`);
  if (!Array.isArray(chapter.lessons) || !chapter.lessons.length) fail(`chapter${n}: no lessons`);
  for (const lesson of list(chapter.lessons)) {
    const name = `chapter${n}/${lesson.id}`;
    unique(lesson.id, name);
    counts.lessons++;
    if (!nonempty(lesson.title) || !nonempty(lesson.intro)) fail(`${name}: missing title or introduction`);
    pageRange(lesson.pdfPages, `${name}/PDF`, bounds[n]);
    pageRange(lesson.printedPages, `${name}/printed`, [Math.max(1,bounds[n][0]-6), bounds[n][1]-6]);
    if (Array.isArray(lesson.pdfPages) && Array.isArray(lesson.printedPages) && lesson.pdfPages.some((p,i) => p - lesson.printedPages[i] !== 6)) fail(`${name}: printed/PDF page mismatch`);
    strings(lesson.explanation, `${name}/explanation`);
    strings(lesson.misconceptions, `${name}/misconceptions`);
    strings(lesson.summary, `${name}/summary`);
    examples(lesson.workedExamples, `${name}/examples`);
    questions(lesson.questions, `${name}/questions`, true);
    counts.lessonQuestions += list(lesson.questions).length;
    if (!nonempty(lesson.lab?.type) || !nonempty(lesson.lab?.title) || !nonempty(lesson.lab?.description)) fail(`${name}: incomplete lab descriptor`);
    else labTypes.add(`${n}:${lesson.lab.type}`);
    if (!Array.isArray(lesson.equations)) fail(`${name}: equations must be an array`);
    for (const eq of list(lesson.equations)) if (typeof eq !== 'object' || !nonempty(eq.equation) || !nonempty(eq.conditions) || !nonempty(eq.explanation)) fail(`${name}: incomplete equation or conditions`);
  }
  const review = chapter.review;
  if (!review || !list(review.topics).length || !review.intro) fail(`chapter${n}: incomplete review`);
  for (const topic of list(review?.topics)) {
    if (!nonempty(topic.title) || !(nonempty(topic.explanation) || list(topic.explanation).length)) fail(`chapter${n}: incomplete review topic`);
    examples(topic.workedExamples, `chapter${n}/review/${topic.title}`);
  }
  questions(review?.questions, `chapter${n}/review/questions`);
  counts.reviewQuestions += list(review?.questions).length;
  const exam = chapter.exam;
  if (!exam || !nonempty(exam.title) || !Number.isFinite(exam.durationMinutes) || exam.durationMinutes <= 0) fail(`chapter${n}: invalid exam`);
  strings(exam?.instructions, `chapter${n}/exam/instructions`);
  questions(exam?.questions, `chapter${n}/exam/questions`);
  counts.examQuestions += list(exam?.questions).length;
}
async function walk(directory) {
  const result = [];
  for (const entry of await readdir(directory, {withFileTypes:true})) {
    if (entry.isDirectory()) result.push(...await walk(path.join(directory, entry.name)));
    else result.push(path.join(directory, entry.name));
  }
  return result;
}
for (const file of await walk(path.join(root, 'src'))) {
  if (file.endsWith('.js')) {
    const parsed = spawnSync(process.execPath, ['--check', file], {encoding:'utf8', windowsHide:true});
    if (parsed.status !== 0) fail(`${path.relative(root,file)}: JavaScript syntax error`);
    const source = await readFile(file, 'utf8');
    if (/(?:\bfrom\s*|\bimport\s*\()\s*['"](?:https?:|\/\/|\/)/.test(source)) fail(`${path.relative(root,file)}: nonrelative JavaScript import`);
  }
}
for (const file of ['styles.css',...(await walk(path.join(root,'src'))).filter(f=>f.endsWith('.css')).map(f=>path.relative(root,f))]) {
  const source = await readFile(path.join(root,file),'utf8');
  if (/url\(\s*['"]?(?:https?:|\/\/|\/)/i.test(source)) fail(`${file}: external or root-absolute CSS asset`);
}
const html = await readFile(path.join(root, 'index.html'),'utf8');
if (!/<html[^>]+lang="ar"[^>]+dir="rtl"/.test(html)) fail('index.html: Arabic RTL metadata missing');
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const value = match[1];
  if (value.startsWith('#') || /^https:\/\//.test(value)) continue;
  if (!value.startsWith('./')) fail(`index.html: nonrelative asset ${value}`);
  else await exists(value.slice(2).split(/[?#]/)[0]);
}
counts.labTypes = labTypes.size;
let audioAssets = 0;
try {
  const manifest = JSON.parse(await readFile(path.join(root,'src/audio/manifest.json'),'utf8'));
  const seen = new Set();
  for (const item of manifest.recordings) {
    if (!/^[a-z0-9-]+\.(?:mp3|wav)$/.test(item.file) || seen.has(item.file)) {fail(`Invalid audio filename: ${item.file}`);continue;}
    seen.add(item.file);
    const bytes = await readFile(path.join(root,'src/audio',item.file));
    if (bytes.length !== item.bytes || createHash('sha256').update(bytes).digest('hex') !== item.sha256) fail(`Audio fingerprint mismatch: ${item.file}`);
    if (!['Public domain','CC0-1.0'].includes(item.license)) fail(`Unverified audio license: ${item.file}`);
    if (!item.page && !item.reusedFrom) fail(`Missing audio provenance: ${item.file}`);
    if (!Object.values(LAB_AUDIO_RECORDINGS).some(url => url.endsWith(`/audio/${item.file}`))) fail(`Unused audio asset: ${item.file}`);
    audioAssets++;
  }
  for (const [id,url] of Object.entries(LAB_AUDIO_RECORDINGS)) if (!seen.has(path.basename(new URL(url).pathname))) fail(`Audio recording not in manifest: ${id}`);
  for (const name of await readdir(path.join(root,'src/audio'))) if (!seen.has(name) && !['manifest.json','CREDITS.md','AUDIO_MAP.md'].includes(name)) fail(`Unexpected public audio file: ${name}`);
  const lessons = [];
  for(let n=1;n<=5;n++) lessons.push(...(await import(pathToFileURL(path.join(root,`src/data/chapter${n}.js`)).href))[`chapter${n}`].lessons);
  if(Object.keys(LAB_AUDIO_PROFILES).length!==lessons.length) fail('Audio lesson profile count mismatch');
  for(const lesson of lessons) if(LAB_AUDIO_PROFILES[lesson.id]?.type!==lesson.lab.type) fail(`Missing or stale audio profile: ${lesson.id}`);
} catch(error) {fail(`Audio asset audit failed: ${error.message}`);}
const report = {passed:errors.length === 0,counts,audioAssets,errorCount:errors.length,errors:errors.slice(0,60)};
console.log(JSON.stringify(report,null,2));
if (errors.length) process.exitCode = 1;
