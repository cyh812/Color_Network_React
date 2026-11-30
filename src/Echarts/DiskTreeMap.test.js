import React from 'react';
import { render } from '@testing-library/react';
import * as echarts from 'echarts';
import DiskTreeMap from './DiskTreeMap';

jest.mock('echarts', () => ({ init: jest.fn() }));

test('statistics renders current data and forwards real block clicks using the latest callback', () => {
  const chart = { setOption: jest.fn(), on: jest.fn(), dispose: jest.fn() };
  echarts.init.mockReturnValue(chart);
  const first = jest.fn(), second = jest.fn();
  const data = [{ name: 'Material', value: 2, children: [{ name: 'Paper', value: 2 }] }];
  const { rerender, unmount } = render(<DiskTreeMap disktreemapdata={data} onBlockClick={first} />);
  expect(chart.setOption.mock.calls.at(-1)[0].series[0].data).toEqual(data);
  chart.on.mock.calls.at(-1)[1]({ componentType: 'series', seriesType: 'treemap' });
  expect(first).toHaveBeenCalledTimes(1);
  rerender(<DiskTreeMap disktreemapdata={data} onBlockClick={second} />);
  const click = chart.on.mock.calls.at(-1)[1];
  click({ componentType: 'series', seriesType: 'treemap' });
  click({ componentType: 'breadcrumb' });
  expect(first).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(1);
  unmount();
  expect(chart.dispose).toHaveBeenCalledTimes(2);
});
