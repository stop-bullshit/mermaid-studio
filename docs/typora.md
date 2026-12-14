# 在 Typora 里使用 Mermaid 样式

这份样式会给现有流程图添加圆角、节点配色和分支标签，并调整时序图的参与者和注释颜色。编辑 Mermaid 时，图表在源码下方展开，顶部为语言选择框留出空间。普通代码块的滚动行为保持不变。

## 安装

1. 打开「偏好设置 → Markdown」，确认已启用「图表（Diagrams）」。[Typora 图表说明](https://support.typora.io/Draw-Diagrams-With-Markdown/)
2. 打开「偏好设置 → 外观 → 打开主题文件夹」。所有主题共用的文件是 `base.user.css`。只想对某个主题启用时，选择对应的 `主题文件名.user.css`，例如 `clean-light.user.css`。两者选一个即可。[Typora 自定义 CSS 说明](https://support.typora.io/Add-Custom-CSS/)
3. 文件不存在时新建，已有文件先备份。打开 [Typora 专用 mermaid.css](../integrations/typora/mermaid.css)，在 GitHub 上点 **Raw** 查看原文，将全部 CSS 追加到所选用户样式文件的末尾。保留原来的内容。升级时只替换上次追加的样式块，避免重复粘贴。
4. 保存文件和正在编辑的文档，完全退出并重新打开 Typora。仅重新选择同一个主题有时仍会显示旧样式。

## 验证效果

在 Typora 中打开 [验证文档](../examples/preview.md)。第一张流程图应出现蓝色圆角节点、虚线判断框、绿色和橙色分支节点。单击最后一张时序图进入编辑状态，源码下方应能看到完整图表，长图可随文档向下滚动。

| Mermaid 写法 | 预期效果 |
| --- | --- |
| `A[收到申请]` | 默认蓝色圆角节点 |
| `B{资料齐全？}` | 标准菱形判断框 |
| `B[资料齐全？]:::decision` | 虚线圆角判断框 |
| `C[通过]:::green`、`D[补充材料]:::orange` | 指定节点颜色 |

## 常见问题

- **编辑时只有图表顶部可见**。确认复制的是 Typora 专用文件，包含 `md-focus` 和 `overflow: visible` 规则。检查后加载的主题专属用户样式是否覆盖了这些规则，保存后重启 Typora。
- **深色主题仍显示浅色节点**。当前 CSS 通过主题文件名识别 `night.css` 或名称含 `-dark` 的主题。其他深色主题需要调整对应的 `#theme_css` 选择器。
- **与调色台的连线路径不同**。Typora 负责图表排版。若需要保留调色台的布局和箭头，可在调色台导出 SVG 或 PNG，再将图片插入文档。

## 恢复原样

从用户样式文件移除本次追加的 Mermaid 样式块，保留其他规则，保存后重启 Typora。若安装后没有做过其他修改，也可恢复备份。
