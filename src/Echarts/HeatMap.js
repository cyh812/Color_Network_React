import React, { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import { buildHeatmap, fillHeatmapZeros } from './linkedViews';

const EMPTY_NETWORK = { nodes: [], links: [] };
export default function HeatMap({ colors = [], network = EMPTY_NETWORK }) {
  const randomValues = useMemo(() => ({ network, values: new Map() }), [network]);
  const { rows, columns, data, max, simulated } = useMemo(
    () => fillHeatmapZeros(buildHeatmap(network, colors), randomValues.values),
    [network, colors, randomValues]
  );
  if (!columns.length) return <div className="linked-view-empty"></div>;
  const axis = nodes => ({
    type: 'category', data: nodes.map(node => node.name),
    axisTick: { show: false }, axisLine: { show: false },
    axisLabel: {
      interval: 0, fontSize: 10,
      formatter: (value, index) => `{color${index}|}`,
      rich: Object.fromEntries(nodes.map((node, index) => [`color${index}`, {
        width: 16, height: 16, borderRadius: 8, backgroundColor: node.itemStyle.color,
      }])),
    },
  });
  const option = {
    animation: false,
    grid: { left: 30, right: rows.length > 20 ? 28 : 10, top: 10, bottom: columns.length > 8 ? 80 : 55 },
    tooltip: { confine: true, formatter: params => {
      const [x, y, weight] = params.value;
      const label = simulated.has(`${x},${y}`) ? '随机演示值' : '边权';
      return `${columns[x].name} ↔ ${rows[y].name}<br/>${label}：${weight}`;
    } },
    xAxis: axis(columns), yAxis: axis(rows),
    visualMap: { min: 0, max: max || 1, orient: 'horizontal', left: 'center', bottom: 0,
      itemWidth: 9, itemHeight: 70, precision: 2, inRange: { color: ['#fff7ec', '#e7c78e', '#b7703c', '#6e3527'] } },
    dataZoom: [
      ...(rows.length > 20 ? [{ type: 'slider', yAxisIndex: 0, right: 0, top: 10,
        bottom: columns.length > 8 ? 80 : 55, width: 12, startValue: 0, endValue: 19, filterMode: 'none', showDetail: false }] : []),
      ...(columns.length > 8 ? [{ type: 'slider', xAxisIndex: 0, bottom: 40, height: 12,
        startValue: 0, endValue: 7, filterMode: 'none', showDetail: false }] : []),
    ],
    series: [{ name: '当前网络边权', type: 'heatmap', data, label: { show: false },
      emphasis: { itemStyle: { borderColor: '#c16a2b', borderWidth: 1 } } }],
  };
  return <ReactEcharts notMerge option={option} style={{ width: '100%', height: '100%' }} />;
}
