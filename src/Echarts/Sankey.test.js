import React from 'react';
import { render, screen } from '@testing-library/react';
import * as echarts from 'echarts';
import ReactEcharts from 'echarts-for-react';
import Sankey from './Sankey';

jest.mock('echarts-for-react', () => jest.fn(() => <div data-testid="sankey-chart" />));
beforeEach(() => ReactEcharts.mockImplementation(() => <div data-testid="sankey-chart" />));
const network = color => ({ nodes: [{ name: 'selected', symbol: 'circle', itemStyle: { color } }], links: [] });

test('missing records render all four stages using balanced positive demo flows', () => {
  render(<Sankey network={network('rgb(1,2,3)')} colors={['selected']} />);
  expect(screen.getByTestId('sankey-chart')).toBeInTheDocument();
  const option = ReactEcharts.mock.calls.at(-1)[0].option;
  expect(option.series[0].data.some(node => node.name === 'selected')).toBe(true);
  expect(new Set(option.series[0].data.map(node => node.depth))).toEqual(new Set([0, 1, 2, 3]));
  expect(option.series[0].links.every(link => link.value > 0 && link.simulatedValue > 0)).toBe(true);
});

test.each(['rgb(56,102,76)', 'rgb(1,2,3)', 'rgb(10,10,10)'])('real ECharts renders balanced four-layer flows for %s', color => {
  echarts.setPlatformAPI({ measureText: text => ({ width: String(text).length * 7 }) });
  render(<Sankey network={network(color)} colors={['selected']} />);
  const option = ReactEcharts.mock.calls.at(-1)[0].option;
  expect(new Set(option.series[0].data.map(node => node.depth))).toEqual(new Set([0, 1, 2, 3]));
  expect(option.series[0].links.every(link => link.value > 0)).toBe(true);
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
