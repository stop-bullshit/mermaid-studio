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
  flowchart:
    padding: 16
    nodeSpacing: 48
    rankSpacing: 56
    diagramPadding: 18
  themeCSS: |-
    .node rect{rx:16px;ry:16px}
    .node .label-container{stroke:rgba(0,0,0,.1);stroke-width:1px}
    .node text,.node tspan{font-size:14px;font-weight:600;fill:#004f99}
    .node.decision .label-container,.node.mermaid-decision .label-container{fill:#f5faff;stroke:#cedbe5;stroke-dasharray:2 2}
    .edgeLabel text,.edgeLabel tspan{font-size:13px;font-weight:600;letter-spacing:-.08px;fill:#004f99}
    .edgeLabel .label rect{fill:#f5faff;stroke:#cedbe5;stroke-width:1px;opacity:1;rx:13px;ry:13px}
    .edgePaths .flowchart-link{stroke-linecap:round;stroke-linejoin:round}
    .edgePaths .edge-thickness-normal{stroke-width:1px}
    .marker{stroke:#6e6e6e;fill:#6e6e6e}
---
flowchart TB
    A[提交申请] --> B[资料齐全？]:::decision
    B -->|是| C[进入审核]
    B -->|否| D[退回补充]
    C --> E[通知申请人]
    D --> E
```
