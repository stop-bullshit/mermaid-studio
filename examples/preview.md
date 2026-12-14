# Mermaid 样式预览

这份文档没有内嵌主题。用编辑器预览时，第一张图应显示蓝色圆角节点和虚线判断框，分支末端分别是绿色和橙色。

```mermaid
flowchart LR
    A[提交申请] --> B[资料齐全？]:::decision
    B -->|是| C[进入审核]:::green
    B -->|否| D[退回补充]:::orange
```

## 标准流程图

没有颜色标记的节点使用默认主题，标准判断节点保留菱形。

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
