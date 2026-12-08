export const ALEVEL = {'A*':6,A:5,B:4,C:3,D:2,E:1,U:0};
export const avg = a => { const v=a.filter(x=>typeof x==='number'&&Number.isFinite(x)); return v.length?v.reduce((x,y)=>x+y,0)/v.length:null; };
export const band = n => n==null?'Missing':n<90?'<90':n<110?'90–109':n<120?'110–119':'120+';
export const effortBand = n => n==null?'Missing':n<2.5?'Focussed Support':n<3?'Building Consistency':n<3.5?'BSAK Role Model':'BSAK Exemplar';
export function gradeValue(raw,year,subject){
 const s=String(raw??'').trim().toUpperCase(); if(!s||['NA','N/A','-'].includes(s))return null;
 if(subject.startsWith('BTEC')||subject==='Hospitality')return null;
 if(year>=12)return Object.hasOwn(ALEVEL,s)?ALEVEL[s]:null;
 const n=Number(s);return Number.isFinite(n)&&n>=1&&n<=9?n:null;
}
export function parseWorkbook(workbook,XLSX){
 const sheet=workbook.Sheets['Secondary - Grades by Subject'];if(!sheet)throw Error('Missing “Secondary - Grades by Subject” sheet. Please use the BSAK data collection workbook.');
 const rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:null,raw:true});
 if(String(rows[0]?.[0]).trim()!=='ID'||!rows[2]?.includes('AfL'))throw Error('The workbook headers are not recognised. Expected ID in A1 and subject metrics in row 3.');
 const columns=[];let current='';for(let c=10;c<rows[2].length;c++){if(rows[1]?.[c])current=String(rows[1][c]).trim();if(current&&rows[2][c])columns.push({c,subject:current,metric:String(rows[2][c]).trim()});}
 const warnings=[],students=[],ids=new Set();let missingIds=0,duplicates=0;
 for(const r of rows.slice(3)){
  if(!r[0]){if(r.slice(1,10).some(Boolean))missingIds++;continue;}
  const id=String(r[0]);if(ids.has(id)){duplicates++;continue;}ids.add(id);
  const year=Number(String(r[3]).replace(/\D/g,''));if(year<7||year>13){warnings.push('A row with an unrecognised year group was excluded.');continue;}
  const num=v=>v===null||v===undefined||String(v).trim()===''?null:Number.isFinite(Number(v))?Number(v):null;
  const sas=num(r[9]);const st={id,name:[r[1],r[2]].filter(Boolean).join(' '),year,academicYear:String(r[4]??''),gender:String(r[5]??'Unknown').trim(),nationality:String(r[6]??'Unknown'),sen:!!String(r[7]??'').trim(),eal:!!String(r[8]??'').trim(),sas:sas>0?sas:null,subjects:{}};
  for(const {c,subject,metric} of columns){const raw=r[c];if(raw!==null&&String(raw).trim()!==''){st.subjects[subject]??={};st.subjects[subject][metric]=String(raw).trim();}}
  students.push(st);
 }
 if(!students.length)throw Error('No pupil records were found in the workbook.');
 if(missingIds)warnings.push(`${missingIds} row(s) without an ID excluded.`);if(duplicates)warnings.push(`${duplicates} duplicate pupil ID(s) excluded.`);
 const benchmarks={gcse:{},alevel:{}};const bs=workbook.Sheets['2023-2025 Benchmarks'];
 if(bs){const br=XLSX.utils.sheet_to_json(bs,{header:1,defval:null,raw:true});for(const r of br.slice(2)){for(const [key,start,count] of [['gcse',0,9],['alevel',12,7]]){if(!r[start])continue;const values={};for(let c=start+1;c<=start+count;c++){if(r[c]!==null&&String(r[c]).trim()!==''&&Number.isFinite(Number(r[c])))values[String(br[1][c])]=Number(r[c]);}if(Object.keys(values).length)benchmarks[key][String(r[start]).trim()]=values;}}}
 const invalidAfl=students.reduce((n,s)=>n+Object.values(s.subjects).filter(v=>v.AfL&&(!Number.isFinite(Number(v.AfL))||Number(v.AfL)<1||Number(v.AfL)>4)).length,0);if(invalidAfl)warnings.push(`${invalidAfl} invalid or N/A AfL rating(s) excluded from effort averages.`);
 const point=String(rows[0]?.[10]??'Current collection');
 return {students,subjects:[...new Set(columns.map(c=>c.subject))].sort(),benchmarks,warnings:[...new Set(warnings)],point,academicYears:[...new Set(students.map(s=>s.academicYear))],source:'Workbook'};
}
export function entriesFor(st,subject='All',metric='auto'){
 return Object.entries(st.subjects).filter(([name])=>subject==='All'||name===subject).map(([subject,v])=>{
  const key=metric==='auto'?(st.year<=9?'Attainment':'CEG'):metric;const raw=v[key]??null;const afl=Number(v.AfL);return {student:st,subject,raw,value:gradeValue(raw,st.year,subject),afl:v.AfL&&Number.isFinite(afl)&&afl>=1&&afl<=4?afl:null,metric:key,btec:subject.startsWith('BTEC')||subject==='Hospitality'};
 }).filter(e=>e.raw!==null||e.afl!==null);
}
export function summary(entries){const valid=entries.filter(e=>e.value!==null),afls=entries.filter(e=>e.afl!==null);return {n:valid.length,entries:entries.length,mean:avg(valid.map(e=>e.value)),afl:avg(afls.map(e=>e.afl)),aflN:afls.length,top:valid.length?100*valid.filter(e=>e.value>=(e.student.year>=12?5:7)).length/valid.length:null,pass:valid.length?100*valid.filter(e=>e.value>=(e.student.year>=12?1:4)).length/valid.length:null};}
export function demoData(){let seed=9237;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const students=[],subjects=['Art','Biology','Chemistry','Computer Science','English','English Literature','French','Geography','History','Mathematics','Music','Physics','Science','Spanish','BTEC Business'];for(let year=7;year<=13;year++){for(let i=0;i<60;i++){const sas=Math.round(78+rand()*60),st={id:`demo-${year}-${i}`,name:`Example pupil ${year}-${String(i+1).padStart(2,'0')}`,year,academicYear:'2026-27',gender:i%2?'F':'M',nationality:['British','Emirati','Indian'][i%3],sen:rand()<.18,eal:rand()<.06,sas,subjects:{}};for(const subject of subjects){if(year<10&&['Biology','Chemistry','Physics','English Literature','BTEC Business'].includes(subject))continue;if(year>=10&&subject==='Science')continue;if(year>=12&&rand()<.68)continue;const g=Math.min(9,Math.max(1,Math.round(3+(sas-78)/12+rand()*3)));st.subjects[subject]={[year<=9?'Attainment':'CEG']:year>=12?(subject.startsWith('BTEC')?['D*','D','M','P'][Math.floor(rand()*4)]:['U','E','D','C','B','A','A*'][Math.min(6,Math.max(0,g-3))]):String(g),AfL:String(rand()<.14?2:rand()<.23?4:3)};}students.push(st);}}
 const benchmarks={gcse:{},alevel:{}};for(const s of subjects){benchmarks.gcse[s]={'9':.13,'8':.18,'7':.2,'6':.18,'5':.14,'4':.09,'3':.05,'2':.02,'1':.01};benchmarks.alevel[s]={'A*':.14,A:.25,B:.29,C:.2,D:.08,E:.03,U:.01};}return {students,subjects,benchmarks,point:'AP2',academicYears:['2026-27'],warnings:[],source:'Demonstration'};
}
