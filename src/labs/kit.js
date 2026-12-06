export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

function formulaHTML(token) {
  let charge = '';
  const explicit = token.match(/\^(\d*[+−-])$/);
  const atomic = token.match(/^([A-Z][a-z]?)(\d+)([+−-])$/);
  const complex = token.match(/^(.*\])(\d+)([+−-])$/);
  if (explicit) { charge = explicit[1]; token = token.slice(0, explicit.index); }
  else if (atomic) { token = atomic[1]; charge = atomic[2] + atomic[3]; }
  else if (complex) { token = complex[1]; charge = complex[2] + complex[3]; }
  else if (/[+−-]$/.test(token)) { charge = token.slice(-1); token = token.slice(0,-1); }
  return escapeHTML(token).replace(/(\d+)/g, '<sub>$1</sub>') + (charge ? `<sup>${escapeHTML(charge)}</sup>` : '');
}

// Render only chemistry-shaped ASCII tokens. Ordinary numbers, Arabic text and
// decimal measurements remain ordinary text; never accept HTML from content.
function scientificTokensHTML(value) {
  const source = String(value ?? '');
  const token = /(?<![A-Za-z0-9])\d+(?:\.\d+)?\^[+−-]?\d+|(?<![A-Za-z])[+−-]?\d+(?:\.\d+)?\s*(?:°C|kJ(?:\/mol)?|J(?:\/mol)?|mol(?:\/L)?|kg|mg|g(?:\/mol|\/L)?|mL|L|atm|Pa|mA|A|V|C(?:\/mol)?|K|min|s|mm|cm|%|٪)(?![A-Za-z0-9])|(?<![A-Za-z])e\^?[−-](?![A-Za-z])|(?<![A-Za-z])(?:[A-Z][a-z]?\d*|\([A-Za-z0-9]+\)\d*|\[[A-Za-z0-9()]+\]\d*)+(?:\^\d*[+−-]|[+−-](?!\s*(?:\d*[A-Z]|\()))?/g;
  let result = '', at = 0;
  for (const match of source.matchAll(token)) {
    result += escapeHTML(source.slice(at, match.index));
    result += /^[+−-]?\d/.test(match[0])
      ? `<bdi class="scientific-value" dir="ltr">${escapeHTML(match[0]).replace(/\^([+−-]?\d+)$/, '<sup>$1</sup>')}</bdi>`
      : /\d|\^|[+−-]$/.test(match[0]) ? `<bdi class="chemical-formula" dir="ltr">${formulaHTML(match[0])}</bdi>` : escapeHTML(match[0]);
    at = match.index + match[0].length;
  }
  result += escapeHTML(source.slice(at));
  return result;
}

export function chemHTML(value) {
  // Isolate the whole expression, including its coefficients and operators.
  // Split around Arabic runs so an equation inside a sentence is protected
  // without changing the direction of the Arabic text or its punctuation.
  return String(value ?? '').split(/([\p{Script=Arabic}]+)/u).map(segment => {
    if (/\p{Script=Arabic}/u.test(segment)) return escapeHTML(segment);
    const start = segment.search(/[A-Za-z0-9\u0370-\u03ff[(√+−-]/);
    let end = segment.length;
    while (end > start && !/[A-Za-z0-9\u0370-\u03ff\u2070-\u209f²³)\]%+−-]/.test(segment[end - 1])) end--;
    const expression = segment.slice(start, end);
    const needsIsolation = /[→⇌=≈√×÷≤≥]|\d+(?:\.\d+)?\^[+−-]?\d+|[+−-](?=\s*(?:\d*[A-Z]|\())/.test(expression) || /^\d+(?:\.\d+)?\s*(?:[A-Z]|\()/.test(expression);
    if (start < 0 || end <= start || /<\/?[a-z]/i.test(segment) || !needsIsolation) return scientificTokensHTML(segment);
    const rendered = scientificTokensHTML(expression);
    const isolated = rendered.startsWith('<bdi ') && rendered.endsWith('</bdi>') && (rendered.match(/<bdi /g) || []).length === 1;
    return escapeHTML(segment.slice(0, start)) +
      (isolated ? rendered : `<bdi class="scientific-expression" dir="ltr">${rendered}</bdi>`) +
      escapeHTML(segment.slice(end));
  }).join('');
}

export function createNotebook(host, key) {
  if (!host) return {record(){},destroy(){}};
  const storageKey = 'chemical-lab.notebook.' + key;
  const abort = new AbortController();
  let rows = [], unavailable = false;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) rows = saved.filter(r => r && typeof r.label === 'string' && r.values && typeof r.values === 'object').slice(-40);
  } catch { unavailable = true; }
  const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(rows)); } catch { unavailable = true; } };
  function render() {
    const keys = [...new Set(rows.flatMap(r => Object.keys(r.values)))];
    host.classList.add('lab-notebook');
    host.innerHTML = `<div class="notebook-heading"><h3>دفتر الملاحظات</h3><button type="button" class="secondary" data-notebook-clear ${rows.length ? '' : 'disabled'}>تفريغ الدفتر</button></div><p>سجّل الحالة قبل التغيير وبعده، ثم قارن الدليل الذي ظهر أمامك.</p>${unavailable ? '<p role="status">التخزين المحلي غير متاح؛ تبقى الملاحظات أثناء فتح هذه الصفحة فقط.</p>' : ''}${rows.length ? `<div class="notebook-scroll" tabindex="0" role="region" aria-label="قياسات وملاحظات التجربة"><table><caption>الحالات المسجلة: ${rows.length}</caption><thead><tr><th scope="col">الحالة</th>${keys.map(k => `<th scope="col">${escapeHTML(k)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${escapeHTML(r.label)}</th>${keys.map(k => `<td>${chemHTML(r.values[k] ?? '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="empty-notebook">لم تسجل ملاحظة بعد. غيّر متغيرًا واحدًا ثم سجل ما لاحظته.</p>'}`;
  }
  host.addEventListener('click', event => { if (event.target.closest('[data-notebook-clear]')) { rows = []; save(); render(); } }, {signal:abort.signal});
  render();
  return {
    record(label, values) { rows.push({label:String(label),values:Object.fromEntries(Object.entries(values || {}).map(([k,v]) => [String(k),String(v)]))}); rows = rows.slice(-40); save(); render(); },
    destroy() { abort.abort(); },
  };
}
