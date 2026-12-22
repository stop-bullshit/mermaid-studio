import {colors, examples, editorTheme, editorDiagram, readSource, portable, fenced} from './theme.mjs';
import notices from '../THIRD_PARTY_NOTICES.txt';

import {prepareFlow} from './flow.cjs';

// 内嵌与 MPE 相同的 Mermaid 发行版，使用其原生 ELK 布局。
const mermaid = globalThis.mermaid;
mermaid.initialize({startOnLoad:false});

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

// 调整源码区占比，窄窗口保留足够空间操作两侧工具栏。
const workspace = el('workspace');
const sourcePanel = el('sourcePanel');
const splitter = el('splitter');
const toggleSource = el('toggleSource');
const defaultPercent = 34;
const minSourcePixels = 280;
const minPreviewPixels = 365;
let preferredPercent = defaultPercent;
let sourceScroll;
function setPanelWidth(percent) {
  const total = workspace.clientWidth;
  if (sourcePanel.hidden || !splitter.offsetWidth) return;
  const min = Math.ceil(minSourcePixels / total * 100);
  const max = Math.floor((total - minPreviewPixels - 1) / total * 100);
  const width = Math.min(max, Math.max(min, percent ?? preferredPercent));
  if (percent !== undefined) preferredPercent = percent === defaultPercent ? defaultPercent : width;
  workspace.style.setProperty('--source-width', width + '%');
  splitter.setAttribute('aria-valuemin', min);
  splitter.setAttribute('aria-valuemax', max);
  splitter.setAttribute('aria-valuenow', Math.round(width));
  splitter.setAttribute('aria-valuetext', '源码占 ' + Math.round(width) + '%');
}
new ResizeObserver(() => setPanelWidth()).observe(workspace);

// 拖出分隔线仍能继续调整，松开鼠标或触控取消即结束。
splitter.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return;
  const startX = event.clientX;
  const initial = sourcePanel.getBoundingClientRect().width;
  splitter.setPointerCapture(event.pointerId);
  splitter.classList.add('dragging');
  splitter.onpointermove = move => {
    if (move.pointerId !== event.pointerId) return;
    setPanelWidth(100 * (initial + move.clientX - startX) / workspace.clientWidth);
  };
};
splitter.onlostpointercapture = () => {
  splitter.classList.remove('dragging');
  splitter.onpointermove = null;
};
splitter.ondblclick = () => setPanelWidth(defaultPercent);
// 方向键按占比微调，Home 和 End 到达边界，Enter 复位。
splitter.onkeydown = event => {
  const width = Number(splitter.getAttribute('aria-valuenow'));
  const widths = {ArrowLeft:width - 2, ArrowRight:width + 2, Home:0, End:100, Enter:defaultPercent};
  if (!Object.hasOwn(widths,event.key)) return;
  event.preventDefault();
  setPanelWidth(widths[event.key]);
};

// 只切换面板可见性，保留原文本、选择范围、滚动位置和预览结果。
toggleSource.onclick = () => {
  const hide = !sourcePanel.hidden;
  if (hide) sourceScroll = {top:source.scrollTop, left:source.scrollLeft};
  sourcePanel.hidden = hide;
  splitter.hidden = hide;
  workspace.classList.toggle('is-collapsed',hide);
  toggleSource.setAttribute('aria-expanded',String(!hide));
  toggleSource.querySelector('span').textContent = hide ? '显示源码' : '隐藏源码';
  if (hide) return;
  setPanelWidth();
  source.scrollTo(sourceScroll);
  el('lines').scrollTop = source.scrollTop;
};

// 先使用 HTML 规则解析换行标签，再将预览和导出统一序列化成合法的 SVG。
function toImage(svg, background) {
  const template = document.createElement('template');
  template.innerHTML = svg;
  const root = template.content.firstElementChild;
  if (root?.localName !== 'svg') throw Error('SVG 解析失败，请核对图中的特殊字符。');
  const box = root.viewBox.baseVal;
  const width = Math.ceil(box.width || parseFloat(root.getAttribute('width')));
  const height = Math.ceil(box.height || parseFloat(root.getAttribute('height')));
  if (!width || !height) throw Error('图表没有有效尺寸。');
  root.removeAttribute('style');
  root.setAttribute('width', width);
  root.setAttribute('height', height);
  const paper = document.createElementNS(root.namespaceURI, 'rect');
  for (const [key,value] of Object.entries({x:box.x, y:box.y, width, height, fill:background})) paper.setAttribute(key, value);
  root.prepend(paper);
  const markup = new XMLSerializer().serializeToString(root);
  const blob = new Blob([markup], {type:'image/svg+xml;charset=utf-8'});
  return {width, height, blob, url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup)};
}

// 仅扩大预览区域，源码内容和分隔线位置不参与切换。
const previewPanel = el('previewPanel');
const expandPreview = el('expandPreview');
const fullscreen = el('fullscreen');
const pane = el('scroll');
let expanded = false;
let zoomMode = 'auto';
let renderedSource;
const previousViews = [];
let pendingFullscreen;

// 视口放大时浏览器可能清零滚动位置，提前保留当前图表的阅读状态。
function readingPosition() {
  return {zoom:zoomMode, left:pane.scrollLeft, top:pane.scrollTop};
}

// 进入放大或全屏前分别记录缩放和阅读位置，退出时逐层恢复。
function updateView() {
  const full = document.fullscreenElement === previewPanel;
  const depth = Number(expanded) + Number(full);
  if (depth === previousViews.length) return;
  const entering = depth > previousViews.length;
  if (entering) previousViews.push(pendingFullscreen ?? readingPosition());
  pendingFullscreen = null;
  const viewing = depth > 0;
  previewPanel.classList.toggle('is-viewing',viewing);
  for (const part of [document.querySelector('header'),document.querySelector('.controls'),sourcePanel,splitter,document.querySelector('footer')]) {
    part.inert = viewing;
  }
  // 关闭原生全屏时，回到进入前的页内模式。
  expandPreview.hidden = full;
  for (const [button, active, label] of [
    [expandPreview, expanded, expanded ? '还原预览' : '放大预览'],
    [fullscreen, full, full ? '退出全屏' : '全屏']
  ]) {
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',label);
    button.title = active ? label + ' (Esc)' : label;
    button.querySelector('span').textContent = label;
  }
  if (entering) {
    resize();
    return;
  }
  const saved = previousViews.pop();
  resize(saved.zoom);
  pane.scrollTo(saved.left, saved.top);
}

// 浏览器禁止全屏时，仍提供占满网页的预览。
expandPreview.onclick = () => {
  expanded = !expanded;
  updateView();
};
fullscreen.onclick = async () => {
  if (document.fullscreenElement === previewPanel) {
    await document.exitFullscreen();
    return;
  }
  pendingFullscreen = readingPosition();
  try {
    await previewPanel.requestFullscreen();
  } catch {
    pendingFullscreen = null;
    expanded = true;
    updateView();
    notify('当前浏览器未允许全屏，已放大预览');
  }
};
document.addEventListener('fullscreenchange', updateView);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || event.repeat || document.querySelector('dialog[open]')) return;
  if (document.fullscreenElement === previewPanel) {
    document.exitFullscreen();
  } else if (expanded) {
    expanded = false;
    updateView();
    expandPreview.focus({preventScroll:true});
  }
});

// 放大模式允许小图进一步铺开，导出尺寸保持不变。
function resize(mode = 'auto') {
  if (!current) return;
  const widthFit = (pane.clientWidth - 46) / current.width;
  const fit = Math.min(widthFit, (pane.clientHeight - 46) / current.height, previousViews.length ? 4 : 1.5);
  zoomMode = mode;
  // 长时序图默认优先保证文字大小，允许滚动查看；适应窗口仍可看全图。
  zoom = fit;
  if (mode === 'auto' && current.sequence && fit < .8) {
    zoom = Math.max(.8, Math.min(1, widthFit));
  }
  if (mode === 'width') zoom = Math.min(6, widthFit);
  if (typeof mode === 'number') zoom = Math.max(.05, Math.min(6, mode));
  el('fitWidth').setAttribute('aria-pressed', String(mode === 'width'));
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
    // 增强预览沿用 MPE 的布局、HTML 字体与节点测量方式，保留图内配置。
    mermaid.initialize({
      ...(useElk ? config : {layout:'dagre',flowchart:{layout:'dagre'}}),
      startOnLoad:false, securityLevel:'strict', suppressErrorRendering:true,
      cloneCssStyles:false
    });
    const input = useElk ? prepareFlow(parsed.input, false) : code;
    const {svg} = await mermaid.render('studioChart' + id, input);
    if (id !== generation) return;
    const output = toImage(svg, dark ? '#181b21' : '#ffffff');
    diagram.src = output.url;
    await diagram.decode();
    if (id !== generation) return;
    // 保留通用版和带 ELK 布局的编辑器版，二者都可以继续编辑。
    current = {...output, markdown:fenced(code), elk:parsed.flow ? fenced(editorDiagram(parsed)) : null, config, sequence:parsed.sequence};
    el('copyElk').hidden = !parsed.flow;
    el('fitWidth').hidden = !parsed.sequence;
    diagram.hidden = false;
    // 同一张时序图切换配色时保留当前阅读倍率。
    resize(parsed.sequence && renderedSource === source.value ? zoomMode : 'auto');
    renderedSource = source.value;
    el('info').textContent = useElk ? 'Mermaid 12.4.1 · 编辑器布局' : 'Mermaid 12.4.1 · 通用主题';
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
el('fit').onclick = () => resize('fit');
el('fitWidth').onclick = () => resize('width');
el('zoom').onclick = () => resize(1);
el('guide').onclick = () => el('help').showModal();
new ResizeObserver(() => resize(zoomMode)).observe(pane);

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
