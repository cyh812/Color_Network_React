import fs from 'fs';
import path from 'path';
import { buildHeatmap, fillHeatmapZeros, buildAttributeSankey, toggleColorSelection } from './linkedViews';
import { getColorRecord } from './nodeDetails';
import { getSankeyRecord } from './sankeyData';
const read = name => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/data', name), 'utf8'));
const color = (name, value) => ({ name, symbol: 'circle', itemStyle: { color: value } });

test('toggle selection supports cancellation and reselecting in any order', () => {
  let selection = toggleColorSelection([], 'C42');
  selection = toggleColorSelection(selection, 'C33');
  expect(selection).toEqual(['C42', 'C33']);
  expect(toggleColorSelection(selection, 'C42')).toEqual(['C33']);
  expect(toggleColorSelection(['C33'], 'C42')).toEqual(['C33', 'C42']);
});

test('heatmap uses current edge weights in both directions, excludes artworks and fills absent edges with zero', () => {
  const network = { nodes: [color('a', 'rgb(1,2,3)'), color('b', 'rgb(4,5,6)'), color('c', 'rgb(7,8,9)'), { name: 'painting', symbol: 'rect' }],
    links: [{ source: 'a', target: 'b', value: '0.25' }, { source: 'b', target: 'painting', value: 100 }] };
  const result = buildHeatmap(network, ['b', 'a', 'b', 'missing']);
  expect(result.columns.map(node => node.name)).toEqual(['b', 'a']);
  expect(result.rows.map(node => node.name)).toEqual(['a', 'b', 'c']);
  expect(result.data).toEqual([[0, 0, 0.25], [0, 1, 0], [0, 2, 0], [1, 0, 0], [1, 1, 0.25], [1, 2, 0]]);
  expect(result.max).toBe(0.25);
  expect(buildHeatmap(network, []).data).toEqual([]);
});

function expectBalanced(result) {
  const total = depth => result.links.filter(link => result.nodes.find(node => node.name === link.source).depth === depth).reduce((sum, link) => sum + link.value, 0);
  expect(total(0)).toBeGreaterThan(0);
  expect(total(0)).toBe(total(1));
  expect(total(1)).toBe(total(2));
  result.nodes.filter(node => node.depth === 1 || node.depth === 2).forEach(node => {
    const incoming = result.links.filter(link => link.target === node.name).reduce((sum, link) => sum + link.value, 0);
    const outgoing = result.links.filter(link => link.source === node.name).reduce((sum, link) => sum + link.value, 0);
    expect(incoming).toBe(outgoing);
  });
}

test('unknown colors receive stable balanced four-layer demo flows independent of ID and selection order', () => {
  const network = { nodes: [color('C33', 'rgb(56,102,76)'), color('C41', 'rgb(127,0,0)'), color('unknown', 'rgb(1,2,3)')], links: [] };
  const result = buildAttributeSankey(network, ['C41', 'C33', 'unknown']);
  expect(result).toEqual(buildAttributeSankey(network, ['unknown', 'C33', 'C41']));
  expect(result.missing).toEqual(['unknown']);
  expect(new Set(result.nodes.map(node => node.depth))).toEqual(new Set([0, 1, 2, 3]));
  expect(result.links.every(link => Number.isInteger(link.value) && link.value > 0)).toBe(true);
  expectBalanced(result);
  expectBalanced(buildAttributeSankey(network, ['unknown']));
  expect(getSankeyRecord(network.nodes[2])).toEqual(getSankeyRecord({ ...network.nodes[2], name: 'renamed' }));
  expect(buildAttributeSankey(network, []).nodes).toEqual([]);
});

test.each([1, 2, 3, 4, 5, 6, 7, 8])('reorganized records exactly reproduce preset snapshot %i without double counting', index => {
  const nodes = read(`${index}_nodes.json`).filter(node => /^C\d+$/.test(node.name));
  const result = buildAttributeSankey({ nodes, links: [] }, nodes.map(node => node.name).reverse());
  const byName = new Map(result.nodes.map(node => [node.name, node.displayName]));
  const normalize = links => links.map(link => ({ source: link.source, target: link.target, value: Number(link.value) })).sort((a, b) => JSON.stringify([a.source, a.target]).localeCompare(JSON.stringify([b.source, b.target])));
  expect(normalize(result.links.map(link => ({ ...link, source: byName.get(link.source), target: byName.get(link.target) })))).toEqual(normalize(read(`${index}_links.json`)));
  expect(result.links.every(link => link.simulatedValue === 0)).toBe(true);
  expectBalanced(result);
});

test('recorded rendering counts for other colors remain unchanged while missing stages are synthesized', () => {
  const node = color('C1', 'rgb(10,10,10)');
  const result = getSankeyRecord(node), data = getColorRecord(node).data;
  Object.entries(result.renderings).forEach(([field, value]) => expect(value).toBe(data[field]));
  expect(result.simulated).toEqual({ themes: true, renderings: false, dynasties: true });
  expectBalanced(buildAttributeSankey({ nodes: [node], links: [] }, ['C1']));
});

test.each([1, 2, 3, 4, 5])('real network %i supports more than eight selected colors', id => {
  const network = { nodes: read(`nodes${id}.json`), links: read(`links${id}.json`) };
  const names = network.nodes.filter(node => node.symbol !== 'rect').map(node => node.name);
  const heatmap = buildHeatmap(network, names.slice(0, 12));
  expect(heatmap.columns).toHaveLength(12);
  expect(heatmap.data).toHaveLength(12 * names.length);
  const sankey = buildAttributeSankey(network, names);
  expect(sankey.nodes.filter(node => node.depth === 1).length).toBeGreaterThan(8);
  expect(sankey.links.every(link => Number.isFinite(link.value) && link.value > 0)).toBe(true);
  expectBalanced(sankey);
  expect(buildAttributeSankey(network, [...names].reverse())).toEqual(sankey);
});


test('zero cells receive stable symmetric demo values while real weights and source data are preserved', () => {
  const network = { nodes: [color('a', 'rgb(1,2,3)'), color('b', 'rgb(4,5,6)'), color('c', 'rgb(7,8,9)')],
    links: [{ source: 'a', target: 'b', value: '0.25' }] };
  const raw = buildHeatmap(network, ['a', 'b', 'c']);
  const cache = new Map();
  const filled = fillHeatmapZeros(raw, cache);
  const cell = (matrix, column, row) => matrix.data.find(([x, y]) => matrix.columns[x].name === column && matrix.rows[y].name === row)[2];
  expect(cell(filled, 'a', 'b')).toBe(0.25);
  expect(cell(raw, 'a', 'c')).toBe(0);
  expect(cell(filled, 'a', 'c')).toBeGreaterThan(0);
  expect(cell(filled, 'a', 'c')).toBeLessThanOrEqual(1);
  expect(cell(filled, 'a', 'c')).toBe(cell(filled, 'c', 'a'));
  const reordered = fillHeatmapZeros(buildHeatmap(network, ['c', 'a']), cache);
  expect(cell(reordered, 'a', 'c')).toBe(cell(filled, 'a', 'c'));
  expect(filled.simulated.has('0,1')).toBe(false);
  expect(filled.simulated.has('0,2')).toBe(true);
});
