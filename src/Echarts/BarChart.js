import React, { useEffect } from 'react';
import * as echarts from 'echarts';

const BarChart = ({ refreshKey = 0 }) => {
  useEffect(() => {
    // 创建一个ECharts实例并将其挂载到指定的DOM元素上
    const chartContainer = document.getElementById('echarts-bar-chart');
    const chart = echarts.init(chartContainer);

    // 定义图表配置项
    const option = {
      grid: {
        left: 0,
        right: 0,
        bottom: -25,
        top:0,
        containLabel: true
      },
      title: {
        show: false,
      },
      xAxis: {
        type: 'value',
        show: false,
      },
      yAxis: {
        show: true,
        type: 'category',
        splitLine: {
          show: false // 设置为false即可隐藏y轴上的网格线
        },
        axisTick: {
          show: false
        },
        axisLine: {
          show: false // 设置为false即可隐藏x轴线
        },
        data: ['C46', 'C44', 'C45', 'C43', 'C48', 'C47', 'C34', 'C37', 'C36', 'C40', 'C35', 'C38', 'C41', 'C33', 'C42'],
        // data: ['C163', 'C156', 'C158', 'C80', 'C77', 'C78', 'C94', 'C56', 'C1', 'C74', 'C9', 'C23', 'C14', 'C8', 'C18','C33'],
      },
      series: [
        {
          data: [
            {
              value: 5,
              itemStyle: {
                color: '#321505'
              }
            },
            {
              value: 5,
              itemStyle: {
                color: '#856012'
              }
            },
            {
              value: 6,
              itemStyle: {
                color: '#362509'
              }
            },
            {
              value: 6,
              itemStyle: {
                color: '#555500'
              }
            },
            {
              value: 6,
              itemStyle: {
                color: '#7f3f00'
              }
            },
            {
              value: 6,
              itemStyle: {
                color: '#59410a'
              }
            },
            {
              value: 8,
              itemStyle: {
                color: '#152826'
              }
            },
            {
              value: 8,
              itemStyle: {
                color: '#5b6347'
              }
            },
            {
              value: 8,
              itemStyle: {
                color: '#458260'
              }
            },
            {
              value: 8,
              itemStyle: {
                color: '#1b5862'
              }
            },
            {
              value: 10,
              itemStyle: {
                color: '#144238'
              }
            },
            {
              value: 10,
              itemStyle: {
                color: '#123c4c'
              }
            },
            {
              value: 10,
              itemStyle: {
                color: '#7f0000'
              }
            },
            {
              value: 10,
              itemStyle: {
                color: '#38664c'
              }
            },
            {
              value: 11,
              itemStyle: {
                color: '#be9448'
              }
            }
          ],
          // data: [
          //   {
          //     value: 3,
          //     itemStyle: {
          //       color: 'rgb(87,95,84)'
          //     }
          //   },
          //   {
          //     value: 3,
          //     itemStyle: {
          //       color: 'rgb(191,191,127)'
          //     }
          //   },
          //   {
          //     value: 3,
          //     itemStyle: {
          //       color: 'rgb(255,170,170)'
          //     }
          //   },
          //   {
          //     value: 3,
          //     itemStyle: {
          //       color: 'rgb(104,90,64)'
          //     }
          //   },
          //   {
          //     value: 3,
          //     itemStyle: {
          //       color: 'rgb(164,122,74)'
          //     }
          //   },
          //   {
          //     value: 3,
          //     itemStyle: {
          //       color: 'rgb(46,37,40)'
          //     }
          //   },
          //   {
          //     value: 4,
          //     itemStyle: {
          //       color: 'rgb(170,156,127)'
          //     }
          //   },
          //   {
          //     value: 4,
          //     itemStyle: {
          //       color: 'rgb(114,78,78)'
          //     }
          //   },
          //   {
          //     value: 75,
          //     itemStyle: {
          //       color: 'rgb(10,10,10)'
          //     }
          //   },
          //   {
          //     value: 75,
          //     itemStyle: {
          //       color: 'rgb(136,108,60)'
          //     }
          //   },
          //   {
          //     value: 76,
          //     itemStyle: {
          //       color: 'rgb(164,143,115)'
          //     }
          //   },
          //   {
          //     value: 81,
          //     itemStyle: {
          //       color: 'rgb(73,57,42)'
          //     }
          //   },
          //   {
          //     value: 83,
          //     itemStyle: {
          //       color: 'rgb(120,98,75)'
          //     }
          //   },
          //   {
          //     value: 84,
          //     itemStyle: {
          //       color: 'rgb(136,114,90)'
          //     }
          //   },
          //   {
          //     value: 84,
          //     itemStyle: {
          //       color: 'rgb(151,127,99)'
          //     }
          //   },
          //   {
          //     value: 87,
          //     itemStyle: {
          //       color: 'rgb(94,87,81)'
          //     }
          //   }
          // ],
          type: 'bar',
          barWidth: 10,  // 控制柱子宽度
          itemStyle: {
            emphasis: {
              barBorderRadius: 9
            },
            normal: {
              barBorderRadius: 9
            }
          },
          label: {
            show: false,
            position: 'right',  // 标签位置
            color: '#333',  // 标签文字颜色
          },
        },
      ],
    };

    // 使用配置项渲染图表
    // Demo values are independent of network metrics and the heatmap.
    option.series[0].data = option.series[0].data.map(item => ({
      ...item, value: Math.floor(Math.random() * 20) + 1,
    }));
    chart.setOption(option);

    // 在组件卸载时销毁图表，防止内存泄漏
    return () => {
      chart.dispose();
    };
  }, [refreshKey]);

  return (
    <div id="echarts-bar-chart" style={{ width: '100%', height: '350px' }}></div>
  );
};

export default BarChart;
