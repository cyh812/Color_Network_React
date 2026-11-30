import fs from 'fs';
import path from 'path';
import { getNodeDetails } from './nodeDetails';
const read = name => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public/data', name), 'utf8'));

test.each([1, 2, 3, 4, 5])('all nodes in dataset %i produce safe details', id => {
  const nodes = read(`nodes${id}.json`), links = read(`links${id}.json`);
  nodes.forEach(node => {
    const { details } = getNodeDetails(node, links);
    expect(details.name).toBe(node.name);
    expect(details.bardata).toHaveLength(5);
    expect(Number.isFinite(details.bardata[0])).toBe(true);
    expect(details.color).toBe(node.itemStyle.color);
  });
});

test('does not confuse identical IDs with different RGB values', () => {
  const first = read('nodes1.json').find(node => node.name === 'C33');
  const third = read('nodes3.json').find(node => node.name === 'C33');
  const a = getNodeDetails(first, []), b = getNodeDetails(third, []);
  expect(a.details.rgb).toEqual({ r: 190, g: 166, b: 128 });
  expect(b.details.rgb).toEqual({ r: 56, g: 102, b: 76 });
  expect(b.record.r).toBe(56);
  expect(a.record).not.toEqual(b.record);
});

test('unknown color still has graph metrics and missing attributes remain null', () => {
  const { details } = getNodeDetails({ name: 'new', itemStyle: { color: 'rgb(1,2,3)' } }, [
    { source: 'new', target: 'other', value: '2.5' },
    { source: 'other', target: 'new', value: '1' },
  ]);
  expect(details.bardata).toEqual([1, null, null, null, 3.5]);
});

test('artwork nodes show title without reading nonexistent color metadata', () => {
  const { details } = getNodeDetails({ name: '0', value: 'Painting title', symbol: 'rect' }, []);
  expect(details.title).toBe('Painting title');
  expect(details.bardata).toEqual([0, null, null, null, 0]);
});
