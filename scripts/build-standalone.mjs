import {readFileSync,writeFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const logo='data:image/png;base64,'+readFileSync(new URL('dist/assets/bsak-logo.png',root)).toString('base64');
const script=s=>s.replace(/<\/script/gi,'<\\/script');
const data=read('dist/data.mjs').replace(/\bexport /g,''),app=read('dist/app.mjs').replace(/^import[^\n]+\n/,'');
let html=read('dist/index.html').replace('href="style.css"','href="style.css"');
html=html.replace('<link rel="stylesheet" href="style.css">',()=>`<style>${read('dist/style.css')}</style>`).replaceAll('assets/bsak-logo.png',logo).replace('<script src="assets/xlsx.full.min.js"></script>',()=>`<script>${script(read('dist/assets/xlsx.full.min.js'))}</script>`).replace('<script type="module" src="app.mjs"></script>',()=>`<script>${script(data+'\n'+app)}</script>`);
const output=new URL('../BSAK Insights.html',root);writeFileSync(output,html);console.log(fileURLToPath(output));
