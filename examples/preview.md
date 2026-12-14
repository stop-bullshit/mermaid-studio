# Mermaid 样式预览

第一张图在代码块内启用 ELK 布局，配色来自编辑器。应用样式后，应看到蓝色圆角节点、虚线判断框和圆角折线，分支末端分别是绿色和橙色。

```mermaid
---
config:
  layout: elk
  elk:
    preset: legacy
    nodePlacementAlignment: LEFTUP
    straightenEdges: true
  flowchart:
    minNodeWidth: 0
    wrappingWidth: 196
    padding: 18
  themeVariables:
    fontSize: 14px
---
flowchart LR
    A[提交申请] --> B[资料齐全？]:::decision
    B -->|是| C[进入审核]:::green
    B -->|否| D[退回补充]:::orange
```

## 标准流程图

没有颜色标记的节点使用默认主题。仅加载 CSS 时，标准判断节点保留菱形。启用自动预览后，判断节点显示为虚线圆角框。

```mermaid
flowchart LR
    A[接收文件] --> B{检查通过？}
    B -->|是| C[保存文件]
    B -->|否| D[提示错误]
```

## 时序图

```mermaid
sequenceDiagram
    participant A as 申请人
    participant B as 受理系统
    A->>B: 提交申请
    B-->>A: 返回受理编号
```
