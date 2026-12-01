import React, { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import { buildAttributeSankey, SANKEY_LAYERS } from './linkedViews';

const EMPTY_NETWORK = { nodes: [], links: [] };
export default function Sankey({ colors = [], network = EMPTY_NETWORK }) {
  const { nodes, links } = useMemo(() => buildAttributeSankey(network, colors), [network, colors]);
  if (!nodes.length) return <div className="linked-view-empty"></div>;
  const headers = <div className="sankey-layer-headings">{SANKEY_LAYERS.map(layer => <span key={layer.name}>{layer.name}</span>)}</div>;
  const option = {
    animationDurationUpdate: 300,
    tooltip: { trigger: 'item', confine: true, formatter: params => {
      if (params.dataType !== 'edge') return params.data.displayName;
      const { source, target, value, simulatedValue } = params.data;
      const label = name => nodes.find(node => node.name === name)?.displayName || name;
      return `${label(source)} → ${label(target)}：${value}${simulatedValue ? '<br/>其中随机演示：' + simulatedValue : ''}`;
    } },
    series: [{ type: 'sankey', data: nodes, links, left: 15, right: 65,
      top: 12, bottom: 12, nodeWidth: 12, nodeGap: 16,
      nodeAlign: 'left', label: { fontSize: 10, formatter: params => params.data.displayName }, draggable: false,
      // Fixed layers and stable alphabetical order avoid layout changing with click order.
      layoutIterations: 0, emphasis: { focus: 'adjacency' },
      lineStyle: { color: 'source', opacity: 0.3, curveness: 0.5 } }],
  };
  const layerSize = Math.max(...SANKEY_LAYERS.map((layer, depth) => nodes.filter(node => node.depth === depth).length));
  return <div className="sankey-four-layers">
    {headers}
    <div className="linked-view-scroll sankey-scroll">
      <ReactEcharts notMerge option={option} style={{ width: '100%', height: '100%', minHeight: layerSize * 24 + 40 }} />
    </div>
  </div>;
}
