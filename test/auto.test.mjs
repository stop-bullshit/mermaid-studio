import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from 'yaml';
import { prepareFlow } from '../src/flow.cjs';

// 用普通图和带样式图验证编辑器自动预览，不依赖本机安装环境。
const read = file => readFileSync('integrations/' + file, 'utf8');
const diagram = 'flowchart TD\n  A[上传图片] --> B{"格式有效？"}\n  B -->|是| C[生成缩略图]';
const marked = diagram.replace('B{"格式有效？"}', 'B["格式有效？"]:::decision');
const sequence = 'sequenceDiagram\n  A->>B: 上传图片';
const explicit = '---\nconfig:\n  layout: dagre\n  flowchart:\n    padding: 10\n---\n' + diagram;

test('普通流程图补充 ELK 直连参数，保持正文和分支文字', () => {
  const rendered = prepareFlow(diagram);
  const [,header,body] = rendered.split('---\n');
  const {config} = parse(header);
  assert.equal(config.layout, 'elk');
  assert.equal(config.elk.nodePlacementAlignment, 'LEFTUP');
  assert.equal(config.elk.straightenEdges, true);
  assert.equal(config.flowchart.wrappingWidth, 196);
  assert.equal(body, marked);
  assert.equal(prepareFlow(rendered), rendered);
  assert.equal(prepareFlow('graph LR\nA-->B{成功？}', false), 'graph LR\nA-->B[成功？]:::decision');
});

test('仅给未指定对齐方式的旧版 ELK 模板补齐方向', () => {
  const legacy = '---\nconfig:\n  layout: elk\n  elk:\n    preset: legacy\n---\n' + marked;
  const upgraded = prepareFlow(legacy);
  assert.equal(upgraded, legacy.replace('preset: legacy', 'preset: legacy\n    nodePlacementAlignment: LEFTUP'));
  assert.equal(prepareFlow(upgraded), upgraded);
  for (const custom of ['nodePlacementAlignment: RIGHTUP', 'nodePlacementStrategy: SIMPLE', 'straightenEdges: false']) {
    const chosen = legacy.replace('preset: legacy', 'preset: legacy\n    ' + custom);
    assert.equal(prepareFlow(chosen), chosen);
  }
  for (const other of [explicit, sequence, '普通文本', '%%{init: {"theme":"base"}}%%\n' + diagram]) {
    assert.equal(prepareFlow(other), other);
  }
});

test('已有颜色、六边形、注释和文本里的花括号保持原样', () => {
  const custom = 'graph LR\n  %% 节点 X{注释}\n  A["a{b}"] -->|f{x}| B{{颜色}}\n  B --> C{选择}:::green\n  C --> D@{shape: rect}';
  assert.equal(prepareFlow(custom, false), custom);
  assert.equal(prepareFlow(marked, false), marked);
});

// VSIX 内的 flow.cjs 来自共享源码，模拟扩展宿主传递给 Markdown 渲染器的上下文。
test('VS Code 只向渲染器传递副本，不修改源 token 和行号', () => {
  const exports = {};
  runInNewContext(read('vscode/extension.cjs'), {
    exports,
    require(name) {
      assert.equal(name, './flow.cjs');
      return {prepareFlow};
    }
  });
  const md = exports.activate().extendMarkdownIt({
    renderer: {rules: {fence: (tokens, index) => tokens[index]}}
  });
  for (const info of ['mermaid', 'text', 'markdown']) {
    const token = Object.freeze({info, content:diagram, map:[2,7]});
    const result = md.renderer.rules.fence(Object.freeze([token]), 0, {}, {}, {});
    assert.equal(result.content, info === 'mermaid' ? prepareFlow(diagram) : diagram);
    assert.equal(token.content, diagram);
    assert.equal(result.map, token.map);
    if (info !== 'mermaid') assert.equal(result, token);
  }
});

// 逐个核对 MPE 的嵌套示例、混合围栏、Windows 换行和重复解析。
test('MPE 只改完整的 Mermaid 围栏，保留代码行号和其它内容', async () => {
  const parser = runInNewContext(read('mpe/parser.js'));
  const wrap = (text,lang='mermaid',marker='```') => marker + lang + '\n' + text + '\n' + marker;
  const document = body => [
    '示例 B{文字}', wrap(diagram,'text'), wrap(wrap(diagram),'md','````'),
    wrap(sequence), wrap(explicit), wrap(body), wrap(body,'mermaid','~~~'),
    '```mermaid\n' + diagram
  ].join('\n\n').replaceAll('\n','\r\n');
  const actual = await parser.onWillParseMarkdown(document(diagram));
  assert.equal(actual, document(marked));
  assert.equal(await parser.onWillParseMarkdown(actual), actual);
  assert.equal(await parser.onDidParseMarkdown('<p>标题</p>'), '<p>标题</p>');
});

// 用冻结的 Mermaid 接口验证 Typora 仅转换预览，并在布局不可用时恢复原图。
test('Typora 保留直接导出和其他图表，渲染失败时回退', async () => {
  let refreshes = 0;
  const diagrams = {modeLoaded:true, refreshDiagram() { refreshes++; }};
  const original = Object.freeze({
    async render(id, source) {
      if (id === 'fallback' && source !== diagram) throw Error('布局不可用');
      return source;
    }
  });
  const window = {File:{editor:{diagrams}}, mermaidAPI:original};
  runInNewContext(read('typora/preview.js'), {window});
  const target = {classList:{contains: name => name === 'md-diagram-panel-preview'}};
  assert.equal(refreshes, 1);
  assert.equal(await window.mermaidAPI.render('preview', diagram, target), prepareFlow(diagram));
  assert.equal(await window.mermaidAPI.render('export', diagram), diagram);
  assert.equal(await window.mermaidAPI.render('other', sequence, target), sequence);
  assert.equal(await window.mermaidAPI.render('fallback', diagram, target), diagram);
});
