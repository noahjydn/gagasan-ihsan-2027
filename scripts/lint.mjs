import { readdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { spawnSync } from 'node:child_process';

async function sourceFiles(directory) {
  const result = [];
  for (const entry of await readdir(directory,{withFileTypes:true})) {
    const path = resolve(directory,entry.name);
    if (entry.isDirectory()) result.push(...await sourceFiles(path));
    if (entry.isFile() && extname(path) === '.mjs') result.push(path);
  }
  return result;
}
const checked = (await Promise.all(['content','public','scripts','tests'].map(sourceFiles))).flat();
for (const file of checked) {
  const result = spawnSync(process.execPath,['--check',file],{stdio:'inherit'});
  if (result.status !== 0) process.exit(result.status ?? 1);
}
console.log('Checked ' + checked.length + ' JavaScript modules.');
