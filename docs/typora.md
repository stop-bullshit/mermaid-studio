# 在 Typora 里使用 Mermaid

按需要选择安装范围。**仅使用 CSS** 就能调整节点配色、分支标签、开放式箭头和时序图样式，并让编辑中的 Mermaid 预览在源码下方展开。**额外安装自动预览模块** 可以让已有的普通流程图自动使用 ELK 和虚线圆角判断框，原 Markdown 文件保持不变。

## 第一步　安装用户样式

1. 在「偏好设置 → Markdown」确认已启用「图表（Diagrams）」。[Typora 图表说明](https://support.typora.io/Draw-Diagrams-With-Markdown/)
2. 打开「偏好设置 → 外观 → 打开主题文件夹」。想对所有主题生效，选择 `base.user.css`。只对某个主题生效，选择对应的 `主题文件名.user.css`，例如 `clean-light.user.css`。两者选一个即可。[Typora 自定义 CSS 说明](https://support.typora.io/Add-Custom-CSS/)
3. 文件不存在时新建，已有文件先备份。下载 [typora-mermaid.css](https://github.com/stop-bullshit/mermaid-studio/releases/download/v1.2.2/typora-mermaid.css)，或查看[仓库中的样式](../integrations/typora/mermaid.css)。首次安装将全部 CSS 追加到选定文件的末尾。升级时替换从 `/* Codex Mermaid 样式开始 */` 到 `/* Codex Mermaid 样式结束 */` 的整块内容，包括这两行标记。保留其他个人样式。
4. 保存样式和正在编辑的文档，完全退出并重新打开 Typora。仅重新选择同一主题有时仍会使用旧缓存。

如果只打算使用 CSS，到这里即可。要让某张图使用 ELK，复制[长文本与多分支示例](../examples/elk.md)中的完整代码块，或把其中的 YAML 和前后两行 `---` 一起放到 `mermaid` 围栏内、`flowchart` 或 `graph` 之前。已有 `config` 时合并字段。

## 第二步　可选的自动预览模块

以下方法在 Windows 的 Typora 1.14.18 上验证。模块由本项目提供，采用[社区插件手动安装方式](https://github.com/typora-community-plugin/typora-community-plugin/blob/main/docs/zh-cn/user-guide/1a-installation.md)加载，不需要安装整套社区插件系统。它会在 Typora 启动时运行本地 JavaScript，依赖当前版本的图表接口。**安装前请先查看[模块源码](../integrations/typora/preview.js)，并备份启动页。** 如果不方便修改安装目录，请使用上面的纯 CSS 方案。

1. 保存所有文档并完全退出 Typora。
2. 在资源管理器的地址栏输入 `%APPDATA%\Typora`。在这里创建 `plugins\mermaid-studio` 目录。下载 [typora-preview.js](https://github.com/stop-bullshit/mermaid-studio/releases/download/v1.2.2/typora-preview.js)，将文件命名为 `preview.js`，放进该目录。最终路径为 `%APPDATA%\Typora\plugins\mermaid-studio\preview.js`。完整主题包内对应文件为 `integrations/typora/preview.js`。
3. 打开 Typora 安装目录，找到 `resources/window.html`，先把原文件复制到安装目录之外作为备份。若没有这个文件或页面结构不同，先核实版本兼容性。
4. 用支持 UTF-8 的文本编辑器打开 `window.html`。在文件末尾的 `</body></html>` **之前** 插入以下标签，保留原有闭合标签和其他脚本。以 UTF-8 保存。同一标签只添加一次。

```html
<script type="module" src="typora://app/userData/plugins/mermaid-studio/preview.js"></script>
```

重新打开 Typora。模块只在编辑区的 Mermaid 预览中临时处理流程图。普通 `flowchart` 和 `graph` 会采用 ELK 布局、`LEFTUP` 对齐和短折线拉直。旧版模板已指定 ELK 和 `legacy` 预设但未指定对齐时，模块可补上对齐参数。已有明确布局配置和初始化指令的图优先保留自己的设置。

## 验证效果

打开[验证文档](../examples/preview.md)。第一张图应有虚线判断框和绿色、橙色分支。第二张图可用来确认自动转换是否开启。点击第三张时序图，源码下方应能看到图表，长图可随整篇文档滚动。

| Mermaid 写法 | 预期效果 |
| --- | --- |
| `A[收到申请]` | 默认蓝色圆角节点 |
| `B{资料齐全？}` | 仅用 CSS 时为菱形，启用自动预览后，未配置的普通流程图中为虚线圆角框 |
| `B[资料齐全？]:::decision` | 显式指定虚线圆角判断框 |
| `C[生成完整预览]:::wide` | 加宽文本节点，可用 `<br/>` 指定换行位置 |
| `C[通过]:::green`、`D[补充材料]:::orange` | 指定节点颜色 |

## 常见问题

- **编辑时只有图表顶部可见**　确认使用了 Typora 专用 CSS，包含 `md-focus` 和 `overflow: visible` 规则。检查后加载的主题专属样式是否覆盖了这些规则，保存后重启。
- **深色主题仍显示浅色节点**　当前 CSS 通过主题文件名识别 `night.css` 或名称含 `-dark` 的主题。其他深色主题可将自己的文件名加入对应的 `#theme_css` 选择器。
- **有颜色但连线仍有直角**　检查图内是否另设了布局。只加载 CSS 时需要在图内启用 ELK。自动预览依赖 Typora 内置的 Mermaid 版本，ELK 也会为避开节点或分支标签保留必要的转角。
- **升级后自动预览消失**　Typora 更新可能替换启动页。先确认新版兼容，再备份新版 `window.html` 并检查标签与插件路径。不要用旧启动页覆盖新版本。
- **分享后排版不一致**　这套样式和模块只在本机生效。需要固定外观时，在[调色台](https://stop-bullshit.github.io/mermaid-studio/)导出 SVG 或 PNG。

## 恢复原样

保存文档并退出 Typora。如果安装了模块，先从 `resources/window.html` 中只移除上面的 `script` 标签，保留原来的闭合标签。若安装后启动异常，可在版本相同、没有其他改动时恢复本次备份的启动页。入口移除后，模块就不会再加载。

想一并撤销配色时，从用户样式文件移除两行 Codex Mermaid 标记及其间的规则，保留其他样式。保存后重新启动 Typora。
