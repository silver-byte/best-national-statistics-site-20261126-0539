// main.js — 全国统计数据网站 哈希路由入口
//
// 职责：
//   1. 在页面加载及 hashchange 时解析当前路由（#/xxx）。
//   2. 调用 views.js 中 VIEWS 对应的 render 函数，把返回的 HTML
//      注入到 <main id="view"> 元素。
//   3. 根据当前路由为顶部导航设置 active 状态。
//   4. 控件（年份切换、指标下拉、图表类型切换、可排序表格等）由
//      views.js 自行通过 document 事件委托处理；main.js 只负责路由
//      与调用正确的渲染函数，不重复绑定控件。

(function () {
  'use strict';

  var VIEW = document.getElementById('view');
  var NAV_LINKS = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[data-route]'));
  var VIEWS = window.VIEWS;

  // 路由表：hash 片段 -> 渲染函数
  var ROUTES = {
    '': VIEWS.home,
    gdp: VIEWS.gdp,
    population: VIEWS.population,
    employment: VIEWS.employment,
    prices: VIEWS.prices,
    income: VIEWS.income,
    industry: VIEWS.industry,
    trade: VIEWS.trade,
    regions: VIEWS.regions,
    explorer: VIEWS.explorer
  };

  var DEFAULT = VIEWS.home;

  // 从 location.hash 提取路由片段，如 "#/gdp" -> "gdp"，"#/" -> ""
  function parseRoute() {
    var raw = location.hash.replace(/^#\/?/, '');
    // 丢弃子路径或查询参数，仅保留第一段
    var seg = raw.split('/')[0].split('?')[0];
    return seg;
  }

  function setActive(route) {
    NAV_LINKS.forEach(function (a) {
      var isActive = a.getAttribute('data-route') === route;
      if (isActive) {
        a.setAttribute('aria-current', 'page');
        a.classList.add('active');
      } else {
        a.removeAttribute('aria-current');
        a.classList.remove('active');
      }
    });
  }

  function render() {
    var route = parseRoute();
    var renderFn = ROUTES[route] || DEFAULT;
    if (!renderFn) return;
    VIEW.innerHTML = renderFn();
    setActive(route);
  }

  function bindEvents() {
    window.addEventListener('hashchange', render);
  }

  // 初始化：补全空 hash，并渲染首屏
  function init() {
    if (!location.hash) {
      history.replaceState(null, '', '#/');
    }
    bindEvents();
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();