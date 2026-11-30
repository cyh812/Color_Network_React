import React, { useEffect, useState } from 'react';
import ReactEcharts from 'echarts-for-react';
import { EMPTY_NODE, getNodeDetails } from './nodeDetails';
import { toggleColorSelection } from './linkedViews';


const RelationshipGraph = React.memo(({
  Option,
  setIsNodeChanged,
  setNodeData,
  setdisktreemapdata,
  setSelectedNodeNames,
  onColorNodeSelect,
  onNetworkChange,
}) => {
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const dataset = Option >= 5 ? 5 : [2, 3, 4].includes(Option) ? Option : 1;
    setNodes([]);
    setLinks([]);
    setError('');
    setNodeData(EMPTY_NODE);
    setSelectedNodeNames([]);
    onNetworkChange?.({ nodes: [], links: [] });
    setIsNodeChanged(value => !value);
    const load = async type => {
      const response = await fetch(`${process.env.PUBLIC_URL || ''}/data/${type}${dataset}.json`, { signal: controller.signal });
      if (!response.ok) throw new Error(`Failed to load ${type}${dataset}.json`);
      return response.json();
    };
    Promise.all([load('nodes'), load('links')]).then(([nextNodes, nextLinks]) => {
      if (controller.signal.aborted) return;
      setNodes(nextNodes);
      setLinks(nextLinks);
      onNetworkChange?.({ nodes: nextNodes, links: nextLinks });
    }).catch(error => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, [Option, setNodeData, setSelectedNodeNames, setIsNodeChanged, onNetworkChange]);

  const ecOption = {
    tooltip: {},
    animationDurationUpdate: 500,
    animationEasingUpdate: 'quinticInOut',
    series: [
      {
        type: 'graph',
        layout: 'force',
        roam: true,
        force: {
          repulsion: 400,
          gravity: 0.1,
        },
        label: {
          show: true,
          fontSize: 6,
          color: "rgba(0, 0, 0, 0.7)",
          formatter: function (params) {
            if (params.data.symbolSize === 0) {
              return params.data.value;
            }

          }
        },
        symbolSize: 50,
        edgeSymbol: ['circle'],
        edgeSymbolSize: [4, 10],
        edgeLabel: {
          normal: { show: false },
        },
        data: nodes, // Use the loaded nodes data here
        links: links, // Use the loaded links data here
      },
    ],
  };

  const handleClick = params => {
    if (params.dataType !== 'node') return;
    const node = nodes.find(item => item.name === params.data?.name);
    if (!node) return;
    const { details, record } = getNodeDetails(node, links);
    setNodeData(details);
    setIsNodeChanged(value => !value);
    if (node.symbol !== 'rect') {
      onColorNodeSelect?.();
      setSelectedNodeNames(current => toggleColorSelection(current, node.name));
    }
    if (record) {
        const disktreemapdata =
          [
            {
              "value": record.data['立轴'] + record.data['团扇'] + record.data['册页'] + record.data['手卷'],
              "name": "形制",
              itemStyle: {
                color: '#7a8645', // 设置 Category A 块的颜色为红色
              },
              "children": [
                {
                  "value": record.data['立轴'],
                  "name": "立轴",
                },
                {
                  "value": record.data['团扇'],
                  "name": "团扇",
                },
                {
                  "value": record.data['册页'],
                  "name": "册页",
                },
                {
                  "value": record.data['手卷'],
                  "name": "手卷",
                },
              ]
            },
            {
              "value": record.data['绢本'] + record.data['纸本'],
              "name": "材质",
              itemStyle: {
                color: '#943328', 
              },
              "children": [
                {
                  "value": record.data['绢本'],
                  "name": "绢本",
                },
                {
                  "value": record.data['纸本'],
                  "name": "纸本",
                },
              ]
            },
            {
              "value": record.data['大青绿'] + record.data['浅设色'] + record.data['水墨'] + record.data['水墨浅绛'] + record.data['线描'] + record.data['小青绿'] + record.data['重设色'],
              "name": "类型",
              itemStyle: {
                color: '#879498', 
              },
              "children": [
                {
                  "value": record.data['大青绿'],
                  "name": "大青绿",
                },
                {
                  "value": record.data['浅设色'],
                  "name": "浅设色",
                },
                {
                  "value": record.data['水墨'],
                  "name": "水墨",
                },
                {
                  "value": record.data['水墨浅绛'],
                  "name": "水墨浅绛",
                },
                {
                  "value": record.data['线描'],
                  "name": "线描",
                },
                {
                  "value": record.data['小青绿'],
                  "name": "小青绿",
                },
                {
                  "value": record.data['重设色'],
                  "name": "重设色",
                },
              ]
            },

            {
              "value": record.data.id.length,
              "name": "朝代",
              itemStyle: {
                color: '#85523f', 
              },
              "children": [
                {
                  "value": record.data.id.length,
                  "name": "宋朝",
                },
              ]
            },
            {
              "value": record.data.id.length,
              "name": "题材",
              itemStyle: {
                color: '#8b693e', 
              },
              "children": [
                {
                  "value": record.data.id.length,
                  "name": "山水",
                },
              ]
            },
          ];
      setdisktreemapdata(disktreemapdata);
    } else {
      setdisktreemapdata([]);
    }
  };

  if (error) return <div role="alert">{error}</div>;
  return (
    <ReactEcharts notMerge onEvents={{ click: handleClick }} option={ecOption} style={{ width: '100%', height: '100%' }} />
  );
});

export default RelationshipGraph;
