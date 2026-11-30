import React, { useEffect } from 'react';
import * as echarts from 'echarts';

function DiskTreeMap({
  disktreemapdata, 
  onBlockClick
}) {
  useEffect(() => {
    // 创建一个ECharts实例并将其挂载到指定的DOM元素上
    const chartContainer = document.getElementById('echarts-disktreemap');
    const chart = echarts.init(chartContainer);


    // 定义图表配置项
    const option = {
      legend: {
        show: false // 将legend的show属性设置为false以隐藏索引条
      },
      series: [
        {
          breadcrumb: {
            show: false // 将breadcrumb的show属性设置为false以隐藏层次结构黑条
          },
          left: 0,
          right: 1,
          top: 1,
          bottom: 0,
          name: 'Disk Usage',
          type: 'treemap',
          label: {
            show: true,
            formatter: '{b}'
          },
          upperLabel: {
            show: true,
            height: 15
          },
          itemStyle: {
            borderColor: '#fff'
          },
          levels: [
            {
              itemStyle: {
                borderColor: '#fff',
                borderWidth: 0,
                gapWidth: 0.1
              },
              upperLabel: {
                show: false
              }
            },
            {
              itemStyle: {
                borderColor: '#efe3d0',
                borderWidth: 5,
                gapWidth: 0.5
              },
              emphasis: {
                itemStyle: {
                  borderColor: '#ddd'
                }
              }
            },
            {
              colorSaturation: [0.35, 0.5],
              itemStyle: {
                borderWidth: 5,
                gapWidth: 0.5,
                borderColorSaturation: 0.6
              }
            }
          ],
          data: disktreemapdata
        }
      ]
    }

    // 使用配置项渲染图表
    chart.setOption(option);
    chart.on('click', params => {
      if (params.componentType === 'series' && params.seriesType === 'treemap') {
        onBlockClick?.();
      }
    });
    // console.log('data:',option);
    // 在组件卸载时销毁图表，防止内存泄漏
    return () => {
      chart.dispose();
    };
  }, [disktreemapdata, onBlockClick]);
  return (
    <div id="echarts-disktreemap" style={{ width: '100%', height: '200px' }}></div>
  );
};

export default DiskTreeMap;
