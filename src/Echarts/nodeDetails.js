import metadata from '../nodes.json';

export const EMPTY_NODE = {
  name: '—', color: '#ffffff', rgb: { r: '—', g: '—', b: '—' },
  bardata: [null, null, null, null, null],
};

function parseColor(color) {
  const values = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(color || '');
  return values ? values.slice(1).map(Number) : null;
}

const byColor = new Map(Object.values(metadata).map(record => [
  [record.r, record.g, record.b].join(','), record,
]));

export function isColorNode(node) {
  return node.symbol !== 'rect' && parseColor(node.itemStyle?.color) !== null;
}

export function getColorRecord(node) {
  const rgb = isColorNode(node) ? parseColor(node.itemStyle?.color) : null;
  return rgb ? byColor.get(rgb.join(',')) : null;
}

export function getNodeDetails(node, links) {
  const isColor = node.symbol !== 'rect';
  const rgb = isColor ? parseColor(node.itemStyle?.color) : null;
  const record = rgb ? byColor.get(rgb.join(',')) : null;
  const neighbors = new Set();
  let strength = 0;
  links.forEach(link => {
    const source = String(link.source), target = String(link.target);
    if (source === target) return;
    if (source === node.name || target === node.name) {
      neighbors.add(source === node.name ? target : source);
      const value = Number(link.value);
      if (Number.isFinite(value)) strength += value;
    }
  });
  const metric = key => record && Number.isFinite(Number(record[key])) ? Number(record[key]) : null;
  return {
    record,
    details: {
      name: node.name,
      title: isColor ? '' : String(node.value ?? node.name),
      kind: isColor ? '颜色节点' : '作品节点',
      color: node.itemStyle?.color || '#ffffff',
      rgb: rgb ? { r: rgb[0], g: rgb[1], b: rgb[2] } : EMPTY_NODE.rgb,
      // Degree/Strength are from the displayed network; other metrics are recorded attributes.
      bardata: [neighbors.size, metric('BC'), metric('CC'), metric('EC'), strength],
      metricNote: record ? 'Degree/Strength：当前网络；BC/CC/EC：已有属性记录' : 'Degree/Strength：当前网络；BC/CC/EC：未提供',
    },
  };
}
