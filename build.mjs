import { readFile, writeFile } from 'node:fs/promises';

const html = await readFile('index.html', 'utf8');
const deck = await readFile('blessings.json', 'utf8');
const groups = JSON.parse(deck);
const cards = groups.flatMap(group => group.cards);
if (groups.length !== 10 || new Set(groups.map(g => g.theme)).size !== 10 ||
    groups.some(g => !g.keywords.length || g.cards.length !== 30) ||
    cards.some(c => !c.text || [...c.text].length > 50 || !c.reference) ||
    new Set(cards.map(c => c.reference)).size !== cards.length ||
    new Set(cards.map(c => c.text)).size !== cards.length) {
  throw new Error('Invalid blessing deck');
}
const template = await readFile('worker.mjs', 'utf8');
const source = template.replace('HTML_SOURCE', () => JSON.stringify(html))
  .replace('DECK_SOURCE', () => JSON.stringify(deck));
await writeFile('worker.js', source);
