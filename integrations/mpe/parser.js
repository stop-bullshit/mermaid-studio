({
  // 由 scripts/build-integrations.mjs 和 src/flow.cjs 生成，运行 npm run build 可更新。
  // 只处理 Mermaid 围栏，布局由 mermaidConfig 提供。
  onWillParseMarkdown: async function(markdown) {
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
    return prepareMarkdown(markdown);
  },
  onDidParseMarkdown: async function(html) {
    return html;
  },
})
