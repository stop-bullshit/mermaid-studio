# 在 Typora 里使用 Mermaid 样式

这份样式会给现有流程图添加圆角、节点配色和分支标签，并调整时序图的参与者和注释颜色。编辑 Mermaid 时，图表在源码下方展开，顶部为语言选择框留出空间。普通代码块的滚动行为保持不变。

## 安装

1. 打开「偏好设置 → Markdown」，确认已启用「图表（Diagrams）」。[Typora 图表说明](https://support.typora.io/Draw-Diagrams-With-Markdown/)
2. 打开「偏好设置 → 外观 → 打开主题文件夹」。所有主题共用的文件是 `base.user.css`。只想对某个主题启用时，选择对应的 `主题文件名.user.css`，例如 `clean-light.user.css`。两者选一个即可。[Typora 自定义 CSS 说明](https://support.typora.io/Add-Custom-CSS/)
3. 文件不存在时新建，已有文件先备份。打开 [Typora 专用 mermaid.css](../integrations/typora/mermaid.css)，在 GitHub 上点 **Raw** 查看原文。首次安装时将全部 CSS 追加到用户样式文件末尾。**从旧版升级时**，用新版替换 `/* Codex Mermaid 样式开始 */` 至 `/* Codex Mermaid 样式结束 */` 之间的整块内容，连同两行标记一起替换，保留其余个人样式。
4. 保存文件和正在编辑的文档，完全退出并重新打开 Typora。仅重新选择同一个主题有时仍会显示旧样式。

## 为流程图启用 ELK 圆角连线

安装 CSS 后，已有流程图可以使用新版节点和开放式箭头。要让连线在转角处平滑过渡，打开 [ELK 示例](../examples/elk.md)，复制整个 Mermaid 代码块再修改图的内容。

对已有的图，将示例中包含 `layout: elk` 的 YAML 连同上下两行 `---` 放在 `mermaid` 代码块内部、`flowchart` 或 `graph` 之前。已有 `config` 时合并字段即可。ELK 负责排版和走线，CSS 无法让所有图自动切换布局引擎。

## 验证效果

在 Typora 中打开 [验证文档](../examples/preview.md)。第一张图应有蓝色圆角节点、虚线判断框和绿橙分支，第二张图保留标准菱形。单击第三张时序图进入编辑状态，源码下方应能看到完整图表，长图可随文档向下滚动。

| Mermaid 写法 | 预期效果 |
| --- | --- |
| `A[收到申请]` | 默认蓝色圆角节点 |
| `B{资料齐全？}` | 标准菱形判断框 |
| `B[资料齐全？]:::decision` | 虚线圆角判断框 |
| `C[生成完整预览]:::wide` | 加宽长文本节点，可用 `<br/>` 指定换行位置 |
| `C[通过]:::green`、`D[补充材料]:::orange` | 指定节点颜色 |

## 常见问题

- **编辑时只有图表顶部可见**。确认复制的是 Typora 专用文件，包含 `md-focus` 和 `overflow: visible` 规则。检查后加载的主题专属用户样式是否覆盖了这些规则，保存后重启 Typora。
- **深色主题仍显示浅色节点**。当前 CSS 通过主题文件名识别 `night.css` 或名称含 `-dark` 的主题。其他深色主题需要调整对应的 `#theme_css` 选择器。
- **节点变色了，连线仍有直角**。确认图内 YAML 已启用 ELK，当前 Typora 内置的 Mermaid 也支持该布局。若需要保留调色台的精确排版，可导出 SVG 或 PNG 后插入文档。

## 恢复原样

从用户样式文件移除本次追加的 Mermaid 样式块，保留其他规则，保存后重启 Typora。若安装后没有做过其他修改，也可恢复备份。
