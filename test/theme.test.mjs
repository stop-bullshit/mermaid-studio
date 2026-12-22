import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { colors, examples, editorTheme, editorDiagram, readSource, portable, fenced } from '../src/theme.mjs';

// 核对主题 JSON 与调色台实际导出的配色。
test('七种颜色各有明暗版本，流程图和时序图配色一致', () => {
  assert.equal(readdirSync('themes').filter(f => f.endsWith('.json')).length, 14);
  for (const [name, palette] of Object.entries(colors)) {
    for (const dark of [true, false]) {
      const file = 'themes/' + name + (dark ? '-dark.json' : '-light.json');
      const config = JSON.parse(readFileSync(file, 'utf8'));
      const expected = editorTheme(name, dark);
      assert.deepEqual(config, expected);
      assert.equal(config.themeVariables.primaryColor, palette[dark ? 3 : 2][0]);
      assert.equal(config.themeVariables.actorBkg, config.themeVariables.primaryColor);
      assert.equal(config.flowchart.layout, 'elk');
      assert.equal(config.flowchart.wrappingWidth, 196);
      assert.match(config.themeCSS, /pointEnd/);
      assert.match(config.themeCSS, /pointStart/);
      assert.match(config.themeCSS, /\.node\.wide/);
    }
  }
});

// 编辑器版只指定排版，保留自定义节点、文字和其他 Mermaid 参数。
test('ELK 示例可重复复制，保留判断、宽节点和长文本', () => {
  const code = readFileSync('examples/elk.md', 'utf8');
  const parsed = readSource(code);
  assert.equal(parsed.body, examples.elk);
  assert.equal(fenced(editorDiagram(parsed)), code.trim());
  assert.equal(parsed.meta.config.layout, 'elk');
  assert.equal(parsed.meta.config.elk.preset, 'legacy');
  assert.equal(parsed.meta.config.flowchart.minNodeWidth, 0);
  assert.equal(parsed.meta.config.flowchart.padding, 18);
  assert.equal(parsed.meta.config.themeCSS, undefined);
  assert.ok(parsed.body.includes(':::decision') && parsed.body.includes(':::wide'));
  assert.equal((parsed.body.match(/-->/g) || []).length, 12);
});

// 浅色蓝主题对齐用户样式，Markdown 仍能交给无 ELK 的渲染器。
test('编辑器优先使用图内 ELK，通用版不依赖 ELK', () => {
  const input = readSource('---\ntitle: 校验\nconfig:\n  flowchart:\n    layout: dagre\n    curve: step\n---\n' + examples.flow);
  const elk = readSource(editorDiagram(input));
  assert.equal(elk.meta.title, '校验');
  assert.equal(elk.body, examples.flow);
  assert.equal(elk.meta.config.flowchart.layout, undefined);
  assert.equal(elk.meta.config.flowchart.curve, 'step');
  const generic = readSource(portable(elk,'blue',false));
  assert.equal(generic.meta.config.layout, undefined);
  assert.equal(generic.meta.config.themeVariables.primaryColor, '#deecf8');
  assert.equal(generic.meta.config.themeVariables.primaryTextColor, '#0169cc');
});

// 已有配置切换主题后保留图名、正文和自定义方向。
test('完整 Markdown 围栏可多次导入，保留图名与非主题选项', () => {
  const source = readSource(fenced('---\ntitle: 订单处理\nconfig:\n  layout: elk\n  flowchart:\n    curve: step\n---\n'+examples.flow));
  const result = readSource(fenced(portable(source, 'green', true)));
  assert.equal(result.meta.title, '订单处理');
  assert.equal(result.body, examples.flow);
  assert.equal(result.meta.config.flowchart.curve, 'step');
  assert.equal(result.meta.config.layout, undefined);
  assert.equal(result.meta.config.themeVariables.darkMode, true);
});

// 节点只导出用到的颜色，用户自定义类优先。
test('仅为引用且未定义的节点类生成样式', () => {
  const source = readSource(examples.multicolor+'\nclassDef green fill:#fff');
  const {meta} = readSource(portable(source, 'blue', false));
  assert.match(meta.config.themeCSS, /\.node\.orange /);
  assert.doesNotMatch(meta.config.themeCSS, /\.node\.(green|purple) /);
});

// 流程图和时序图分别生成适用的配置。
test('示例、Windows 换行与注释可正常读取', () => {
  for (const body of Object.values(examples)) {
    const source = readSource(fenced('%% 测试注释\n'+body).replaceAll('\n','\r\n'));
    const output = readSource(portable(source, 'purple', false));
    assert.equal(output.flow, body.startsWith('flowchart'));
    assert.equal(output.body, '%% 测试注释\n'+body);
    assert.equal(Boolean(output.meta.config.themeCSS), output.flow);
  }
});

// 深色时序图保留分区颜色源码，区块、消息和分支标签使用不同的明度。
test('深色时序图处理显式分区背景并保持正文不变', () => {
  const body = `%% 审稿示例
sequenceDiagram
    autonumber
    box rgb(230,243,255) 审阅
        participant B as 编辑
    end
    rect rgb(228,249,232)
        alt 资料齐全
            A->>B: 提交文章
        else 暂缺材料
            B-->>A: 请补充摘要
        end
    end`;
  const input = readSource(fenced(body));
  const result = readSource(portable(input, 'blue', true));
  assert.equal(result.sequence, true);
  assert.equal(result.body, body);
  assert.match(result.meta.config.themeCSS, /rect\.rect\{filter:.*brightness\(/);
  assert.equal(result.meta.config.themeVariables.signalTextColor, '#f1f5f9');
  assert.equal(result.meta.config.themeVariables.loopTextColor, '#f1f5f9');
  assert.ok(editorTheme('blue', true).themeCSS.includes(result.meta.config.themeCSS));
});

// 从 Markdown 粘回调色台后，明暗切换只撤回本工具追加的背景规则。
test('主题反复切换不累积滤镜，保留自定义 CSS 和其他图表样式', () => {
  const css = '.actor{font-weight:600}';
  const source = readSource('---\nconfig:\n  themeCSS: "' + css + '"\n---\n' + examples.sequence);
  const dark = portable(source,'green',true);
  assert.equal(portable(readSource(dark),'green',true),dark);
  assert.equal(readSource(portable(readSource(dark),'green',false)).meta.config.themeCSS,css);
  for (const body of [examples.flow,'pie\n  "项目": 1']) {
    const other = readSource(portable(readSource(body),'blue',true));
    assert.equal(other.sequence,false);
    assert.doesNotMatch(other.meta.config.themeCSS || '',/brightness\(/);
  }
});

// 多图及旧初始化指令不能悄悄覆盖所选主题。
test('提示空内容、多个代码块和旧版初始化指令', () => {
  assert.throws(() => readSource('  '), /输入/);
  assert.throws(() => readSource(fenced(examples.flow)+'\n'+fenced(examples.group)), /一张/);
  assert.throws(() => readSource('%%{init: {}}%%\n'+examples.flow), /旧版/);
});

// 离线成品包含完整脚本，内容与 CSP 声明一致。
test('单文件页面无需外链脚本，内嵌脚本哈希有效', () => {
  const html = readFileSync('docs/index.html', 'utf8');
  const script = html.match(/<script>([\s\S]+)<\/script>/)[1];
  const hash = createHash('sha256').update(script).digest('base64');
  assert.ok(html.includes("'sha256-" + hash + "'"));
  assert.doesNotMatch(html.slice(0,html.indexOf('<script>')), /<script\s+src=/i);
  assert.ok(html.includes('Eclipse Public License'));
});
