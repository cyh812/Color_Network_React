import { getColorRecord, isColorNode } from './nodeDetails';

// Only the attribute schema is configured here; node IDs and counts come from data.
export const SANKEY_LAYERS = [
  { name: '题材', color: '#7a8645', fields: ['山水', '人物', '花鸟', '综合', '宗教人物', '走兽'] },
  { name: '色彩', color: '#be9448', fields: [] },
  { name: '设色', color: '#879498', fields: ['大青绿', '小青绿', '浅设色', '重设色', '水墨', '水墨浅绛', '线描'] },
  { name: '朝代', color: '#943328', fields: ['宋', '唐', '五代'] },
];

export function toggleColorSelection(current, name) {
  return current.includes(name) ? current.filter(value => value !== name) : [...current, name];
}

export function getSelectedColors(nodes, names) {
  const colors = new Map(nodes.filter(isColorNode).map(node => [node.name, node]));
  return [...new Set(names)].map(name => colors.get(name)).filter(Boolean);
}

export function buildHeatmap(network, names) {
  const rows = network.nodes.filter(isColorNode);
  const columns = getSelectedColors(network.nodes, names);
  const rowIndex = new Map(rows.map((node, index) => [node.name, index]));
  const columnIndex = new Map(columns.map((node, index) => [node.name, index]));
  const data = columns.flatMap((node, x) => rows.map((row, y) => [x, y, 0]));
  const add = (source, target, weight) => {
    const x = columnIndex.get(source), y = rowIndex.get(target);
    if (x !== undefined && y !== undefined) data[x * rows.length + y][2] += weight;
  };
  network.links.forEach(link => {
    const weight = Number(link.value);
    if (!Number.isFinite(weight) || weight < 0) return;
    const source = String(link.source), target = String(link.target);
    add(source, target, weight);
    if (source !== target) add(target, source, weight);
  });
  const max = data.reduce((value, cell) => Math.max(value, cell[2]), 0);
  return { rows, columns, data, max };
}

export function buildAttributeSankey(network, names) {
  const selected = getSelectedColors(network.nodes, names);
  if (!selected.length) return { nodes: [], links: [], missing: [] };
  const nodes = new Map(), edges = new Map(), missing = [];
  const count = value => Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0;
  const layers = SANKEY_LAYERS.map(layer => ({ ...layer, fields: new Set(layer.fields) }));
  // Additional category names can be supplied by RGB-matched attribute records.
  selected.forEach(node => {
    const data = getColorRecord(node)?.data;
    Object.keys(data?.['题材'] || {}).forEach(field => layers[0].fields.add(field));
    Object.entries(data?.['设色朝代'] || {}).forEach(([rendering, dynasties]) => {
      layers[2].fields.add(rendering);
      Object.keys(dynasties || {}).forEach(field => layers[3].fields.add(field));
    });
  });
  layers.forEach((layer, depth) => layer.fields.forEach(field => {
    const name = `${layer.name}：${field}`;
    nodes.set(name, { name, displayName: field, depth, itemStyle: { color: layer.color } });
  }));
  const add = (source, target, value) => {
    const key = JSON.stringify([source, target]);
    if (!edges.has(key)) edges.set(key, { source, target, value: 0 });
    edges.get(key).value += count(value);
  };
  selected.forEach(node => {
    const record = getColorRecord(node), data = record?.data;
    if (!record) missing.push(node.name);
    nodes.set(node.name, { name: node.name, displayName: node.name, depth: 1, itemStyle: { color: node.itemStyle.color } });
    layers[0].fields.forEach(theme => add(`题材：${theme}`, node.name, data?.['题材']?.[theme]));
    layers[2].fields.forEach(rendering => {
      add(node.name, `设色：${rendering}`, data?.[rendering]);
      // Marginal dynasty totals cannot establish a rendering/dynasty joint count.
      layers[3].fields.forEach(dynasty => add(`设色：${rendering}`, `朝代：${dynasty}`, data?.['设色朝代']?.[rendering]?.[dynasty]));
    });
  });
  const orderedNodes = [...nodes.values()].sort((a, b) => a.depth - b.depth || a.name.localeCompare(b.name));
  const orderedLinks = [...edges.values()].sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target));
  return { nodes: orderedNodes, links: orderedLinks, missing: missing.sort() };
}
