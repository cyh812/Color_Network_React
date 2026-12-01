import dataset from '../data/sankeyRecords.json';
import { getColorRecord } from './nodeDetails';

export const SANKEY_CATEGORIES = dataset.categories;

function seededRandom(key) {
  let state = 2166136261;
  for (const char of key) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state += 0x6D2B79F5;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// Allocate the same integer total across each stage, rather than randomizing edges independently.
function partition(total, fields, random) {
  const shuffled = [...fields];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const index = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[index]] = [shuffled[index], shuffled[i]];
  }
  const size = Math.min(total, shuffled.length, 2 + Math.floor(random() * 3));
  const chosen = shuffled.slice(0, size);
  const counts = Object.fromEntries(chosen.map(field => [field, 1]));
  for (let i = size; i < total; i++) counts[chosen[Math.floor(random() * size)]]++;
  return counts;
}

export function getSankeyRecord(node) {
  const key = node.itemStyle.color.match(/\d+/g).slice(0, 3).map(Number).join(',');
  const saved = dataset.recordsByRGB[key];
  if (saved) return { ...saved, simulated: { themes: false, renderings: false, dynasties: false } };
  const random = seededRandom(key);
  const attributes = getColorRecord(node)?.data;
  let renderings = {};
  SANKEY_CATEGORIES.renderings.forEach(field => {
    const value = Number(attributes?.[field]);
    if (Number.isFinite(value) && value > 0) renderings[field] = value;
  });
  let total = Object.values(renderings).reduce((sum, value) => sum + value, 0);
  const simulatedRenderings = total === 0;
  if (!total) {
    total = 8 + Math.floor(random() * 17);
    renderings = partition(total, SANKEY_CATEGORIES.renderings, random);
  }
  const themes = partition(total, SANKEY_CATEGORIES.themes, random);
  const renderingDynasties = Object.fromEntries(Object.entries(renderings).map(([field, count]) => [
    field, partition(count, dataset.randomDynasties, random),
  ]));
  return { total, themes, renderings, renderingDynasties,
    simulated: { themes: true, renderings: simulatedRenderings, dynasties: true } };
}
