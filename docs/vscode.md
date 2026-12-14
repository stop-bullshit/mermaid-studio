# 在 VS Code 里预览 Mermaid

打开 Markdown 源文件，按 `F1` 调出命令面板。先确认用的是哪一种预览，再按对应章节配置。两种预览可以共存，设置互不替代。

| 命令 | 读取的设置 |
| --- | --- |
| `Markdown: 打开预览`（Markdown: Open Preview） | VSIX 扩展或工作区的 `markdown.styles` |
| `MPE:打开侧边预览`（Markdown Preview Enhanced: Open Preview to the Side） | MPE 的 `config.js` 和可选的 `parser.js` |

## 内置预览

### 方案一　安装自动预览扩展

适用于已支持 Mermaid 的 VS Code 内置 Markdown 预览。样式跟随 VS Code 的深浅主题，单独打开文件也能使用。

**从 1.1.0 升级请注意**，1.2.2 除了 CSS 还包含本地 Markdown 解析代码。[扩展入口](https://github.com/stop-bullshit/mermaid-studio/blob/v1.2.2/integrations/vscode/extension.cjs)在渲染 `mermaid` 代码块时调用[流程图转换规则](https://github.com/stop-bullshit/mermaid-studio/blob/v1.2.2/src/flow.cjs)，只处理预览副本。需要复制原始 Mermaid 语法时，请从源码编辑区复制。预览右键菜单里的图表源码可能带有临时布局参数。

1. 下载 [codex-mermaid-style-1.2.2.vsix](https://github.com/stop-bullshit/mermaid-studio/releases/download/v1.2.2/codex-mermaid-style-1.2.2.vsix)，或使用完整主题包中的同名文件。
2. 打开「扩展」视图，在右上角的「…」菜单选择「从 VSIX 安装」，选中该文件。旧版用户可直接安装升级。[VS Code 安装说明](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace#_install-from-a-vsix)
3. 在扩展视图搜索 `@id:local-preview.codex-mermaid-style`，确认 1.2.2 已启用。若配置过工作区 CSS，请移除对应的旧样式引用，保留其他条目。
4. 回到 Markdown 源码，执行 `Markdown: 打开预览`。若旧窗口没有更新，保存修改后执行 `Developer: Reload Window`。

### 方案二　仅为工作区加载 CSS

只想改配色、圆角和箭头，可以跳过 VSIX。此方式保留标准菱形。若已安装自动预览扩展，先在该工作区禁用它。

1. 用 VS Code 打开项目文件夹，把 [mermaid.css](../integrations/vscode/mermaid.css) 保存到项目的 `.vscode/mermaid.css`。
2. 将下面的设置合入项目的 `.vscode/settings.json`。如果 `markdown.styles` 已存在，只追加文件路径。[自定义预览样式说明](https://code.visualstudio.com/docs/languages/markdown#_using-your-own-css)

```json
{
  "markdown.styles": [".vscode/mermaid.css"]
}
```

只加载 CSS 不会指定布局引擎。需要圆角折线时，可以从[调色台](https://stop-bullshit.github.io/mermaid-studio/)点击「复制 ELK 版」，或者直接复制 [ELK 示例](../examples/elk.md) 的完整代码块。

## Markdown Preview Enhanced

安装上面的 VSIX 不会更新 MPE。下面以 MPE 0.8.42 为例，命令名称可能随版本和界面语言变化。

### 配置主题和布局

1. 按 `F1`，选择 `MPE:打开配置脚本（全局）`。只改当前项目时选 `MPE:打开配置脚本（工作区）`。先备份打开的 `config.js`。
2. 根据 **MPE 预览页的底色** 选择[浅色蓝](../themes/blue-light.json)或[深色蓝](../themes/blue-dark.json)。主题 JSON 不随 VS Code 自动切换。
3. 找到 `mermaidConfig`，把所选 JSON 最外层花括号内的字段合入对象。保留已有的公式配置和其他选项。升级时更新同名字段，尤其是 `elk`、`flowchart`、`themeVariables` 和 `themeCSS`。下例说明粘贴位置，注意保留外层的 `({ ... })`。

```js
({
  mermaidConfig: {
    "startOnLoad": false,
    // 将所选主题的字段粘贴在这里，省略最外层花括号
  },
})
```

保存后重新打开 `MPE:打开侧边预览`。新版主题已为流程图设置 ELK、`LEFTUP` 对齐和短折线拉直。以 `B[检查通过？]:::decision` 标记虚线圆角判断框，或继续配置自动转换。

### 可选　自动转换普通判断框

1. 在命令面板选择与主题相同范围的 `MPE:扩展 Parser（全局）` 或 `MPE:扩展 Parser（工作区）`，先备份 `parser.js`。
2. 查看 [parser.js](../integrations/mpe/parser.js)，或下载 [mpe-parser.js](https://github.com/stop-bullshit/mermaid-studio/releases/download/v1.2.2/mpe-parser.js)。如果当前文件仍是默认模板，可用所下载的内容替换它。
3. 若已有自定义脚本，请保留原有逻辑，将示例的转换函数合入已有的 `onWillParseMarkdown`，对原本要返回的 Markdown 执行一次转换，再返回结果。保留 `onDidParseMarkdown` 和其他钩子。不要重复声明同名属性。[MPE 解析钩子文档](https://shd101wyy.github.io/markdown-preview-enhanced/#/extend-parser)
4. 保存并重新打开 MPE 预览。若只有个别项目没有变化，检查工作区的 `.crossnote` 配置是否覆盖全局设置。

该钩子不回写原文档。**MPE 的部分导出流程也会调用解析钩子**，导出的 Markdown 可能带有转换后的判断节点语法。需要保留原始语法时，请直接使用源文件。

## 验证和恢复

打开[验证文档](../examples/preview.md)。第一张图应有蓝色默认节点、虚线判断框和绿橙两条分支。第二张图没有内嵌配置，安装 VSIX 或启用 MPE 解析脚本后，判断节点应显示为虚线圆角框。只加载 CSS 或只配置了 MPE 主题时，它仍可显示为菱形。第三张时序图保留原语法。

想比较复杂分支时，打开[长文本与多分支示例](../examples/elk.md)。ELK 会尽量拉直短折线，受节点位置、标签宽度和渲染器版本影响，某些分支仍需转弯。

| 需要撤销的配置 | 操作 |
| --- | --- |
| 自动预览扩展 | 搜索 `@id:local-preview.codex-mermaid-style`，禁用或卸载 |
| 工作区 CSS | 仅从 `markdown.styles` 数组移除 `.vscode/mermaid.css` |
| MPE 自动转换 | 恢复对应范围的 `parser.js`，或只移除本次合入的逻辑 |
| MPE 主题 | 恢复对应范围的原 `mermaidConfig` |

完成后重新打开对应预览。
