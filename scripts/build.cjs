// Build a portable, single-file reading copy. No directory scans or copied drafts.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const katex = require('katex');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const chapters = [
  ['01-duration', 'Funding duration'],
  ['02-weights', 'Exponential weights'],
  ['03-replication', 'Rolling gains'],
  ['04-pricing', 'Pricing and carry'],
  ['05-settlement', 'Settlement'],
  ['06-implementation', 'Listed contracts'],
  ['07-reading', 'Sources and scope']
];
const nav = [];
const chapterOptions = [];
const proofs = [
  'The memoryless maturity distribution',
  'Fixed expiries and the moving average',
  'The terminal condition and uniqueness',
  'The value of a coupon reset',
  'Ageing the geometric strip',
  'Opening and closing payments'
];
const markdown = chapters.map(([file,label]) => {
  const id = file.slice(3);
  const num = file.slice(0,2);
  const source = read('chapters/' + file + '.md');
  if (!source.startsWith('# ')) throw new Error('Missing chapter title in ' + file);
  nav.push('<a href="#' + id + '"><b>' + num + '</b>' + label + '</a>');
  chapterOptions.push('<option value="'+id+'">'+num+' · '+label+'</option>');
  return source.trim().replace(/^# (.+)/, '# $1 {#' + id + '}');
}).join('\n\n');

function render() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'perpetual-notes-'));
  const local = path.join(root, 'work/quarto-local/bin/quarto.exe');
  const cli = process.env.QUARTO_BIN ||
    (process.platform === 'win32' && fs.existsSync(local) ? local : 'quarto');
  try {
    fs.writeFileSync(path.join(tmp,'body.html'), '<html><head></head><body>$body$</body></html>');
    fs.writeFileSync(path.join(tmp,'notes.qmd'), [
      '---', 'format:', '  html:', '    minimal: true', '    template: body.html',
      '    section-divs: true', '    wrap: none', '    html-math-method: mathjax',
      'execute:', '  enabled: false', '---', '', markdown, ''
    ].join('\n'));
    execFileSync(cli, ['render','notes.qmd','--quiet'], {cwd:tmp,stdio:'inherit'});
    const page = fs.readFileSync(path.join(tmp,'notes.html'),'utf8');
    return page.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1];
  } finally {
    if (path.dirname(tmp) === path.resolve(os.tmpdir()) && path.basename(tmp).startsWith('perpetual-notes-'))
      fs.rmSync(tmp,{recursive:true,force:true});
  }
}

let equations = 0;
const labs = [];
let proofCount = 0;
const article = render()
  .replace(/<span class="math (inline|display)">([\s\S]*?)<\/span>/g, (_,type,raw) => {
    const tex = raw.trim().slice(2,-2).replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
    equations++;
    return katex.renderToString(tex,{displayMode:type==='display',throwOnError:true,strict:'error'});
  })
  .replace(/<!-- lab:(\w+) -->/g, (_,name) => {
    labs.push(name);
    return '<div class="lab" id="lab-' + name + '"></div>';
  })
  .replace(/<!-- proof:(\d+) -->([\s\S]*?)<!-- \/proof -->/g, (_,index,contents) => {
    if (+index !== ++proofCount || !contents.includes('<strong>Proof.</strong>'))
      throw new Error('Check proof '+index);
    return '<details class="proof" id="proof-'+index+'"><summary><span>Proof '+index+
      '</span>'+proofs[index-1]+'</summary>'+contents+'</details>';
  })
  .replace(/<p><strong>Proposition (\d+)\.<\/strong>/g,
    '<p class="statement" id="result-$1"><strong>Proposition $1</strong>')
  .replace(/<(\/?)h([12])>/g, (_,slash,level) => '<'+slash+'h'+(+level+1)+'>');
if (proofCount !== proofs.length || proofs.some((_,i)=>!article.includes('id="result-'+(i+1)+'"')) ||
    /class="math (inline|display)"|<!-- (\/?proof|lab)/.test(article) ||
    labs.join() !== 'funding,ledger,carry,reset,timing,settlement,grid' ||
    (article.match(/class="level1"/g) || []).length !== chapters.length)
  throw new Error('Incomplete output. Inspect chapter structure, equations and lab markers.');

const dist = 'node_modules/katex/dist/';
const fonts = read(dist+'katex.min.css').replace(/src:url\(fonts\/([^)]+\.woff2)\)[^}]+/g, (_,file) => {
  const data = fs.readFileSync(path.join(root,dist,'fonts',file)).toString('base64');
  return 'src:url(data:font/woff2;base64,'+data+') format("woff2")';
});
if (fonts.includes('url(fonts/')) throw new Error('Missing embedded math fonts.');
const parts = {
  css: fonts+'\n'+read('web/notes.css'), nav:nav.join('\n'), chapterOptions:chapterOptions.join('\n'), article,
  js: read('web/model.js')+'\n'+read('web/notes.js'),
  mit: read('LICENSE-CODE'), katex: read('node_modules/katex/LICENSE')
};
const html = read('web/layout.html').replace(/@@(\w+)@@/g, (_,key) => parts[key]);
for (const [,id] of html.matchAll(/href="#([^"]+)"/g)) {
  if (!html.includes('id="' + id + '"')) throw new Error('Missing link target '+id);
}
if (/(?:_research|README_EN|\.docx|<script[^>]*\ssrc=|@@\w+@@)/i.test(html))
  throw new Error('Unexpected external script, private path or unfilled template field.');
const out = path.join(root,'_site');
fs.mkdirSync(out,{recursive:true});
if (fs.readdirSync(out).some(f => f !== 'index.html')) throw new Error('Unexpected file in _site. Check before publishing.');
fs.writeFileSync(path.join(out,'index.html'),html);
console.log('Built _site/index.html • '+chapters.length+' chapters • '+equations+' math expressions • '+(labs.length+1)+' experiments');
