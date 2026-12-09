import {mkdir,readFile,readdir,copyFile,lstat,writeFile,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const index = process.argv.indexOf('--out');
const out = path.resolve(index >= 0 ? process.argv[index+1] : path.join(root,'_site'));
if (out === root || root.startsWith(out+path.sep)) throw new Error('Build output cannot contain the project root');
for (const publicDirectory of ['src','vendor']) {
  const input = path.join(root, publicDirectory);
  if (out === input || out.startsWith(input + path.sep)) throw new Error('Build output cannot be inside a public input directory');
}
try { await access(out); throw new Error('Build output already exists; select a new --out directory'); }
catch(error) { if (error.code !== 'ENOENT') throw error; }
const check = spawnSync(process.execPath,['scripts/audit.mjs'],{cwd:root,stdio:'inherit',windowsHide:true});
if (check.status !== 0) process.exit(check.status || 1);
await mkdir(out,{recursive:true});
const files = [];
// Keep earlier reference photographs locally without shipping unused assets.
const unusedReferencePhotos = new Set([
  'src/assets/photos/boiling-test-tubes-cc-by-sa-4.0.jpg',
  'src/assets/photos/titration-chemical-analysis-cc-by-sa-4.0.jpg',
  'src/assets/photos/titration-public-domain.jpg',
]);
async function copy(relative) {
  if (unusedReferencePhotos.has(relative.split(path.sep).join('/'))) return;
  const source = path.join(root,relative), target = path.join(out,relative);
  const info = await lstat(source);
  if (info.isSymbolicLink()) throw new Error(`Public symlink is not permitted: ${relative}`);
  if (info.isDirectory()) {
    await mkdir(target,{recursive:true});
    for (const entry of await readdir(source)) await copy(path.join(relative,entry));
  } else if (info.isFile()) {
    await mkdir(path.dirname(target),{recursive:true});
    await copyFile(source,target);
    files.push({path:relative.split(path.sep).join('/'),bytes:info.size,sha256:createHash('sha256').update(await readFile(source)).digest('hex')});
  }
}
for (const relative of ['index.html','styles.css','favicon.svg','src','vendor']) await copy(relative);
let commit = process.env.GITHUB_SHA || null;
if (!commit) {try {commit = execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();} catch { /* Uncommitted local build. */ }}
const release = {commit,run_id:process.env.GITHUB_RUN_ID || null,run_attempt:process.env.GITHUB_RUN_ATTEMPT || null,builtAt:new Date().toISOString(),files};
await writeFile(path.join(out,'.nojekyll'),'');
await writeFile(path.join(out,'release.json'),JSON.stringify(release,null,2)+'\n');
console.log(JSON.stringify({output:out,publicFiles:files.length,bytes:files.reduce((n,f)=>n+f.bytes,0),commit},null,2));
