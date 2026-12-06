// assets/charts.js —— 积分激励体系可视化
(function () {
  var style = getComputedStyle(document.documentElement);
  var accent = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var accent3 = style.getPropertyValue('--accent3').trim();
  var accent4 = style.getPropertyValue('--accent4').trim();
  var accent5 = style.getPropertyValue('--accent5').trim();
  var ink = style.getPropertyValue('--ink').trim();
  var muted = style.getPropertyValue('--muted').trim();

  function donut(id, data, centerLabel) {
    var el = document.getElementById(id);
    if (!el || !window.echarts) return;
    var chart = echarts.init(el, null, { renderer: 'svg' });
    chart.setOption({
      animation: false,
      color: [accent, accent2, accent3, accent4, accent5],
      tooltip: { trigger: 'item', appendToBody: true, formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: 0, textStyle: { color: ink, fontSize: 12 } },
      series: [{
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        label: { color: ink, fontSize: 12, formatter: '{b}\n{d}%' },
        labelLine: { lineStyle: { color: muted } },
        data: data
      }],
      graphic: {
        type: 'text', left: 'center', top: '38%',
        style: { text: centerLabel, fill: muted, fontSize: 13, fontWeight: 600, textAlign: 'center' }
      }
    });
    window.addEventListener('resize', function () { chart.resize(); });
  }

  // 积分产出结构
  donut('chart-earn', [
    { value: 35, name: '项目副本' },
    { value: 25, name: '工具关卡' },
    { value: 18, name: '每日挑战' },
    { value: 12, name: '连击加成' },
    { value: 10, name: '作品评优/亲子' }
  ], '产出侧');

  // 积分消耗结构
  donut('chart-spend', [
    { value: 38, name: '精灵养成' },
    { value: 28, name: '工作台装扮' },
    { value: 18, name: '解锁主题项目' },
    { value: 16, name: '线下兑换' }
  ], '消耗侧');
})();
