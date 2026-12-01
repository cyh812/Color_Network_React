// Recover independent color flows from the eight cumulative demo snapshots.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const read = name => JSON.parse(fs.readFileSync(path.join(root, 'public/data', name), 'utf8'));
const categories = { themes: [], renderings: [], dynasties: [] };
const recordsByRGB = {};
const sum = counts => Object.values(counts).reduce((total, count) => total + count, 0);
const collect = edges => edges.reduce((counts, edge) => {
  const key = JSON.stringify([edge.source, edge.target]);
  assert(Number.isInteger(Number(edge.value)) && Number(edge.value) >= 0);
  counts.set(key, (counts.get(key) || 0) + Number(edge.value));
  return counts;
}, new Map());
const addCategories = (group, fields) => fields.forEach(field => {
  if (!categories[group].includes(field)) categories[group].push(field);
});
let previous = new Map(), previousColors = new Set(), previousDirect = new Map();
for (let index = 1; index <= 8; index++) {
  const nodes = read(`${index}_nodes.json`), links = read(`${index}_links.json`);
  const colors = new Set(nodes.filter(node => /^C\d+$/.test(node.name)).map(node => node.name));
  const added = [...colors].filter(name => !previousColors.has(name));
  assert(added.length === 1 && colors.size === previousColors.size + 1, `Snapshot ${index} is not cumulative`);
  const name = added[0];
  const direct = collect(links.filter(link => colors.has(link.source) || colors.has(link.target)));
  previousDirect.forEach((count, key) => assert(direct.get(key) === count, `Old color flow changed in snapshot ${index}`));
  const themes = {}, renderings = {}, renderingDynasties = {};
  links.forEach(link => {
    if (link.target === name) themes[link.source] = (themes[link.source] || 0) + Number(link.value);
    if (link.source === name) renderings[link.target] = (renderings[link.target] || 0) + Number(link.value);
  });
  const cumulative = collect(links.filter(link => !colors.has(link.source) && !colors.has(link.target)));
  new Set([...cumulative.keys(), ...previous.keys()]).forEach(key => {
    const delta = (cumulative.get(key) || 0) - (previous.get(key) || 0);
    assert(delta >= 0, `Negative delta in snapshot ${index}: ${key}`);
    if (delta) {
      const [rendering, dynasty] = JSON.parse(key);
      (renderingDynasties[rendering] ||= {})[dynasty] = delta;
    }
  });
  assert(sum(themes) === sum(renderings), `Color flow is unbalanced: ${name}`);
  Object.entries(renderings).forEach(([field, value]) => {
    assert(sum(renderingDynasties[field] || {}) === value, `Rendering flow is unbalanced: ${name}/${field}`);
  });
  assert(Object.keys(renderingDynasties).every(field => field in renderings));
  const rgb = nodes.find(node => node.name === name).itemStyle.color.match(/\d+/g).slice(0, 3).map(Number);
  const key = rgb.join(',');
  assert(!recordsByRGB[key], `Duplicate RGB record: ${key}`);
  recordsByRGB[key] = { sourceNodeId: name, rgb, sourceSnapshot: index, total: sum(themes), themes, renderings, renderingDynasties };
  addCategories('themes', Object.keys(themes));
  addCategories('renderings', Object.keys(renderings));
  addCategories('dynasties', Object.values(renderingDynasties).flatMap(counts => Object.keys(counts)));
  previous = cumulative;
  previousColors = colors;
  previousDirect = direct;
}
const output = {
  version: 1,
  description: 'Per-color demo flows recovered from cumulative snapshots 1-8. Rendering/dynasty flows are adjacent-snapshot differences. Original category labels are preserved.',
  categories,
  randomDynasties: ['宋', '唐', '五代'],
  recordsByRGB,
};
fs.mkdirSync(path.join(root, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(root, 'src/data/sankeyRecords.json'), JSON.stringify(output, null, 2) + '\n');
console.log(`Recovered ${Object.keys(recordsByRGB).length} balanced color records.`);
