// 由 scripts/build-integrations.mjs 和 src/flow.cjs 生成，运行 npm run build 可更新。
function prepareFlow(source, addLayout = true) {
  // 旧版 ELK 模板只声明了预设，补足对齐方向，已手动选择参数的图保持原样。
  if (addLayout && source.trimStart().startsWith('---')) {
    const yaml = /^\s*---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n\s*(?:flowchart|graph)\b/i.exec(source);
    if (!yaml || !/^ +layout: *elk *\r?$/m.test(yaml[1]) || /nodePlacement|straightenEdges/.test(yaml[1])) return source;
    const config = yaml[1].replace(/^( +elk: *\r?\n)( +)preset: *legacy *(?=\r?$)/m,
      (_,section,indent) => section + indent + 'preset: legacy\n' + indent + 'nodePlacementAlignment: LEFTUP');
    return source.replace(yaml[1], () => config);
  }
  const first = source.replace(/^\s*%%(?!\{)[^\r\n]*/gm, '').trimStart();
  if (!/^(?:flowchart|graph)\b/i.test(first) || /%%\{/.test(source)) return source;

  // 跳过注释、已引用的标签和矩形文本，只替换没有指定样式的标准菱形。
  const token = /%%[^\r\n]*|"(?:\\.|[^"\\\r\n])*"|\|[^|\r\n]*\||\[[^\]\r\n]*\]|(?<![\w\p{L}.-])([\w\p{L}.-]+)\{("(?:\\.|[^"\\\r\n])*"|[^{}"\[\]\r\n]+)\}(?!:::)/gu;
  const body = source.replace(token, (match, id, decision) => {
    if (!id) return match;
    return id + '[' + decision + ']:::decision';
  });
  // MPE 已从全局配置启用 ELK，保持原 Markdown 的行数。
  if (!addLayout) return body;
  return '---\nconfig:\n  layout: elk\n  elk:\n    preset: legacy\n    nodePlacementAlignment: LEFTUP\n    straightenEdges: true\n  flowchart:\n    minNodeWidth: 0\n    wrappingWidth: 196\n    padding: 18\n  themeVariables:\n    fontSize: 14px\n---\n' + body;
}

// Typora 图表组件加载完成后仅接入一次。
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

// 首次加载期间等待编辑器就绪，接入后停止观察。
if (!attachPreview()) {
  const observer = new MutationObserver(() => {
    if (attachPreview()) observer.disconnect();
  });
  observer.observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
}
