# Custom New Tab (Edge)

一个可定制的 Edge 新标签页扩展，支持搜索引擎切换、自定义背景和圆形快捷方式卡片（类似 Infinity 新标签页 Pro 风格）。

## 功能
- 覆盖新标签页，展示玻璃拟态风格界面
- 搜索栏可切换 Bing / Google / 百度
- 背景图片可上传、更换、重置
- 自定义快捷地址，圆形图标自动抓取站点 favicon，支持一键删除

## 使用方式
1. 打开 Edge → 右上角“扩展” → 管理扩展 → 开启“开发人员模式”。
2. 点击“加载解压缩的扩展”，选择本项目目录 `D:\Edge\Master\NewTab`。
3. 新开一个标签页即可看到定制界面。

## 开发
- 主要文件：`manifest.json`、`newtab.html`、`newtab.css`、`newtab.js`。
- 图标位于 `icons/`，如需替换可放置同名 PNG（16/48/128）。
