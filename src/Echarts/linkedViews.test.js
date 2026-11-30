import fs from 'fs';
import path from 'path';
import { buildHeatmap, buildAttributeSankey, toggleColorSelection } from './linkedViews';
import { getColorRecord } from './nodeDetails';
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

test('four-layer Sankey preserves actual rendering counts and fills missing relationships with zero', () => {
  const network = { nodes: [color('C33', 'rgb(56,102,76)'), color('C41', 'rgb(127,0,0)'), color('unknown', 'rgb(1,2,3)')], links: [] };
  const result = buildAttributeSankey(network, ['C41', 'C33', 'unknown']);
  expect(result).toEqual(buildAttributeSankey(network, ['unknown', 'C33', 'C41']));
  expect(result.missing).toEqual(['unknown']);
  expect(new Set(result.nodes.map(node => node.depth))).toEqual(new Set([0, 1, 2, 3]));
  expect(result.nodes.filter(node => node.depth === 1).map(node => node.name)).toEqual(['C33', 'C41', 'unknown']);
  const nodes = new Map(result.nodes.map(node => [node.name, node]));
  result.links.forEach(link => {
    const source = nodes.get(link.source), target = nodes.get(link.target);
    expect(target.depth - source.depth).toBe(1);
    if (source.depth === 1) {
      const record = getColorRecord(network.nodes.find(node => node.name === source.name));
      expect(link.value).toBe(Number(record?.data?.[target.displayName]) || 0);
    } else expect(link.value).toBe(0);
  });
  const unknown = buildAttributeSankey(network, ['unknown']);
  expect(unknown.nodes.some(node => node.name === 'unknown')).toBe(true);
  expect(unknown.links.length).toBeGreaterThan(0);
  expect(unknown.links.every(link => link.value === 0)).toBe(true);
  expect(buildAttributeSankey(network, []).nodes).toEqual([]);
});

test.each([1, 2, 3, 4, 5])('real network %i supports more than eight selected colors', id => {
  const network = { nodes: read(`nodes${id}.json`), links: read(`links${id}.json`) };
  const names = network.nodes.filter(node => node.symbol !== 'rect').map(node => node.name);
  const heatmap = buildHeatmap(network, names.slice(0, 12));
  expect(heatmap.columns).toHaveLength(12);
  expect(heatmap.data).toHaveLength(12 * names.length);
  const sankey = buildAttributeSankey(network, names);
  expect(sankey.nodes.filter(node => node.depth === 1).length).toBeGreaterThan(8);
  expect(sankey.links.every(link => Number.isFinite(link.value) && link.value >= 0)).toBe(true);
  expect(buildAttributeSankey(network, [...names].reverse())).toEqual(sankey);
});
