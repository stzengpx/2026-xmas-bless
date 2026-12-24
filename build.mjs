import { readFile, writeFile } from 'node:fs/promises';

const html = await readFile('index.html', 'utf8');
const template = await readFile('worker.mjs', 'utf8');
const source = template.replace('HTML_SOURCE', () => JSON.stringify(html));
await writeFile('worker.js', source);
