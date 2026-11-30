import React, { useCallback, useState } from 'react';
import './App.css';
import './Components/select.css';

import Toolbar from './Components/Toolbar';
import ChildCard from './Components/ChildCard';
import RelationshipGraph from './Echarts/RealtionshipGraph';
//import BarChart from './Echarts/BarChart';
import HeatMap from './Echarts/HeatMap';
import Sankey from './Echarts/Sankey';
import Scatter from './Echarts/Scatter';
import Node from './Components/Node';
import TreeMap from './Echarts/TreeMap';
import DiskTreeMap from './Echarts/DiskTreeMap';
import BarChart from './Echarts/BarChart'
import BarChart2 from './Echarts/BarChart2';
import Artwork from './Components/Artwork';
import RGB from './Components/RGB'
import ColorConverter from './Components/ColorConverter'
import Slider from './Components/Slider'
import { EMPTY_NODE } from './Echarts/nodeDetails';

function App() {
  const [Option, setOption] = useState(1);
  const [networkThreshold, setNetworkThreshold] = useState(1);
  const [chartSelection, setChartSelection] = useState(0);
  const handleColorNodeSelect = useCallback(() => {
    setChartSelection(value => value + 1);
  }, []);
  const [treemapshow, settreemapshow] = useState(false)
  const [artworkshow, setartworkshow] = useState(false)
  const handleStatisticsClick = useCallback(() => {
    if (treemapshow) setartworkshow(true);
  }, [treemapshow]);
  const [selectedNodeNames, setSelectedNodeNames] = useState([]);
  const [networkData, setNetworkData] = useState({ nodes: [], links: [] });
  const [nodeData, setNodeData] = useState(EMPTY_NODE);
  const [disktreemapdata, setdisktreemapdata] = useState([
    {
      "value": 4,
      "name": "形制",
      itemStyle: {
        color: '#7a8645', // 设置 Category A 块的颜色为红色
      },
      "children": [
        {
          "value": 1,
          "name": "立轴",
        },
        {
          "value": 1,
          "name": "团扇",
        },
        {
          "value": 1,
          "name": "册页",
        },
        {
          "value": 1,
          "name": "手卷",
        },
      ]
    },
    {
      "value": 2,
      "name": "材质",
      itemStyle: {
        color: '#943328',
      },
      "children": [
        {
          "value": 1,
          "name": "绢本",
        },
        {
          "value": 1,
          "name": "纸本",
        },
      ]
    },
    {
      "value": 7,
      "name": "类型",
      itemStyle: {
        color: '#879498',
      },
      "children": [
        {
          "value": 1,
          "name": "大青绿",
        },
        {
          "value": 1,
          "name": "浅设色",
        },
        {
          "value": 1,
          "name": "水墨",
        },
        {
          "value": 1,
          "name": "水墨浅绛",
        },
        {
          "value": 1,
          "name": "线描",
        },
        {
          "value": 1,
          "name": "小青绿",
        },
        {
          "value": 1,
          "name": "重设色",
        },
      ]
    },

    {
      "value": 1,
      "name": "朝代",
      itemStyle: {
        color: '#85523f',
      },
      "children": [
        {
          "value": 1,
          "name": "宋朝",
        },
      ]
    },
    {
      "value": 1,
      "name": "题材",
      itemStyle: {
        color: '#8b693e',
      },
      "children": [
        {
          "value": 1,
          "name": "山水",
        },
      ]
    },
  ]);
  const [isNodeChanged, setIsNodeChanged] = useState(false);

  const setSelectedOption = (event) => {
    setChartSelection(0);
    const t = Option + 1
    setOption(t);
  }

  const handleNetworkSliderChange = (value) => {
    setNetworkThreshold(value);
    setSelectedOption(value);
  };

  // const setSelectedOption2 = () => {
  //   setOption('2');
  // }



  return (
    <div className="App">
      <div className="header">
        <h2>CHINESE PAINTING COLOR VISUALIZATION PLATFORM</h2>
      </div>
      <Toolbar setSelectedOption={setSelectedOption}></Toolbar>
      <div className="main-content">
        <div id='node-attributes' className='card'>
          <h3>Node Attributes</h3>
          <ChildCard title="CURRENT NODE">
            <Node nodedata={nodeData} isNodeChanged={isNodeChanged} />
          </ChildCard>
          <div className="horizontal-flex">
            <ChildCard title="DEGREE" style={{ flex: '1', marginTop: '0', marginRight: '5px' }}>

              {
                chartSelection > 0 && <BarChart refreshKey={chartSelection} />
              }
            </ChildCard>
            <ChildCard title="EC" style={{ flex: '1', marginTop: '0', marginLeft: '5px' }}>
              {
                chartSelection > 0 && <BarChart2 refreshKey={chartSelection} />
              }
            </ChildCard>
          </div>
        </div>
        <div id='color-network' className='card'>
          <div id="color-network-2">
            <h3>Color Network</h3><Slider setSelected={handleNetworkSliderChange}></Slider> <button onClick={setSelectedOption}>Transform</button>
          </div>
          <div className="chart-slot">
          <RelationshipGraph
            Option={Option}
            setIsNodeChanged={setIsNodeChanged}
            setNodeData={setNodeData}
            setdisktreemapdata={setdisktreemapdata}
            setSelectedNodeNames={setSelectedNodeNames}
            onColorNodeSelect={handleColorNodeSelect}
            onNetworkChange={setNetworkData}
          />
          </div>
        </div>
        <div id='node-heatmap' className='card'>
          <div id="node-heatmap-2">
            <h3>Node Heatmap</h3>
          </div>
          <div className="chart-slot">
            {networkThreshold < 0.35 && <HeatMap colors={selectedNodeNames} network={networkData} />}
          </div>

        </div>
        <div id='color-space' className='card'>
          <div id='color-space-2'>
            <h3>Color Space</h3><ColorConverter></ColorConverter>
          </div>
          <div className="chart-slot"><Scatter /></div>
        </div>
        <div id='color-search' className='card'>
          <div id='color-search-2'>
            <h3>Color Search</h3><RGB onSearch={() => settreemapshow(true)} />
          </div>
          <div className="chart-slot color-search-tree">
            {treemapshow && <TreeMap id="tree-map" />}
          </div>
          <ChildCard title="NODE STATISTICS" contentStyle={{ height: 200 }}>
            <DiskTreeMap
              disktreemapdata={disktreemapdata}
              onBlockClick={handleStatisticsClick}
            />
          </ChildCard>
          <ChildCard title="PAINTING/PIGMENT INFORMATION" style={{ height: '280px', background: 'rgb(244, 237, 229)' }} contentStyle={{ paddingRight: 6, scrollbarGutter: 'auto', overflow: 'hidden' }}>
            {
              artworkshow && <Artwork></Artwork>
            }

          </ChildCard>
        </div>
        <div id='multidimensional-linkage-view' className='card'>
          <div className="linked-view-heading">
            <h3>Color Attribute Distribution View</h3>
            <div className="selection-controls">
              <span>已选 {selectedNodeNames.length} 色</span>
              <button disabled={!selectedNodeNames.length} onClick={() => setSelectedNodeNames([])}>清空</button>
            </div>
          </div>
          <div className="chart-slot"><Sankey colors={selectedNodeNames} network={networkData} /></div>
        </div>
      </div>
    </div>
  );
}

export default App;
