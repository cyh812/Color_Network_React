import { isColorNode } from './nodeDetails';
import { getSankeyRecord, SANKEY_CATEGORIES } from './sankeyData';

// Only the attribute schema is configured here; node IDs and counts come from data.
export const SANKEY_LAYERS = [
  { name: '题材', color: '#7a8645', fields: SANKEY_CATEGORIES.themes },
  { name: '色彩', color: '#be9448', fields: [] },
  { name: '设色', color: '#879498', fields: SANKEY_CATEGORIES.renderings },
  { name: '朝代', color: '#943328', fields: SANKEY_CATEGORIES.dynasties },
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

export function fillHeatmapZeros(matrix, cache) {
  const simulated = new Set();
  const data = matrix.data.map(([x, y, value]) => {
    if (value !== 0) return [x, y, value];
    const key = JSON.stringify([matrix.columns[x].name, matrix.rows[y].name].sort());
    if (!cache.has(key)) cache.set(key, (Math.floor(Math.random() * 100) + 1) / 100);
    simulated.add(`${x},${y}`);
    return [x, y, cache.get(key)];
  });
  const max = data.reduce((value, cell) => Math.max(value, cell[2]), 0);
  return { ...matrix, data, max, simulated };
}

export function buildAttributeSankey(network, names) {
  const selected = getSelectedColors(network.nodes, names);
  if (!selected.length) return { nodes: [], links: [], missing: [] };
  const nodes = new Map(), edges = new Map(), missing = [];
  const category = (depth, field) => {
    const layer = SANKEY_LAYERS[depth], name = `${layer.name}: ${field}`;
    nodes.set(name, { name, displayName: field, depth, itemStyle: { color: layer.color } });
    return name;
  };
  const add = (source, target, value, simulated) => {
    if (!Number.isFinite(value) || value <= 0) return;
    const key = JSON.stringify([source, target]);
    if (!edges.has(key)) edges.set(key, { source, target, value: 0, simulatedValue: 0 });
    const edge = edges.get(key);
    edge.value += value;
    if (simulated) edge.simulatedValue += value;
  };
  selected.forEach(node => {
    const record = getSankeyRecord(node);
    if (Object.values(record.simulated).some(Boolean)) missing.push(node.name);
    nodes.set(node.name, { name: node.name, displayName: node.name, depth: 1,
      itemStyle: { color: node.itemStyle.color } });
    Object.entries(record.themes).forEach(([theme, count]) => {
      add(category(0, theme), node.name, count, record.simulated.themes);
    });
    Object.entries(record.renderings).forEach(([rendering, count]) => {
      add(node.name, category(2, rendering), count, record.simulated.renderings);
    });
    Object.entries(record.renderingDynasties).forEach(([rendering, dynasties]) => {
      Object.entries(dynasties).forEach(([dynasty, count]) => {
        add(category(2, rendering), category(3, dynasty), count, record.simulated.dynasties);
      });
    });
  });
  const orderedNodes = [...nodes.values()].sort((a, b) => a.depth - b.depth || a.name.localeCompare(b.name));
  const orderedLinks = [...edges.values()].sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target));
  return { nodes: orderedNodes, links: orderedLinks, missing: missing.sort() };
}
