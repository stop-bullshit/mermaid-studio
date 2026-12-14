import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { colors, editorTheme, editorDiagram, examples, readSource, portable, fenced } from '../src/theme.mjs';
import './build-integrations.mjs';

// 在离线工具中保留项目许可，并汇总随页面发布的第三方许可。
const { packages } = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const notices = [
  'Mermaid Studio',
  readFileSync('LICENSE', 'utf8').trimEnd(),
  'Mermaid Studio · 第三方组件及许可',
  'Mermaid 和布局插件的源码见 https://github.com/mermaid-js/mermaid',
  'ELK JavaScript 0.12.2 的源码按 EPL-2.0 提供，见 https://github.com/kieler/elkjs 和 https://registry.npmjs.org/elkjs/-/elkjs-0.12.2.tgz',
];
for (const [dir, dep] of Object.entries(packages)) {
  if (!dir || dep.dev || dir.includes('node_modules/@types/')) continue;
  const { name, version } = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'));
  const files = readdirSync(dir)
    .filter(file => /^(?:licen[sc]e(?:-MPL)?|copying|notice)(?:\.(?:txt|md))?$/i.test(file))
    .sort();
  if(name==='mermaid') files.push('THIRD_PARTY_NOTICES');
  if (!files.length) throw new Error(`缺少 ${name} 的许可文件`);
  const text = files.map(file => readFileSync(`${dir}/${file}`, 'utf8').trimEnd()).join('\n\n');
  notices.push(`${name} ${version}\n${dep.resolved}\n${text}`);
}
const noticeText = notices.join('\n\n').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '');
writeFileSync('THIRD_PARTY_NOTICES.txt', noticeText + '\n');

// 将渲染库和主题打成单个脚本，页面无需访问 CDN。
const bundle = await build({
  entryPoints: ['src/app.mjs'],
  bundle: true,
  write: false,
  minify: true,
  target: 'chrome110',
  format: 'iife',
  charset: 'utf8',
  legalComments: 'inline',
  loader: { '.txt': 'text' },
});

// 以浏览器解析后的换行格式计算 CSP 哈希，限制页面执行的脚本。
const engine = readFileSync('node_modules/mermaid/dist/mermaid.min.js','utf8');
const script = (engine+'\n;'+bundle.outputFiles[0].text).replace(/\r\n?/g, '\n').replace(/<\/script/gi, '<\\/script');
const hash = createHash('sha256').update(script).digest('base64');
const html = readFileSync('src/index.html', 'utf8')
  .replace(/\r\n?/g, '\n')
  .replace('__HASH__', hash)
  .replace('__APP__', () => script);
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', html);

// 将流程图和时序图的配色合并为编辑器可直接读取的主题。
mkdirSync('themes', { recursive: true });
for (const key of Object.keys(colors)) {
  for (const dark of [false, true]) {
    const config = editorTheme(key, dark);
    const filename = `${key}-${dark ? 'dark' : 'light'}.json`;
    writeFileSync(`themes/${filename}`, JSON.stringify(config, null, 2) + '\n');
  }
}
// 公共示例和调色台共用同一份源码及配置。
mkdirSync('examples', {recursive:true});
writeFileSync('examples/elk.md', fenced(editorDiagram(readSource(examples.elk))) + '\n');
for (const name of ['flowchart', 'multicolor', 'sequence']) {
  const body = name === 'flowchart' ? examples.flow.replace('B{资料齐全？}', 'B[资料齐全？]:::decision') : examples[name];
  writeFileSync('examples/' + name + '.md', fenced(portable(readSource(body), 'blue', false)) + '\n');
}
console.log(`已生成 docs/index.html 和 ${Object.keys(colors).length * 2} 份主题配置。`);
