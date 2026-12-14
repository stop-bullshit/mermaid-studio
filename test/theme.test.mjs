import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { colors, examples, theme, readSource, portable, fenced } from '../src/theme.mjs';

// 核对主题 JSON 与调色台实际导出的配色。
test('七种颜色各有明暗版本，流程图和时序图配色一致', () => {
  assert.equal(readdirSync('themes').filter(f => f.endsWith('.json')).length, 14);
  for (const [name, palette] of Object.entries(colors)) {
    for (const dark of [true, false]) {
      const file = 'themes/' + name + (dark ? '-dark.json' : '-light.json');
      const config = JSON.parse(readFileSync(file, 'utf8'));
      const expected = theme(name, dark);
      Object.assign(expected.themeVariables, theme(name, dark, false).themeVariables);
      assert.deepEqual(config, expected);
      assert.equal(config.themeVariables.primaryColor, palette[dark ? 3 : 2][0]);
      assert.equal(config.themeVariables.actorBkg, config.themeVariables.primaryColor);
    }
  }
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
