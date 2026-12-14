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
    .node.blue .label-container{fill:#deefff;stroke:#9cc4fc}
    .node.blue text,.node.blue tspan{fill:#2c67c5}
    .node.green .label-container{fill:#daf4e4;stroke:#9dd8a5}
    .node.green text,.node.green tspan{fill:#2c6732}
    .node.orange .label-container{fill:#fee7db;stroke:#f6b48d}
    .node.orange text,.node.orange tspan{fill:#87401d}
    .node.red .label-container{fill:#fee1e0;stroke:#fc9592}
    .node.red text,.node.red tspan{fill:#911e1b}
---
flowchart TB
    A[提交申请]:::blue --> B[审核结果]:::decision
    B -->|通过| C[发送确认]:::green
    B -->|补件| D[通知补充]:::orange
    B -->|拒绝| E[告知原因]:::red
```
