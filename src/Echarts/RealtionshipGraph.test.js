import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import RelationshipGraph from './RealtionshipGraph';
import { EMPTY_NODE } from './nodeDetails';
jest.mock('echarts-for-react', () => ({ option, onEvents }) => <div>
  {option.series[0].data.map(node => <button key={node.name} onClick={() => onEvents.click({ dataType: 'node', data: node })}>{node.name}</button>)}
</div>);
const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });
const props = () => ({ Option: 5, setIsNodeChanged: jest.fn(), setNodeData: jest.fn(), setdisktreemapdata: jest.fn(), setSelectedNodeNames: jest.fn(), onColorNodeSelect: jest.fn(), onNetworkChange: jest.fn() });

test('node clicks show current data, including nodes without attributes', async () => {
  global.fetch = jest.fn(async url => ({ ok: true, json: async () => url.includes('/nodes') ? [
    { name: 'C33', itemStyle: { color: 'rgb(56,102,76)' } },
    { name: 'unknown', itemStyle: { color: 'rgb(1,2,3)' } },
    { name: 'painting', symbol: 'rect', value: 'Painting', itemStyle: { color: 'rgba(0,0,0,0.5)' } },
  ] : [{ source: 'C33', target: 'unknown', value: '2' }] }));
  const callbacks = props();
  const { rerender } = render(<RelationshipGraph {...callbacks} />);
  fireEvent.click(await screen.findByRole('button', { name: 'C33' }));
  expect(callbacks.setNodeData.mock.calls.at(-1)[0].rgb).toEqual({ r: 56, g: 102, b: 76 });
  fireEvent.click(screen.getByRole('button', { name: 'unknown' }));
  expect(callbacks.setNodeData.mock.calls.at(-1)[0].bardata).toEqual([1, null, null, null, 2]);
  fireEvent.click(screen.getByRole('button', { name: 'C33' }));
  expect(callbacks.setNodeData.mock.calls.at(-1)[0].name).toBe('C33');
  const toggle = callbacks.setSelectedNodeNames.mock.calls.at(-1)[0];
  expect(toggle(['C33', 'unknown'])).toEqual(['unknown']);
  expect(callbacks.onNetworkChange.mock.calls.at(-1)[0].nodes).toHaveLength(3);
  expect(callbacks.onColorNodeSelect).toHaveBeenCalledTimes(3);
  fireEvent.click(screen.getByRole('button', { name: 'painting' }));
  expect(callbacks.onColorNodeSelect).toHaveBeenCalledTimes(3);
  rerender(<RelationshipGraph {...callbacks} Option={4} />);
  expect(callbacks.setNodeData).toHaveBeenLastCalledWith(EMPTY_NODE);
  await screen.findByRole('button', { name: 'C33' });
});


test('late responses from an old dataset cannot replace the current network', async () => {
  const pending = [];
  global.fetch = jest.fn(url => new Promise(resolve => pending.push({ url, resolve })));
  const callbacks = props();
  const { rerender } = render(<RelationshipGraph {...callbacks} Option={1} />);
  rerender(<RelationshipGraph {...callbacks} Option={5} />);
  const resolveDataset = (id, name) => pending.filter(item => item.url.endsWith(`${id}.json`)).forEach(item => item.resolve({
    ok: true, json: async () => item.url.includes('/nodes') ? [{ name, itemStyle: { color: 'rgb(1,2,3)' } }] : [],
  }));
  await act(async () => resolveDataset(5, 'current'));
  expect(screen.getByRole('button', { name: 'current' })).toBeInTheDocument();
  await act(async () => resolveDataset(1, 'obsolete'));
  expect(screen.queryByRole('button', { name: 'obsolete' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'current' }));
  expect(callbacks.setNodeData.mock.calls.at(-1)[0].name).toBe('current');
});
