// assets/charts.js —— 启蒙工作台数据可视化
(function () {
  var style = getComputedStyle(document.documentElement);
  var accent = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var accent3 = style.getPropertyValue('--accent3').trim();
  var ink = style.getPropertyValue('--ink').trim();
  var muted = style.getPropertyValue('--muted').trim();
  var rule = style.getPropertyValue('--rule').trim();

  // --- Chart: 五维能力雷达 ---
  var radarEl = document.getElementById('chart-radar');
  if (radarEl && window.echarts) {
    var radar = echarts.init(radarEl, null, { renderer: 'svg' });
    radar.setOption({
      animation: false,
      color: [accent, accent2],
      tooltip: { appendToBody: true },
      legend: {
        data: ['入门水平（3-4岁）', '进阶目标（7-8岁）'],
        bottom: 0,
        textStyle: { color: ink, fontSize: 13 }
      },
      radar: {
        indicator: [
          { name: '语言表达', max: 100 },
          { name: '数学逻辑', max: 100 },
          { name: '科学探究', max: 100 },
          { name: '艺术创造', max: 100 },
          { name: '社会情感', max: 100 }
        ],
        center: ['50%', '48%'],
        radius: '62%',
        axisName: { color: ink, fontSize: 14, fontWeight: 600 },
        splitLine: { lineStyle: { color: rule } },
        splitArea: { areaStyle: { color: ['rgba(255,255,255,0.4)', 'rgba(255,138,91,0.03)'] } },
        axisLine: { lineStyle: { color: rule } }
      },
      series: [{
        type: 'radar',
        data: [
          {
            value: [45, 40, 35, 55, 50],
            name: '入门水平（3-4岁）',
            areaStyle: { color: 'rgba(255,138,91,0.18)' },
            lineStyle: { color: accent, width: 2 },
            itemStyle: { color: accent }
          },
          {
            value: [85, 82, 78, 88, 86],
            name: '进阶目标（7-8岁）',
            areaStyle: { color: 'rgba(91,141,239,0.15)' },
            lineStyle: { color: accent2, width: 2 },
            itemStyle: { color: accent2 }
          }
        ]
      }]
    });
    window.addEventListener('resize', function () { radar.resize(); });
  }
})();
