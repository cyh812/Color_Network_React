import React, { useMemo } from 'react';
import ReactEcharts from 'echarts-for-react';
import { buildAttributeSankey, SANKEY_LAYERS } from './linkedViews';

const EMPTY_NETWORK = { nodes: [], links: [] };
export default function Sankey({ colors = [], network = EMPTY_NETWORK }) {
  const { nodes, links } = useMemo(() => buildAttributeSankey(network, colors), [network, colors]);
  if (!nodes.length) return <div className="linked-view-empty"></div>;
  const headers = <div className="sankey-layer-headings">{SANKEY_LAYERS.map(layer => <span key={layer.name}>{layer.name}</span>)}</div>;
  // ECharts divides by the layer total during layout; an all-zero diagram needs a zero-only placeholder.
  if (!links.some(link => link.value > 0)) return <div className="sankey-four-layers">
    {headers}
    <div className="sankey-zero-columns">{SANKEY_LAYERS.map((layer, depth) => <div key={layer.name}>
      {nodes.filter(node => node.depth === depth).map(node => <div className="sankey-zero-node" key={node.name}>
        <i style={{ backgroundColor: node.itemStyle.color }} />{node.displayName}<span>0</span>
      </div>)}
    </div>)}</div>
  </div>;
  const option = {
    animationDurationUpdate: 300,
    tooltip: { trigger: 'item', confine: true },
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
