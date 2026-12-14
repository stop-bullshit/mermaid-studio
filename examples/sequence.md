```mermaid
---
config:
  theme: base
  look: classic
  htmlLabels: false
  fontFamily: Segoe UI, Microsoft YaHei, Arial
  themeVariables:
    darkMode: false
    fontSize: 14px
    primaryColor: "#e5f3ff"
    primaryTextColor: "#004f99"
    primaryBorderColor: "#cedbe5"
    lineColor: "#6e6e6e"
    textColor: "#004f99"
    secondaryColor: "#f5faff"
    tertiaryColor: "#f5faff"
    clusterBkg: "#f5faff"
    clusterBorder: "#cedbe5"
    edgeLabelBackground: "#f5faff"
    actorBkg: "#e5f3ff"
    actorBorder: "#cedbe5"
    actorTextColor: "#004f99"
    actorLineColor: "#6e6e6e"
    signalColor: "#6e6e6e"
    signalTextColor: "#252525"
    sequenceNumberColor: "#ffffff"
    noteBkgColor: "#f5faff"
    noteTextColor: "#004f99"
    noteBorderColor: "#cedbe5"
    labelBoxBkgColor: "#e5f3ff"
    labelBoxBorderColor: "#cedbe5"
    labelTextColor: "#004f99"
    loopTextColor: "#252525"
---
sequenceDiagram
    autonumber
    participant U as 申请人
    participant S as 受理系统
    participant R as 审核人
    U->>S: 提交申请
    S->>R: 分配任务
    R-->>S: 审核通过
    S-->>U: 发送通知
```
