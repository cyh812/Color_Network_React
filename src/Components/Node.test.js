import React from 'react';
import { render, screen } from '@testing-library/react';
import * as echarts from 'echarts';
import Node from './Node';
jest.mock('echarts', () => ({ init: jest.fn() }));

test('consecutive selections update the same chart immediately and dispose on unmount', () => {
  const chart = { setOption: jest.fn(), resize: jest.fn(), dispose: jest.fn() };
  echarts.init.mockReturnValue(chart);
  const a = { name: 'first', color: 'rgb(1,2,3)', rgb: { r: 1, g: 2, b: 3 }, bardata: [1, 2, 3, 4, 5] };
  const b = { ...a, name: 'second', rgb: { r: 4, g: 5, b: 6 }, bardata: [6, 7, 8, 9, 10] };
  const { rerender, unmount } = render(<Node nodedata={a} />);
  expect(chart.setOption.mock.calls.at(-1)[0].series[0].data).toEqual(a.bardata);
  rerender(<Node nodedata={b} />);
  expect(screen.getByText('second')).toBeInTheDocument();
  expect(screen.getByText('R:4')).toBeInTheDocument();
  expect(chart.setOption.mock.calls.at(-1)[0].series[0].data).toEqual(b.bardata);
  expect(chart.setOption.mock.calls.at(-1)[0].yAxis.data).toEqual(['Degree', 'BC', 'CC', 'EC', 'Strength']);
  expect(echarts.init).toHaveBeenCalledTimes(1);
  unmount();
  expect(chart.dispose).toHaveBeenCalledTimes(1);
});
