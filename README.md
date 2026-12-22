# Mermaid Studio · Mermaid 调色台

粘贴 Mermaid 源码，调整配色和布局，再复制为可编辑的 Markdown，或导出 SVG、PNG。想直接预览已有文档，可以使用 VS Code 和 Typora 的配套样式与自动预览功能。

**[打开在线调色台](https://stop-bullshit.github.io/mermaid-studio/)** · [下载离线 HTML](https://github.com/stop-bullshit/mermaid-studio/releases/latest/download/Mermaid-Studio.html) · [下载完整主题包](https://github.com/stop-bullshit/mermaid-studio/releases/latest/download/Mermaid-Studio-Kit.zip)

![Mermaid 调色台的源码区与实时预览区](docs/studio.png)

## 调整工作区

- **调整宽度**　左右拖动源码和预览之间的分隔线，或在分隔线获得焦点后按左右方向键。双击分隔线恢复默认宽度。
- **只看图表**　点击工具栏的「隐藏源码」，预览区会占满可用宽度。点击「显示源码」可恢复原来的文字和面板宽度。窄屏下两个面板上下排列，仍可收起源码。
- **阅读长时序图**　如果整图缩放后小于 80%，首次预览会优先保证文字大小。点「适应宽度」横向铺开、上下滚动，点「适应窗口」查看全图。切换配色时保持当前缩放比例。
- **放大预览**　点击预览区右上角的「放大预览」，图表会占满浏览器页面。仍可用加减按钮缩放，或点击百分比恢复原始尺寸。
- **全屏**　点击右上角的四角图标进入浏览器全屏。按 `Esc` 或点击「退出全屏」返回上一层，恢复原先的缩放比例和阅读位置。浏览器不支持或拒绝全屏时，自动使用页内放大。
- **离线使用**　用浏览器打开下载的 `Mermaid-Studio.html`，无需安装 Node.js。图表在浏览器内处理，应用不会上传图表源码。刷新或关闭页面前请先保存源码。

## 试一张图

将下面的内容粘贴进调色台，选择「Codex 风格」。也可以载入「长文本与多分支」示例，查看分流、汇合和换行效果。

```text
flowchart LR
    A[提交申请] --> B[资料齐全？]:::decision
    B -->|是| C[进入审核]:::green
    B -->|否| D[退回补充]:::orange
```

![同一张申请流程图的浅蓝和深紫两种配色](docs/preview.png)

整图有蓝、绿、黄、橙、粉、紫、灰 7 种配色，每种都有浅色和深色，共 [14 份主题 JSON](themes/)。给节点加 `:::blue`、`:::green`、`:::yellow`、`:::orange`、`:::pink`、`:::purple`、`:::gray` 或 `:::red` 可以单独指定颜色。[查看多色示例](examples/multicolor.md)

## 选择导出方式

| 用途 | 操作 |
| --- | --- |
| 在支持图内主题的编辑器中继续修改 | 选择「通用 Markdown」预览，再点「复制 Markdown」或「下载 .md」。编辑器需要支持图内 YAML 和相应的样式。 |
| 沿用编辑器中安装的配色 | 点击「复制 ELK 版」。它会为流程图附上布局、换行宽度和内边距，保留正文及颜色标记。希望判断框始终使用虚线圆角样式时，写成 `B[检查通过？]:::decision`。 |
| 分享当前排版 | 导出 SVG 可保留矢量图形。接收方的软件无法显示 SVG 中的文字或需要固定字体外观时，选 PNG。 |

一次处理一张图。已有文档可粘贴单个完整的 `mermaid` 代码块，旧式 `%%{init}%%` 指令需先移除。两种 Markdown 导出会应用不同的配置，建议保留原始文档。

深色模式会压暗时序图中 `rect` 和 `box` 的分区底色，保留源码里的颜色值。若接收方的 SVG 查看器不支持 CSS 滤镜，建议分享 PNG 以保留预览效果。

## 在编辑器里使用

| 预览环境 | 只用样式或主题 | 自动预览 |
| --- | --- | --- |
| [VS Code 内置预览](docs/vscode.md) | 工作区设置 `markdown.styles` 加载 [CSS](integrations/vscode/mermaid.css) | 安装 [1.2.2 VSIX](https://github.com/stop-bullshit/mermaid-studio/releases/download/v1.2.2/codex-mermaid-style-1.2.2.vsix)，包含样式和本地 Markdown 解析代码 |
| [Markdown Preview Enhanced](docs/vscode.md#markdown-preview-enhanced) | 在 `mermaidConfig` 合并 [主题 JSON](themes/) | 配好主题后，按需合并 [解析脚本](integrations/mpe/parser.js) |
| [Typora](docs/typora.md) | 把 [专用 CSS](integrations/typora/mermaid.css) 追加到用户主题，含编辑时预览被裁切的修复 | 可选 [非官方模块](integrations/typora/preview.js)，需要修改安装目录的启动页，安装前请先阅读指南 |
| 其他 Markdown 编辑器 | 使用带主题的[流程图](examples/flowchart.md)或[时序图](examples/sequence.md)，或给内联 SVG 预览加载[通用样式](integrations/mermaid.css) | 由编辑器提供 |

安装后打开[验证文档](examples/preview.md)。普通 `flowchart` 和 `graph` 代码块启用自动预览后，标准判断节点可显示成虚线圆角框，源文件保持不变。仅启用 CSS 时，`B{判断}` 保留菱形。时序图不做判断节点转换。

### 长文本和连线

调色台使用 Mermaid 12.4.1 内建的 ELK。在「Codex 风格」下，默认采用 `LEFTUP` 对齐并启用 `straightenEdges`，尽量减少进入节点前的短折线。遇到其他节点、分支标签或密集的汇合路径时，连线仍可能转弯。不同编辑器的 Mermaid 版本、字体和图内设置也会影响布局。

如果只安装了 CSS，可以复制[文章发布流程示例](examples/elk.md)中的完整代码块，保留 `flowchart` 上方的 YAML 配置。用 `:::wide` 为长文本节点预留宽度，用 `<br/>` 指定换行位置。

## 本地构建

使用 Node.js 22.12.0 或更高版本。在仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm test
```

双击 `docs/index.html` 即可预览。主题和示例位于 `src/theme.mjs`，流程图预处理在 `src/flow.cjs`，渲染和导出在 `src/app.mjs`。GitHub Pages 从 `main` 分支的 `/docs` 发布。

要打包离线版、主题、编辑器模块和 VSIX，构建完成后运行 `pwsh -File scripts/package.ps1`，产物保存在 `dist/`。

## 许可

本项目独立实现，样式参考 Codex 的 Mermaid 预览，未捆绑 Codex 客户端代码，与 OpenAI 或 Mermaid 官方无隶属关系。原创代码和样式使用 [MIT 许可证](LICENSE)。Mermaid、ELK 等第三方组件沿用各自的许可，详见[第三方声明](THIRD_PARTY_NOTICES.txt)。
