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
  flowchart:
    minNodeWidth: 0
    wrappingWidth: 196
    padding: 18
    nodeSpacing: 48
    rankSpacing: 56
    diagramPadding: 8
  themeCSS: |-
    .node rect{rx:16px;ry:16px}
    .node .label-container{stroke:rgba(0,0,0,.1);stroke-width:1px}
    .node text,.node tspan{font-size:14px;font-weight:600;fill:#0169cc}
    .node.decision .label-container,.node.mermaid-decision .label-container{fill:#ffffff;stroke:#0169cc;stroke-dasharray:2 2}
    .edgeLabel text,.edgeLabel tspan{font-size:13px;font-weight:600;letter-spacing:-.08px;fill:#0169cc}
    .edgeLabel .label rect{fill:#ffffff;stroke:#0169cc;stroke-width:1px;opacity:1;rx:13px;ry:13px}
    .edgePaths .flowchart-link{stroke-linecap:round;stroke-linejoin:round}
    .edgePaths .edge-thickness-normal{stroke-width:1px}
    .marker{stroke:#888787;fill:#888787}
---
flowchart TB
    A[提交申请] --> B[资料齐全？]:::decision
    B -->|是| C[进入审核]
    B -->|否| D[退回补充]
    C --> E[通知申请人]
    D --> E
```
