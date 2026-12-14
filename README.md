# Mermaid Studio · Mermaid 调色台

把一张 Mermaid 图粘进浏览器，选好配色后复制为可编辑的 Markdown，或导出 SVG、PNG。也可以直接为 VS Code 和 Typora 安装样式，让已有文档里的流程图使用同一套配色。

**[打开在线调色台](https://stop-bullshit.github.io/mermaid-studio/)** · [下载离线 HTML](https://github.com/stop-bullshit/mermaid-studio/releases/latest/download/Mermaid-Studio.html) · [下载完整主题包](https://github.com/stop-bullshit/mermaid-studio/releases/latest/download/Mermaid-Studio-Kit.zip)

![同一张申请流程图的浅蓝和深紫两种配色，审核分支分别为绿色和橙色](docs/preview.png)

## 在编辑器里使用

| 使用场景 | 安装方式 | 详细说明 |
| --- | --- | --- |
| VS Code 内置 Markdown 预览 | 从 [VSIX 文件](https://github.com/stop-bullshit/mermaid-studio/releases/download/v1.1.0/codex-mermaid-style-1.1.0.vsix) 安装纯 CSS 扩展，或给工作区配置 `markdown.styles` | [VS Code 指南](docs/vscode.md) |
| Markdown Preview Enhanced | 在 `mermaidConfig` 中合并[浅色蓝](themes/blue-light.json)或[深色蓝](themes/blue-dark.json)主题 | [MPE 指南](docs/vscode.md#markdown-preview-enhanced) |
| Typora | 把 [Mermaid 专用 CSS](integrations/typora/mermaid.css) 追加到主题目录的 `base.user.css`，保存后完全重启。包含编辑时预览被裁切的修复 | [Typora 指南](docs/typora.md) |
| 其他 Markdown 编辑器 | 使用带主题的代码块，或在支持内联 SVG 的预览里引入[通用蓝色样式](integrations/mermaid.css) | [流程图示例](examples/flowchart.md) · [时序图示例](examples/sequence.md) |

安装后打开[验证文档](examples/preview.md)。默认节点应为蓝色，带 `:::decision` 的节点显示为虚线圆角框。标准的 `B{判断}` 在编辑器中仍可显示为菱形。

### 长文本和多分支

在调色台里载入「长文本与多分支」，点击预览区下方的「复制 ELK 版」，再粘贴到 VS Code 或 Typora。也可以直接复制[文章发布流程示例](examples/elk.md)的整个代码块。

这份代码块包含 ELK 布局、196 像素换行宽度和节点内边距。编辑器样式负责颜色、开放式箭头以及测量文字时的行距。使用 `:::wide` 可以让多行节点等宽，用 `<br/>` 可以指定换行位置。旧文档只安装 CSS 就能获得新箭头和配色，连线走向仍取决于图里的布局设置。

## 试一张图

复制以下源码到[调色台](https://stop-bullshit.github.io/mermaid-studio/)，或在编辑器里放入 `mermaid` 代码块。

```text
flowchart LR
    A[提交申请] --> B[资料齐全？]:::decision
    B -->|是| C[进入审核]:::green
    B -->|否| D[退回补充]:::orange
```

整图有蓝、绿、黄、橙、粉、紫、灰 7 种配色，每种分浅色和深色，共 [14 份主题 JSON](themes/)。流程图可单独给节点加 `:::blue`、`:::green`、`:::yellow`、`:::orange`、`:::pink`、`:::purple`、`:::gray` 或 `:::red`。可从[多色示例](examples/multicolor.md)复制写法。

### 选择导出方式

- **继续编辑**　选择「通用 Markdown」预览，点击「复制 Markdown」或「下载 .md」。图内 YAML 需要渲染器支持。若宿主过滤了主题或 CSS，部分样式可能不会显示。
- **沿用编辑器配色**　点击「复制 ELK 版」。此操作保留流程图正文及已有的颜色标记，附上布局参数。它不会把标准菱形自动改为虚线判断框。
- **保留排版**　选择「Codex 风格」。调色台会用 ELK 排列流程图，调整判断框、箭头和分支标签。导出 SVG 可保留矢量图形，导出 PNG 可固定字体外观。
- **离线使用**　下载单文件 HTML 后用浏览器打开，无需安装 Node.js。图表在浏览器内处理，应用不会上传图表源码。关闭或刷新前请先保存。在线版首次加载时需要从 GitHub Pages 获取页面。

一次处理一张图。导入已有配置时会保留标题和图的主体，替换主题及布局设置。旧式 `%%{init}%%` 指令需要先移除。不同版本或主题的编辑器可能采用不同的连线路径和节点间距。

## 本地构建

使用 Node.js 20 或更高版本。在仓库根目录运行以下命令。

```sh
npm ci
npm run build
npm test
```

双击 `docs/index.html` 即可预览。主题和示例在 `src/theme.mjs`，渲染及导出逻辑在 `src/app.mjs`。构建会更新单文件页面、`themes/` 和第三方许可清单。GitHub Pages 从 `main` 分支的 `/docs` 目录发布。

要生成完整主题包和 VSIX，在构建完成后运行 `pwsh -File scripts/package.ps1`，产物保存在 `dist/`。

## 许可

本项目独立实现，样式参考 Codex 的 Mermaid 预览，未捆绑 Codex 客户端代码，与 OpenAI 或 Mermaid 官方无隶属关系。原创代码和样式使用 [MIT 许可证](LICENSE)。Mermaid、ELK 等第三方组件沿用各自的许可，详见[第三方声明](THIRD_PARTY_NOTICES.txt)。
