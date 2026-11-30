import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { EMPTY_NODE } from '../Echarts/nodeDetails';
import './Node.css';

function Node({ nodedata = EMPTY_NODE }) {
  const chartElement = useRef(null);
  const chart = useRef(null);
  useEffect(() => {
    chart.current = echarts.init(chartElement.current);
    const resize = () => chart.current?.resize();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(chartElement.current);
    window.addEventListener('resize', resize);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      chart.current.dispose();
      chart.current = null;
    };
  }, []);
  useEffect(() => {
    chart.current.setOption({
      color: ['#b6a789'], tooltip: { trigger: 'axis' },
      grid: { left: 0, right: 5, bottom: 0, top: 5, containLabel: true },
      xAxis: { type: 'value', show: false },
      yAxis: { type: 'category', data: ['Degree', 'BC', 'CC', 'EC', 'Strength'],
        axisTick: { show: false }, axisLine: { show: false } },
      series: [{ type: 'bar', data: nodedata.bardata, itemStyle: { borderRadius: 9 },
        label: { show: false } }],
    }, true);
  }, [nodedata]);
  return <div className="node-details">
    <div className="node">
      <div className="node-left">
        <div className="circle" style={{ backgroundColor: nodedata.color }}><div className="circle-text">{nodedata.name}</div></div>
        <div className="rgb-values"><span>R:{nodedata.rgb.r}</span><span>G:{nodedata.rgb.g}</span><span>B:{nodedata.rgb.b}</span></div>
      </div>
      <div ref={chartElement} id="node-right" />
    </div>
  </div>;
}
export default Node;
