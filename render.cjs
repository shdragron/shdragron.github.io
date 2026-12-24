// Run node render.cjs after editing DATA or the page templates.
const fs = require('node:fs');
const vm = require('node:vm');
let html = fs.readFileSync('index.html','utf8');
const slots = {};
const document = {
  documentElement: {},
  querySelector: key => slots[key] ??= {addEventListener() {}},
  addEventListener() {}
};
const start = html.indexOf('const DATA =');
const end = html.indexOf('</script>',start);
const renderer = html.indexOf('<script>',end)+8;
if (start < 0 || end < 0 || renderer < 8) throw Error('Missing templates');
vm.runInNewContext(html.slice(start,end)+'\n'+html.slice(renderer,html.indexOf('</script>',renderer)),
  {document,matchMedia:()=>({matches:true})},{timeout:2000});
for (const id of ['portrait','bio','pub-note','pubs','news-list','xp','awards-list']) {
  const marker = '<!-- /'+id+' -->';
  const at = html.indexOf('id="'+id+'">');
  const to = html.indexOf(marker,at);
  if (at < 0 || to < 0) throw Error('Missing slot '+id);
  html = html.slice(0,html.indexOf('>',at)+1)+slots['#'+id].innerHTML+html.slice(to);
}
fs.writeFileSync('index.html',html);
