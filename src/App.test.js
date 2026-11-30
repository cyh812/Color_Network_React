import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';

jest.mock('echarts-for-react', () => ({ option, onEvents }) => {
  const series = option.series[0];
  if (series.type === 'graph') return <div>{series.data.map(node =>
    <button key={node.name} onClick={() => onEvents.click({ dataType: 'node', data: node })}>{node.name}</button>)}</div>;
  return <div data-testid={series.type}>{series.type === 'heatmap' ? option.xAxis.data.join(',') : series.data.filter(node => node.depth === 1).map(node => node.name).join(',')}</div>;
});
jest.mock('./Components/Node', () => () => <div />);
jest.mock('./Echarts/Scatter', () => () => <div />);
jest.mock('./Echarts/DiskTreeMap', () => ({ onBlockClick }) => <button onClick={onBlockClick}>statistics-block</button>);
jest.mock('./Components/Artwork', () => () => <div data-testid="artwork-panel" />);
jest.mock('./Echarts/TreeMap', () => () => <div data-testid="color-tree" />);
jest.mock('./Echarts/BarChart', () => () => <div data-testid="degree" />);
jest.mock('./Echarts/BarChart2', () => () => <div data-testid="ec" />);

const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

test('network selections update both views, support deselection and clearing, and keep the threshold rule', async () => {
  global.fetch = jest.fn(async url => ({ ok: true, json: async () => url.includes('/nodes') ? [
    { name: 'C42', symbol: 'circle', itemStyle: { color: 'rgb(190,148,72)' } },
    { name: 'C33', symbol: 'circle', itemStyle: { color: 'rgb(56,102,76)' } },
  ] : [{ source: 'C42', target: 'C33', value: '0.75' }] }));
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'C42' }));
  expect(screen.queryByTestId('heatmap')).not.toBeInTheDocument();
  expect(screen.getByTestId('sankey')).toHaveTextContent('C42');
  fireEvent.change(screen.getByRole('slider'), { target: { value: '0.30' } });
  await screen.findByRole('button', { name: 'C33' });
  fireEvent.click(screen.getByRole('button', { name: 'C33' }));
  fireEvent.click(screen.getByRole('button', { name: 'C42' }));
  expect(screen.getByTestId('heatmap')).toHaveTextContent('C33,C42');
  expect(screen.getByTestId('sankey')).toHaveTextContent('C33,C42');
  expect(screen.getByTestId('degree')).toBeInTheDocument();
  expect(screen.getByTestId('ec')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'C33' }));
  expect(screen.getByTestId('heatmap')).toHaveTextContent('C42');
  expect(screen.getByTestId('sankey')).toHaveTextContent('C42');
  fireEvent.click(screen.getByRole('button', { name: '清空' }));
  expect(screen.queryByTestId('heatmap')).not.toBeInTheDocument();
  expect(screen.queryByTestId('sankey')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: '清空' })).toBeDisabled();
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(4));
});


test('Color Search defaults to the cyan-green RGB and opens only from its search icon', () => {
  global.fetch = jest.fn(() => new Promise(() => {}));
  const { container } = render(<App />);
  const search = within(container.querySelector('#color-search'));
  expect(search.getByPlaceholderText('R')).toHaveValue(69);
  expect(search.getByPlaceholderText('G')).toHaveValue(130);
  expect(search.getByPlaceholderText('B')).toHaveValue(96);
  expect(screen.queryByTestId('color-tree')).not.toBeInTheDocument();
  fireEvent.keyDown(container.querySelector('.App'), { key: 'a' });
  expect(screen.queryByTestId('color-tree')).not.toBeInTheDocument();
  fireEvent.click(search.getByRole('button', { name: 'Search' }));
  expect(screen.getByTestId('color-tree')).toBeInTheDocument();
});


test('statistics blocks open artwork information only after the color tree is activated; keyboard shortcuts do nothing', () => {
  global.fetch = jest.fn(() => new Promise(() => {}));
  const { container } = render(<App />);
  const search = within(container.querySelector('#color-search'));
  fireEvent.click(screen.getByRole('button', { name: 'statistics-block' }));
  expect(screen.queryByTestId('artwork-panel')).not.toBeInTheDocument();
  fireEvent.keyDown(container.querySelector('.App'), { key: 's' });
  expect(screen.queryByTestId('artwork-panel')).not.toBeInTheDocument();
  fireEvent.click(search.getByRole('button', { name: 'Search' }));
  expect(screen.getByTestId('color-tree')).toBeInTheDocument();
  expect(screen.queryByTestId('artwork-panel')).not.toBeInTheDocument();
  fireEvent.keyDown(container.querySelector('.App'), { key: 's' });
  expect(screen.queryByTestId('artwork-panel')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'statistics-block' }));
  expect(screen.getByTestId('artwork-panel')).toBeInTheDocument();
});
