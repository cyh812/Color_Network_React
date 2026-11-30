import React, { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import { buildHeatmap } from './linkedViews';

const EMPTY_NETWORK = { nodes: [], links: [] };
export default function HeatMap({ colors = [], network = EMPTY_NETWORK }) {
  const { rows, columns, data, max } = useMemo(() => buildHeatmap(network, colors), [network, colors]);
  if (!columns.length) return <div className="linked-view-empty">点击网络中的色彩节点查看连接边权；再次点击取消选择。</div>;
  const axis = nodes => ({
    type: 'category', data: nodes.map(node => node.name),
    axisTick: { show: false }, axisLine: { show: false },
    axisLabel: {
      interval: 0, fontSize: 10,
      formatter: (value, index) => `{color${index}|} ${value}`,
      rich: Object.fromEntries(nodes.map((node, index) => [`color${index}`, {
        width: 8, height: 8, borderRadius: 4, backgroundColor: node.itemStyle.color,
      }])),
    },
  });
  const option = {
    animation: false,
    grid: { left: 65, right: rows.length > 20 ? 28 : 10, top: 10, bottom: columns.length > 8 ? 80 : 55 },
    tooltip: { confine: true, formatter: params => {
      const [x, y, weight] = params.value;
      return `${columns[x].name} ↔ ${rows[y].name}<br/>边权：${weight}`;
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
