import React from 'react';
import { render, screen } from '@testing-library/react';
import * as echarts from 'echarts';
import ReactEcharts from 'echarts-for-react';
import Sankey from './Sankey';

jest.mock('echarts-for-react', () => jest.fn(() => <div data-testid="sankey-chart" />));
const network = color => ({ nodes: [{ name: 'selected', symbol: 'circle', itemStyle: { color } }], links: [] });

test('missing records retain four layers and show zero without fabricating flows', () => {
  render(<Sankey network={network('rgb(1,2,3)')} colors={['selected']} />);
  ['题材', '色彩', '设色', '朝代', 'selected'].forEach(label => expect(screen.getByText(label)).toBeInTheDocument());
  expect(screen.queryByTestId('sankey-chart')).not.toBeInTheDocument();
  expect(screen.getAllByText('0').length).toBeGreaterThan(0);
});

test('real ECharts can render partial data with zero links and all four depths', () => {
  echarts.setPlatformAPI({ measureText: text => ({ width: String(text).length * 7 }) });
  render(<Sankey network={network('rgb(56,102,76)')} colors={['selected']} />);
  const option = ReactEcharts.mock.calls.at(-1)[0].option;
  expect(new Set(option.series[0].data.map(node => node.depth))).toEqual(new Set([0, 1, 2, 3]));
  expect(option.series[0].links.some(link => link.value === 0)).toBe(true);
  const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width: 800, height: 400 });
  try {
    chart.setOption(option);
    const svg = chart.renderToSVGString();
    expect(svg).toContain('<svg');
    expect(svg).not.toMatch(/NaN|Infinity/);
  } finally {
    chart.dispose();
  }
});
