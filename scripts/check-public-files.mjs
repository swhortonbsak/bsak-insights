import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {parseWorkbook} from '../dist/data.mjs';
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(`${dir}/${e.name}`):[`${dir}/${e.name}`]);}
const publicFiles=files('dist');
assert.ok(publicFiles.every(f=>!f.match(/\.(?:xls|xlsx|csv|json)$/i)),'No workbook or dataset files in deployment');
assert.ok(!existsSync('dist/school-data.js'),'No included school collection');
const text=publicFiles.filter(f=>/\.(?:js|mjs|html|css|txt)$/.test(f)).map(f=>readFileSync(f,'utf8')).join('\n');
assert.ok(!text.includes('BSAK_COLLECTION'),'No preloaded collection variable');
const source='../Copy of 1.2 2026.xlsx';
if(existsSync(source)){
 const require=createRequire(import.meta.url),XLSX=require('../dist/assets/xlsx.full.min.js'),data=parseWorkbook(XLSX.read(readFileSync(source),{type:'buffer'}),XLSX);
 const identities=data.students.flatMap(s=>[s.id,s.name]).filter(v=>v.length>5);
 assert.ok(identities.every(v=>!text.includes(v)),'Deployment must not contain source pupil identities');
}
console.log('PASS: public build has no workbook, school dataset, preload variable or source pupil identities.');
