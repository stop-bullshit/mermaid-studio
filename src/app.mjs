import mermaid from 'mermaid';
import elkLayouts from '@mermaid-js/layout-elk';
import {colors, examples, editorTheme, editorDiagram, readSource, portable, fenced} from './theme.mjs';
import notices from '../THIRD_PARTY_NOTICES.txt';

// 离线预览先统一节点尺寸，再交给开源 ELK 排版。
const elk = elkLayouts.find(layout => layout.name === 'elk');
mermaid.registerLayoutLoaders([{
  ...elk, name: 'studio',
  async loader() {
    const engine = await elk.loader();
    return {
      async render(graph, svg, helpers, options) {
        for (const node of graph.nodes) {
          if (node.isGroup) continue;
          if (['diamond','diam','decision','question'].includes(node.shape)) {
            node.shape = 'rect';
            node.cssClasses = (node.cssClasses || '') + ' decision';
          }
          if (!['rect','squareRect','proc','process','rectangle','rounded','roundedRect','event'].includes(node.shape)) continue;
          node.shape = 'rect';
          node.labelPaddingX = 36;
          node.height = Math.max(60, node.height || 0);
          node.padding = 16;
          // 宽节点为换行后的短句保留相同的可用宽度。
          if (node.cssClasses?.split(/\s+/).includes('wide')) node.width = Math.max(268, node.width || 0);
        }
        await engine.render(graph, svg, helpers, options);
        const root = svg.node();
        // 分支标签沿文字中心扩展底框。
        for (const label of root.querySelectorAll('.edgeLabel .label')) {
          const rect = label.querySelector('rect.background');
          const text = label.querySelector('text');
          if (!text || !rect) continue;
          const box = text.getBBox();
          const height = Math.max(26, box.height + 8);
          rect.setAttribute('x', box.x - 12);
          rect.setAttribute('y', box.y + (box.height - height) / 2);
          rect.setAttribute('width', box.width + 24);
          rect.setAttribute('height', height);
          rect.style.removeProperty('stroke');
        }
        // 标准箭头改为空心折线，双向连线保留两个方向。
        for (const arrow of root.querySelectorAll('marker[id*="-pointEnd"],marker[id*="-pointStart"]')) {
          const end = arrow.id.includes('-pointEnd');
          const path = arrow.querySelector('path');
          if (!path) continue;
          arrow.setAttribute('viewBox', '0 0 10 10');
          arrow.setAttribute('markerUnits', 'userSpaceOnUse');
          arrow.setAttribute('markerWidth', '10');
          arrow.setAttribute('markerHeight', '10');
          arrow.setAttribute('refX', end ? 8 : 2);
          arrow.setAttribute('refY', '5');
          path.setAttribute('d', end ? 'M4 1 L8 5 L4 9' : 'M6 1 L2 5 L6 9');
          path.style.cssText = 'fill:none;stroke-width:1;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:none';
        }
      }
    };
  }
}]);

// 页面只在内存里保存用户输入与当前图像。
const el = id => document.getElementById(id);
const source = el('source');
const diagram = el('diagram');
const actions = ['md', 'copy', 'copyElk', 'svg', 'png', 'json'].map(el);
let color = 'blue', dark = false, enhanced = true, generation = 0;
let pending = Promise.resolve(), timer, toast, current, zoom;
let lastExample = examples.flow;
source.value = lastExample;
el('licenses').textContent = notices;

// 预览图像与导出文件使用同一份 SVG。
function toImage(svg, background) {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  const root = doc.documentElement;
  if (root.localName !== 'svg') throw Error('SVG 解析失败，请核对图中的特殊字符。');
  const box = root.viewBox.baseVal;
  const width = Math.ceil(box.width || parseFloat(root.getAttribute('width')));
  const height = Math.ceil(box.height || parseFloat(root.getAttribute('height')));
  if (!width || !height) throw Error('图表没有有效尺寸。');
  root.removeAttribute('style');
  root.setAttribute('width', width);
  root.setAttribute('height', height);
  const paper = doc.createElementNS(root.namespaceURI, 'rect');
  for (const [key,value] of Object.entries({x:box.x, y:box.y, width, height, fill:background})) paper.setAttribute(key, value);
  root.prepend(paper);
  const blob = new Blob([new XMLSerializer().serializeToString(root)], {type:'image/svg+xml;charset=utf-8'});
  return {width, height, blob};
}

// 大图按窗口缩放，导出尺寸保持不变。
function resize(ratio) {
  if (!current) return;
  const pane = el('scroll');
  const fit = Math.min((pane.clientWidth - 46) / current.width, (pane.clientHeight - 46) / current.height, 1.5);
  zoom = ratio == null ? fit : Math.max(.05, Math.min(6, ratio));
  diagram.width = Math.round(current.width * zoom);
  diagram.height = Math.round(current.height * zoom);
  el('zoom').textContent = Math.round(zoom * 100) + '%';
}

// 串行渲染，快速切换时仅展示最后一次输入。
async function draw(id) {
  if (id !== generation) return;
  try {
    const parsed = readSource(source.value);
    const code = portable(parsed, color, dark);
    const useElk = enhanced && parsed.flow;
    const config = editorTheme(color, dark);
    mermaid.initialize({
      startOnLoad:false, securityLevel:'strict', suppressErrorRendering:true,
      layout:useElk ? 'studio' : 'dagre',
      secure:['securityLevel','startOnLoad','maxTextSize','maxEdges','suppressErrorRendering','layout']
    });
    const {svg} = await mermaid.render('studioChart' + id, code);
    if (id !== generation) return;
    const output = toImage(svg, dark ? '#181b21' : '#ffffff');
    if (diagram.src) URL.revokeObjectURL(diagram.src);
    diagram.src = URL.createObjectURL(output.blob);
    await diagram.decode();
    if (id !== generation) return;
    // 保留通用版和带 ELK 布局的编辑器版，二者都可以继续编辑。
    current = {...output, markdown:fenced(code), elk:parsed.flow ? fenced(editorDiagram(parsed)) : null, config};
    el('copyElk').hidden = !parsed.flow;
    diagram.hidden = false;
    resize();
    el('info').textContent = useElk ? 'ELK 排版 · 增强流程图' : 'Mermaid 11.16.0 · 通用主题';
    el('size').textContent = output.width + ' × ' + output.height;
    for (const button of actions) button.disabled = false;
  } catch (error) {
    if (id !== generation) return;
    console.warn(error);
    diagram.hidden = true;
    el('error').hidden = false;
    el('error').textContent = String(error.message || error).slice(0,650);
    el('info').textContent = '请检查源码';
    el('size').textContent = '';
  }
}

// 源码变化期间禁止下载旧图。
function update(delay = 0) {
  const id = ++generation;
  clearTimeout(timer);
  current = null;
  for (const button of actions) button.disabled = true;
  const count = source.value.split('\n').length;
  el('lines').textContent = Array.from({length:count}, (_,i) => i + 1).join('\n');
  el('lines').scrollTop = source.scrollTop;
  el('count').textContent = count + ' 行';
  el('error').hidden = true;
  el('info').textContent = '正在排版…';
  el('size').textContent = '';
  el('tip').textContent = enhanced ? '图片保留当前排版。复制 Markdown 时使用通用主题。' : '这里预览的是可复制的 Markdown。其他编辑器的排版可能略有差异。';
  timer = setTimeout(() => { pending = pending.then(() => draw(id)); }, delay);
}

// 颜色与明暗模式同步到预览和后续导出。
for (const [key, [name, swatch]] of Object.entries(colors)) {
  const button = document.createElement('button');
  button.title = name;
  button.setAttribute('aria-label', name);
  button.setAttribute('aria-pressed', key === color);
  button.style.setProperty('--swatch', swatch);
  button.onclick = () => {
    for (const other of el('colors').children) other.setAttribute('aria-pressed', other === button);
    el('palette').textContent = name;
    color = key;
    update();
  };
  el('colors').append(button);
}
el('palette').textContent = colors[color][0];
el('mode').onclick = () => {
  dark = !dark;
  document.documentElement.dataset.mode = dark ? 'dark' : 'light';
  el('mode').textContent = dark ? '☀ 浅色' : '☾ 深色';
  el('mode').setAttribute('aria-pressed', dark);
  update();
};
el('mode').textContent = '☾ 深色';
for (const key of ['enhanced','plain']) el(key).onclick = () => {
  enhanced = key === 'enhanced';
  el('enhanced').setAttribute('aria-pressed', enhanced);
  el('plain').setAttribute('aria-pressed', !enhanced);
  update();
};

// 示例载入前确认是否替换用户编辑过的源码。
el('example').onchange = event => {
  const key = event.target.value;
  event.target.value = '';
  if (!key) return;
  if (source.value.trim() && source.value !== lastExample && !confirm('载入示例会替换当前源码，继续吗？')) return;
  source.value = lastExample = examples[key];
  update();
};
source.oninput = () => update(300);
source.onscroll = () => { el('lines').scrollTop = source.scrollTop; };
el('in').onclick = () => resize(zoom * 1.2);
el('out').onclick = () => resize(zoom / 1.2);
el('fit').onclick = () => resize();
el('zoom').onclick = () => resize(1);
el('guide').onclick = () => el('help').showModal();
new ResizeObserver(() => resize()).observe(el('scroll'));

// 本地文件按当前主题命名，下载后释放地址。
function save(blob, extension) {
  const a = document.createElement('a');
  a.download = 'mermaid-' + color + (dark ? '-dark.' : '-light.') + extension;
  a.href = URL.createObjectURL(blob);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function notify(message) {
  clearTimeout(toast);
  el('notice').textContent = message;
  el('notice').hidden = false;
  toast = setTimeout(() => { el('notice').hidden = true; }, 2600);
}
el('svg').onclick = () => save(current.blob, 'svg');
el('md').onclick = () => save(new Blob([current.markdown + '\n'], {type:'text/markdown;charset=utf-8'}), 'md');
el('json').onclick = () => save(new Blob([JSON.stringify(current.config,null,2)], {type:'application/json'}), 'json');
// 浏览器未授权剪贴板时，两种代码块都可以从弹窗复制。
async function copyDiagram(code, message) {
  try {
    await navigator.clipboard.writeText(code);
    notify(message);
  } catch {
    el('manualText').value = code;
    el('manual').showModal();
    el('manualText').select();
  }
}
el('copy').onclick = () => copyDiagram(current.markdown, '已复制带主题的 Markdown');
el('copyElk').onclick = () => copyDiagram(current.elk, '已复制 ELK 流程图，配色由编辑器样式提供');
el('png').onclick = () => {
  // 普通图导出两倍分辨率，超长图限制画布开销。
  const {width, height} = current;
  const scale = Math.min(2, 8192 / Math.max(width,height), Math.sqrt(32000000 / (width * height)));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  try {
    canvas.getContext('2d').drawImage(diagram,0,0,canvas.width,canvas.height);
    canvas.toBlob(blob => blob ? save(blob,'png') : notify('PNG 绘制失败，请导出 SVG。'));
  } catch {
    notify('此图含有浏览器限制的内容，请导出 SVG。');
  }
};
update();
