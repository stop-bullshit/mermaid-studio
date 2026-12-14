'use strict';
const {prepareFlow} = require('./flow.cjs');

// 仅在内置 Markdown 预览渲染 Mermaid 围栏时传入临时文本。
exports.activate = () => ({
  extendMarkdownIt(md) {
    const render = md.renderer.rules.fence;
    md.renderer.rules.fence = function(tokens, index, options, env, self) {
      const token = tokens[index];
      if (token.info.trim().toLowerCase() !== 'mermaid') {
        return render.call(this, tokens, index, options, env, self);
      }
      const content = prepareFlow(token.content);
      if (content === token.content) return render.call(this, tokens, index, options, env, self);
      // 预览使用独立的图表副本，原始解析缓存保留源码及行号。
      const preview = tokens.slice();
      preview[index] = Object.assign(Object.create(Object.getPrototypeOf(token)), token, {content});
      return render.call(this, preview, index, options, env, self);
    };
    return md;
  }
});
