import { mkdirSync, writeFileSync } from 'node:fs';
import { prepareFlow } from '../src/flow.cjs';

// Typora 只替换编辑区预览的临时输入，直接导出等其他调用沿用原始参数。
function attachPreview() {
  const diagrams = window.File?.editor?.diagrams;
  const api = window.mermaidAPI;
  if (!api?.render || !diagrams?.modeLoaded) return false;
  window.mermaidAPI = {
    ...api,
    async render(id, source, container) {
      if (!container?.classList?.contains('md-diagram-panel-preview')) {
        return api.render(id, source, container);
      }
      const display = prepareFlow(source);
      if (display === source) return api.render(id, source, container);
      // 当前渲染器无法识别新布局时，回到原文渲染并保留原生提示。
      try {
        return await api.render(id, display, container);
      } catch {
        return api.render(id, source, container);
      }
    }
  };
  diagrams.refreshDiagram(true);
  return true;
}

// MPE 逐个处理完整的 Markdown 围栏，保留普通代码、行号和换行符。
function prepareMarkdown(markdown) {
  const lines = markdown.split('\n');
  let start = -1, fence, mermaid;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (start < 0) {
      const mark = /^(`{3,}|~{3,})(.*)$/.exec(line);
      if (!mark) continue;
      start = i;
      fence = mark[1];
      mermaid = mark[2].trim().toLowerCase() === 'mermaid';
      continue;
    }
    if (!line.startsWith(fence) || !/^(`+|~+)$/.test(line)) continue;
    if (mermaid && i > start + 1) {
      const code = lines.slice(start + 1, i).join('\n');
      const rendered = prepareFlow(code, false);
      if (code !== rendered) {
        const updated = rendered.split('\n');
        for (let j = 0; j < updated.length; j++) lines[start + 1 + j] = updated[j];
      }
    }
    start = -1;
  }
  return lines.join('\n');
}

// 两种宿主都使用独立脚本，不依赖安装目录、Node.js 或网络。
const banner = '// 由 scripts/build-integrations.mjs 和 src/flow.cjs 生成，运行 npm run build 可更新。';
const flow = prepareFlow.toString().replace(/\r\n/g, '\n');
mkdirSync('integrations/typora', {recursive:true});
writeFileSync('integrations/typora/preview.js', `${banner}
${flow}

// Typora 图表组件加载完成后仅接入一次。
${attachPreview}

// 首次加载期间等待编辑器就绪，接入后停止观察。
if (!attachPreview()) {
  const observer = new MutationObserver(() => {
    if (attachPreview()) observer.disconnect();
  });
  observer.observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
}
`.replace(/\r\n/g, '\n'));

// MPE 的 parser.js 以对象表达式运行，保持解析后钩子原样返回。
const hooks = [flow, prepareMarkdown.toString()].join('\n\n')
  .replace(/\r\n/g, '\n').split('\n').map(line => line ? '    ' + line : '').join('\n');
mkdirSync('integrations/mpe', {recursive:true});
writeFileSync('integrations/mpe/parser.js', `({
  ${banner}
  // 只处理 Mermaid 围栏，布局由 mermaidConfig 提供。
  onWillParseMarkdown: async function(markdown) {
${hooks}
    return prepareMarkdown(markdown);
  },
  onDidParseMarkdown: async function(html) {
    return html;
  },
})
`);
