# 在 VS Code 里预览 Mermaid

先打开一个 Markdown 文件，按 `F1` 调出命令面板。两种预览可以共存，各自读取不同的配置。

| 预览命令 | 选择哪种配置 |
| --- | --- |
| `Markdown: 打开预览`（Markdown: Open Preview） | 安装纯 CSS 扩展，或仅为当前工作区加载 CSS |
| `MPE:打开侧边预览`（Markdown Preview Enhanced: Open Preview to the Side） | 在 MPE 的配置脚本里设置 `mermaidConfig` |

如果快捷键打开了另一种预览，回到源码标签页，在命令面板中选择上表对应的命令。

## 内置预览

**推荐安装纯 CSS 扩展。** 适用于多个工作区和单独打开的 Markdown 文件。扩展跟随 VS Code 的深浅主题切换配色，仅提供样式，需要当前版本的 Markdown 预览本身支持渲染 Mermaid。

1. 下载 [codex-mermaid-style-1.1.0.vsix](https://github.com/stop-bullshit/mermaid-studio/releases/download/v1.1.0/codex-mermaid-style-1.1.0.vsix)。从 1.0.0 升级时直接安装新版，无需先卸载。
2. 打开「扩展」视图，点右上角的「…」，选择「从 VSIX 安装」，选中下载的文件。[VS Code 安装说明](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace#_install-from-a-vsix)
3. 在扩展视图搜索 `@id:local-preview.codex-mermaid-style`，确认版本为 1.1.0 且已启用。重新打开 `Markdown: 打开预览`。若预览未刷新，执行 `Developer: Reload Window` 后重试。

**只想在当前项目生效**，可以跳过扩展，改用 [VS Code 自定义预览样式](https://code.visualstudio.com/docs/languages/markdown#_using-your-own-css)。打开项目文件夹，将 [mermaid.css](../integrations/vscode/mermaid.css) 保存到该文件夹的 `.vscode/mermaid.css`，再将下面的设置合入 `.vscode/settings.json`。已有 `markdown.styles` 时只追加数组项，保留其他配置。升级时只替换旧 CSS，避免同时启用两套样式。

```json
{
  "markdown.styles": [".vscode/mermaid.css"]
}
```

## Markdown Preview Enhanced

MPE 使用自己的渲染器。要为所有项目启用主题，在命令面板选择 `MPE:打开配置脚本（全局）`。只改当前工作区则选择 `MPE:打开配置脚本（工作区）`。

1. 先备份打开的 `config.js`，找到其中的 `mermaidConfig`。
2. 根据 **MPE 预览页的背景色** 选 [浅色蓝](../themes/blue-light.json) 或 [深色蓝](../themes/blue-dark.json)。这套配置不会随 VS Code 主题自动切换。
3. 复制所选 JSON **最外层花括号里面的内容**，合并到已有的 `mermaidConfig` 对象里。保留 `startOnLoad: false`、公式配置和其他选项。从旧版升级时也要重新合并新版 JSON，更新同名字段，尤其是 `themeCSS`、`themeVariables` 和 `flowchart`。安装新版 VSIX 不会更新 MPE 配置。

```js
({
  mermaidConfig: {
    "startOnLoad": false,
    // 在这里粘贴所选主题的字段，省略最外层花括号
  },
})
```

保存脚本，回到 Markdown 源码，执行 `MPE:打开侧边预览`。若只有某个项目没有生效，检查该工作区的配置脚本是否另设了主题。

## 让分支按圆角折线排布

从 [ELK 示例](../examples/elk.md) 复制完整的 Mermaid 代码块。给已有图加布局时，将示例的 YAML 和上下两行 `---` 一起放进 `mermaid` 围栏内、`flowchart` 或 `graph` 之前。已有 `config` 时合并字段，保留一份配置即可。

图内 `layout: elk` 让支持 ELK 的渲染器重新计算节点位置和连线路径。仅加载 CSS 无法指定布局引擎。用 `B[检查通过？]:::decision` 显示虚线圆角判断框，用 `C[生成完整预览]:::wide` 加宽长文本节点。

## 验证和恢复

在相应的预览中打开 [验证文档](../examples/preview.md)。使用浅色蓝主题时，第一张图应显示蓝色圆角节点、虚线判断框和绿橙两种分支节点，第二张图保留标准菱形。若只显示源码，请先确认使用了 `mermaid` 围栏且当前预览支持 Mermaid。不同版本的预览器可能采用不同的走线方式。若需要固定外观，可在调色台导出 SVG 或 PNG。

| 需要撤销的配置 | 操作 |
| --- | --- |
| 纯 CSS 扩展 | 在扩展视图搜索 `@id:local-preview.codex-mermaid-style`，禁用或卸载 |
| 工作区 CSS | 仅从 `markdown.styles` 数组移除 `.vscode/mermaid.css` |
| MPE 主题 | 在对应范围的配置脚本中恢复原来的 `mermaidConfig` |

完成后重新打开对应的预览。
