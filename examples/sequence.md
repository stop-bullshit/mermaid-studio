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
    primaryColor: "#deecf8"
    primaryTextColor: "#0169cc"
    primaryBorderColor: "#0169cc"
    lineColor: "#888787"
    textColor: "#0169cc"
    secondaryColor: "#ffffff"
    tertiaryColor: "#ffffff"
    clusterBkg: "#ffffff"
    clusterBorder: "#0169cc"
    edgeLabelBackground: "#ffffff"
    actorBkg: "#deecf8"
    actorBorder: "#0169cc"
    actorTextColor: "#0169cc"
    actorLineColor: "#888787"
    signalColor: "#888787"
    signalTextColor: "#252525"
    sequenceNumberColor: "#ffffff"
    noteBkgColor: "#ffffff"
    noteTextColor: "#0169cc"
    noteBorderColor: "#0169cc"
    labelBoxBkgColor: "#deecf8"
    labelBoxBorderColor: "#0169cc"
    labelTextColor: "#0169cc"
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
