import { parse, stringify } from 'yaml';

// 流程图配色按节点、判断、文字、判断边框排列，最后两项用于单独设置标签底色和边框。
export const colors = {
  blue:   ['蓝色', '#3987ed', ['#deecf8','#ffffff','#0169cc','#0169cc'], ['#00284d','#000e1a','#99ceff','#1a3e5f']],
  green:  ['绿色', '#35a873', ['#d9f4e4','#edfaf2','#00692a','#c3dccd','#edfaf2','#a6d3b8'], ['#003716','#021c0c','#8cdfad','#1a4b2d']],
  yellow: ['黄色', '#e4b327', ['#fff6d9','#fffbed','#6e5400','#e5ddc3'], ['#4d3b00','#271d00','#ffe48c','#5f4f1a']],
  orange: ['橙色', '#eb8640', ['#ffe7d9','#fff5f0','#6d2e0f','#e5d0c3'], ['#4a2206','#281105','#ffb790','#5c381f']],
  pink:   ['粉色', '#df6c9e', ['#ffe8f3','#fff4f9','#963c67','#e5d1db'], ['#4d1f34','#29101c','#ffbada','#5f3548']],
  purple: ['紫色', '#956de0', ['#efe5fe','#f9f5fe','#6b3ab4','#d7cee5'], ['#2c184a','#170c26','#ceb0fb','#412f5c']],
  gray:   ['灰色', '#707783', ['#f3f3f3','#f9f9f9','#414141','#dbdbdb','#fcfcfc'], ['#181818','#131313','#e8e8e8','#2f2f2f']]
};

// 节点色与整图主题分开，依次指定填充、边框与文字。
const tags = {
  blue:   ['#deefff #9cc4fc #2c67c5','#1d2e3e #295088 #ffffff'],
  green:  ['#daf4e4 #9dd8a5 #2c6732','#1d3827 #35703e #ffffff'],
  yellow: ['#fff6d9 #fbe095 #95611f','#42391c #93782e #ffffff'],
  orange: ['#fee7db #f6b48d #87401d','#442d21 #95532c #ffffff'],
  pink:   ['#ffe6f2 #f8b4d4 #000000','#452c38 #924e6e #ffffff'],
  purple: ['#efe5fe #c1a3f7 #4e2f88','#322841 #593b8f #ffffff'],
  gray:   ['#ededed #cdcdcd #303030','#181818 #212121 #afafaf'],
  red:    ['#fee1e0 #fc9592 #911e1b','#442626 #9b3331 #ffffff']
};

// 可编辑示例覆盖判断分支、时序消息和分组。
export const examples = {
  flow: `flowchart TB
    A[提交申请] --> B{资料齐全？}
    B -->|是| C[进入审核]
    B -->|否| D[退回补充]
    C --> E[通知申请人]
    D --> E`,
  multicolor: `flowchart TB
    A[提交申请]:::blue --> B[审核结果]:::decision
    B -->|通过| C[发送确认]:::green
    B -->|补件| D[通知补充]:::orange
    B -->|拒绝| E[告知原因]:::red`,
  elk: `flowchart TD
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
    J --> K["发布文章并通知订阅者"]:::wide`,
  sequence: `sequenceDiagram
    autonumber
    participant U as 申请人
    participant S as 受理系统
    participant R as 审核人
    U->>S: 提交申请
    S->>R: 分配任务
    R-->>S: 审核通过
    S-->>U: 发送通知`,
  group: `flowchart LR
    A[接收文件] --> B[提取内容]
    subgraph 校验
        B --> C[检查格式]
        B --> D[核对字段]
    end
    C --> E[汇总结果]
    D --> E`
};

// 时序图显式指定的分区底色会覆盖主题，深色下保留色相并压低亮度。
const darkRegions = 'rect.rect{filter:saturate(5) brightness(.26)!important}';

// 编辑器使用标准 Mermaid 参数，布局由宿主提供。
export function theme(key, dark, flow = true, body = null) {
  const [node, soft, ink, stroke, chip = soft, rim = stroke] = colors[key][dark ? 3 : 2];
  const wire = dark ? '#afafaf' : '#888787';
  const border = dark ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.1)';
  const config = {
    theme: 'base', look: 'classic', htmlLabels: false,
    fontFamily: 'Segoe UI, Microsoft YaHei, Arial',
    themeVariables: {
      darkMode: dark, fontSize: '14px',
      primaryColor: node, primaryTextColor: ink, primaryBorderColor: stroke,
      lineColor: wire, textColor: ink, secondaryColor: soft, tertiaryColor: soft,
      clusterBkg: soft, clusterBorder: stroke, edgeLabelBackground: chip
    }
  };
  if (!flow) {
    // 时序图沿用主色，区分生命线、消息和注释。
    const text = dark ? '#f1f5f9' : '#252525';
    const caption = !dark && key === 'blue' ? '#0056ad' : ink;
    const signal = dark ? '#b7c4d3' : '#626c79';
    Object.assign(config.themeVariables, {
      actorBkg: node, actorBorder: stroke, actorTextColor: caption, actorLineColor: signal,
      signalColor: signal, signalTextColor: text, sequenceNumberColor: dark ? '#16181d' : '#ffffff',
      noteBkgColor: soft, noteTextColor: caption, noteBorderColor: stroke, labelBoxBkgColor: node,
      labelBoxBorderColor: dark ? '#92a8c0' : stroke, labelTextColor: caption, loopTextColor: text
    });
    return config;
  }
  // 普通渲染器保留菱形，指定 decision 类时也可直接使用虚线矩形。
  config.flowchart = { minNodeWidth: 0, wrappingWidth: 196, padding: 18, nodeSpacing: 48, rankSpacing: 56, diagramPadding: 8 };
  config.themeCSS = `.node rect{rx:16px;ry:16px}
.node .label-container{stroke:${border};stroke-width:1px}
.node text,.node tspan{font-size:14px;font-weight:600;fill:${ink}}
.node.decision .label-container,.node.mermaid-decision .label-container{fill:${soft};stroke:${stroke};stroke-dasharray:2 2}
.edgeLabel text,.edgeLabel tspan{font-size:13px;font-weight:600;letter-spacing:-.08px;fill:${ink}}
.edgeLabel .label rect{fill:${chip};stroke:${rim};stroke-width:1px;opacity:1;rx:13px;ry:13px}
.edgePaths .flowchart-link{stroke-linecap:round;stroke-linejoin:round}
.edgePaths .edge-thickness-normal{stroke-width:1px}
.marker{stroke:${wire};fill:${wire}}`;
  // 按图中实际引用写入颜色，显式 classDef 继续由用户控制。
  for (const [name, variants] of Object.entries(tags)) {
    const reference = new RegExp('(?::::|\\bclass\\s+[^;\\n]+\\s+)' + name + '\\b');
    const defined = new RegExp('\\bclassDef\\s+' + name + '\\b');
    if (body !== null && (!reference.test(body) || defined.test(body))) continue;
    const [fill, line, text] = variants[Number(dark)].split(' ');
    config.themeCSS += `\n.node.${name} .label-container{fill:${fill};stroke:${line}}
.node.${name} text,.node.${name} tspan{fill:${text}}
.node.${name} .nodeLabel,.node.${name} .nodeLabel p{color:${text}}`;
  }
  return config;
}

// 配置编辑器的 ELK 流程图，不改变其他类型图表的布局引擎。
const editorFlow = {minNodeWidth: 0, wrappingWidth: 196, padding: 18};
export function editorTheme(key, dark) {
  const config = theme(key, dark);
  Object.assign(config.themeVariables, theme(key, dark, false).themeVariables);
  const { primaryTextColor, primaryBorderColor, edgeLabelBackground, lineColor } = config.themeVariables;
  config.elk = {preset:'legacy', nodePlacementAlignment:'LEFTUP', straightenEdges:true};
  config.flowchart = {layout:'elk', htmlLabels:true, ...editorFlow};
  config.htmlLabels = true;
  // HTML 标签在测量阶段确定行距与内边距，确保汇合处的连线留白。
  config.themeCSS += `
.node foreignObject>div,.node .nodeLabel,.node .nodeLabel p{font:600 14px/1.1 "Segoe UI","Microsoft YaHei",sans-serif!important;letter-spacing:normal;margin:0!important;padding:0!important}
.node foreignObject>div{display:table-cell!important;height:24px;vertical-align:middle}
.node.wide foreignObject>div{min-width:196px}
.node .nodeLabel,.node .nodeLabel p{color:${primaryTextColor}}
.labelBkg,span.edgeLabel,span.edgeLabel p{font:600 13px/24px "Segoe UI","Microsoft YaHei",sans-serif!important;letter-spacing:-.08px;margin:0!important;padding:0!important;color:${primaryTextColor};background-color:${edgeLabelBackground}}
.labelBkg:has(span.edgeLabel:not(:empty)){box-sizing:border-box;padding:0 11px!important;border:1px solid ${primaryBorderColor};border-radius:13px}
marker[id$="-pointEnd"],marker[id$="-pointStart"]{overflow:visible}
marker[id$="-pointEnd"] path,marker[id$="-pointStart"] path{fill:none!important;stroke:${lineColor};stroke-width:1.25px!important;stroke-dasharray:none!important;stroke-linecap:round;stroke-linejoin:round}
marker[id$="-pointEnd"] path{d:path("M0 0 L5 5 L0 10")}
marker[id$="-pointStart"] path{d:path("M10 0 L5 5 L10 10")}
.node foreignObject>div,.labelBkg{white-space: normal !important; overflow-wrap: anywhere !important; text-wrap: balance !important;}
.node foreignObject,.edgeLabels foreignObject{overflow:visible!important}
.node foreignObject[width]>div{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max-content!important;height:auto!important;min-height:24px;display:grid!important;align-items:center;}`;
  // 下载的深色主题也适配时序图中的 rect 和 box 区域。
  if (dark) config.themeCSS += '\n' + darkRegions;
  return config;
}

// 编辑器版保留图名和原始节点语义，配色由已安装的样式负责。
export function editorDiagram({body, meta}) {
  const original = meta.config || {};
  const config = {
    ...original, layout: 'elk',
    elk: {preset:'legacy', nodePlacementAlignment:'LEFTUP', straightenEdges:true, ...original.elk},
    flowchart: {...original.flowchart, ...editorFlow},
    themeVariables: {...original.themeVariables, fontSize: '14px'}
  };
  delete config.flowchart.layout;
  delete config.flowchart.htmlLabels;
  delete config.htmlLabels;
  const header = stringify({...meta, config}, {lineWidth: 0}).trimEnd();
  return '---\n' + header + '\n---\n' + body;
}

// 提取单张图，保留已有标题和非样式设置。
export function readSource(text) {
  let body = text.trim().replace(/\r\n?/g, '\n');
  const fenced = body.match(/^(`{3,}|~{3,})\s*mermaid[ \t]*\n([\s\S]*?)\n\1$/i);
  if (fenced) body = fenced[2].trim();
  // 编辑器模式直接读取用户图内参数，独立保留通用 Markdown 的导出配置。
  const input = body;
  if (/^\s*(?:`{3,}|~{3,})/m.test(body)) throw Error('请一次粘贴一张 Mermaid 图。');
  const header = body.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  const meta = header ? parse(header[1], {maxAliasCount: 0}) || {} : {};
  if (header) body = body.slice(header[0].length).trim();
  if (!body) throw Error('请在源码区输入 Mermaid 图。');
  if (/%%\{\s*(?:init|initialize)\s*:/i.test(body)) throw Error('请移除旧版 %%{init}%% 指令，再选择配色。');
  const start = body.replace(/^\s*%%[^\n]*/gm, '').trimStart();
  const flow = /^(?:flowchart|graph)\b/i.test(start);
  const sequence = /^sequenceDiagram\b/i.test(start);
  return {body, meta, flow, sequence, input};
}

// 输出标准 Markdown 代码块，去除离线预览专用的布局名称。
export function portable(source, key, dark) {
  const {body, meta, flow, sequence} = source;
  const original = meta.config || {};
  const style = theme(key, dark, flow, body);
  const config = {...original, ...style};
  delete config.layout;
  if (flow) config.flowchart = {...original.flowchart, ...style.flowchart};
  // 保留原有自定义样式，重新导入或切换明暗时只替换本工具的分区规则。
  if (sequence) {
    const css = (original.themeCSS || '').replaceAll(darkRegions, '').trim();
    config.themeCSS = [css, dark && darkRegions].filter(Boolean).join('\n');
    if (!config.themeCSS) delete config.themeCSS;
  }
  const header = stringify({...meta, config}, {lineWidth: 0}).trimEnd();
  return '---\n' + header + '\n---\n' + body;
}

// Markdown 围栏直接用于整块复制。
export function fenced(code) {
  return '```mermaid\n' + code + '\n```';
}
