# 全国统计数据网站

全国统计数据网站（National Statistical Data Site）是一个纯前端、静态的国民经济与社会发展数据可视化网站。它汇总了中华人民共和国国家统计局公开发布的 2024 年统计公报及 2025 年月度统计资料，以手写 SVG 图表（无第三方依赖）呈现国内生产总值、人口、就业、物价、收入与消费、工业与投资、对外贸易及 31 个省份地区数据。

## 站点内容

- **总览（#/）**：核心指标 Dashboard，汇总 GDP、人口、就业、收入、贸易等 2024 年最新数据。
- **国内生产总值（#/gdp）**：GDP 总量、增速、三次产业构成与分季度走势。
- **人口（#/population）**：人口总量、出生/死亡率、性别比、城乡分布与城镇化率。
- **就业与工资（#/employment）**：城镇新增就业、调查失业率、农民工总量。
- **物价（#/prices）**：CPI 与 PPI 月度同比指数。
- **收入与消费（#/income）**：人均可支配收入、人均消费支出及其八大类构成。
- **工业与投资（#/industry）**：规模以上工业增加值、高技术/装备制造业与固定资产投资增速。
- **对外贸易（#/trade）**：进出口总额、顺差与年度趋势。
- **地区数据（#/regions）**：31 个省份 2024 年地区生产总值排名。
- **数据浏览器（#/explorer）**：按年交互查询的指标浏览器。

站点基于轻量哈希路由（`main.js`），各视图由 `views.js` 渲染，图表由 `charts.js` 的手写 SVG 库生成，全部使用本地静态资源，无任何网络请求。

## 如何运行

在 `app/` 目录下启动一个静态文件服务器，然后浏览器打开：

```bash
cd app
python3 -m http.server 8000
```

然后访问 http://localhost:8000/ 。

## 数据来源

全部数据来自中华人民共和国国家统计局（国家统计局）公开发布的：

- 《中华人民共和国 2024 年国民经济和社会发展统计公报》
- 2025 年月度统计资料

各项数据均标注统计口径（年度/月度）与统计周期，仅供学习参考。最新完整数据请以国家统计局官方发布为准。

## 徽章

[![make.fun](https://img.shields.io/badge/make-fun-ff69b4.svg)](https://example.com/make.fun)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-1.0.0-brightgreen.svg)](https://example.com/releases)