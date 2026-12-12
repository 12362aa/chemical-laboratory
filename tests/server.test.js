import test, {before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {once} from 'node:events';

let child, base;
before(async () => {
  child = spawn(process.execPath, ['scripts/serve.mjs'], {
    cwd:fileURLToPath(new URL('..',import.meta.url)),
    env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe'],windowsHide:true,
  });
  base = await new Promise((resolve,reject) => {
    let output = '';
    const timer = setTimeout(() => reject(new Error('Isolated preview server did not start')),4000);
    child.once('error',error => {clearTimeout(timer);reject(error);});
    child.stdout.on('data',data => {
      output += data;
      const match = output.match(/http:\/\/localhost:(\d+)/);
      if (match) {clearTimeout(timer);resolve(`http://127.0.0.1:${match[1]}`);}
    });
  });
});
after(async () => {
  if (!child || child.exitCode != null) return;
  const exited = once(child,'exit');
  child.kill();
  await exited;
});
test('preview serves only public assets with correct MIME and no sniffing', async () => {
  for (const [url,mime] of [['/','text/html'],['/src/labs/kit.js','text/javascript'],['/styles.css','text/css'],['/vendor/fonts/Tajawal-Regular.ttf','font/ttf'],['/src/audio/drop.mp3','audio/mpeg'],['/src/audio/burner-loop.wav','audio/wav']]) {
    const response = await fetch(base+url);
    assert.equal(response.status,200,url);
    assert.ok(response.headers.get('content-type').startsWith(mime),url);
    assert.equal(response.headers.get('x-content-type-options'),'nosniff');
    assert.ok((await response.arrayBuffer()).byteLength > 0);
  }
});
test('preview does not disclose source PDFs, private notes or repository metadata', async () => {
  for (const url of ['/tmp/sources/chemistry-official-2026-2027.pdf','/AGENTS.md','/package.json','/.git/config','/index.html.bak','/src/%2e%2e%2ftmp/source-catalog-handoff.md','/src/%zz']) {
    const response = await fetch(base+url);
    assert.equal(response.status,404,url);
    await response.arrayBuffer();
  }
});
test('preview accepts HEAD and rejects write methods', async () => {
  const head = await fetch(base+'/',{method:'HEAD'});
  assert.equal(head.status,200);assert.equal(await head.text(),'');
  const post = await fetch(base+'/',{method:'POST',body:'no write operation'});
  assert.equal(post.status,405);assert.equal(post.headers.get('allow'),'GET, HEAD');
});
