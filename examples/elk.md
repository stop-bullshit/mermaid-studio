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
flowchart TD
    A["作者提交文章<br/>附上摘要、封面和参考资料"] --> B[文章类型]:::decision
    B -->|原创文章| C[检查引用和图片来源]
    B -->|翻译文章| D["核对原文链接<br/>确认翻译授权范围"]
    C --> E[编辑整理审阅意见]
    D --> E
    E --> F[需要作者修改？]:::decision
    F -->|是| G["发回作者修订<br/>保留本次审阅记录"]:::wide
    F -->|否| H["生成排版预览<br/>检查标题与正文的显示效果"]
    G -->|修订完成| H
    G -->|暂缓发布| I["保存当前草稿和修改建议<br/>等待作者重新提交"]:::wide
    H --> J[确认发布日期]
    J --> K["发布文章并通知订阅者"]:::wide
```
