'use strict';
const $=id=>document.getElementById(id), repo='https://github.com/fidamuhammadkhan/pashto-ai';
const langs=['en','ps','fa'], params=new URLSearchParams(location.search);
let lang=langs.includes(params.get('lang'))?params.get('lang'):'en';
const t=k=>labels[k]?.[langs.indexOf(lang)]||k;
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(k,v){try{localStorage.setItem('pashto-ai:'+k,JSON.stringify(v))}catch{}}
function read(k,v){try{return JSON.parse(localStorage.getItem('pashto-ai:'+k))??v}catch{return v}}
const fields=['language','type','task','license'], icons={
 dataset:'M3 6Q12 0 21 6Q12 12 3 6V18Q12 24 21 18V6M3 12Q12 18 21 12',
 model:'M12 2 3 7v10l9 5 9-5V7L12 2M3 7l9 5 9-5M12 12v10',
 paper:'M5 2h10l4 4v16H5ZM9 10h6m-6 4h6m-6 4h4',
 code:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
 benchmark:'M3 3v18h18M7 17v-6m5 6V4m5 13V8',save:'M5 3h14v18l-7-5-7 5Z'};
const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[k]||icons.paper)+'"/></svg>';
let extra=[],rows=[],mode='home',limit=7,loading=false,failed=false,chosen=[],book=read('saved',[]),filter={};
if(!Array.isArray(book))book=[];
const normalize=s=>s.normalize('NFC').toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/ك/g,'ک').replace(/ي/g,'ی');
function translate(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';$('lang').value=lang;
 document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=t(e.dataset.i));
 document.title='Pashto AI • '+t('hero').replace('<br>',' ');
 $('query').placeholder=t('hint');$('query').ariaLabel=t('search');$('theme').ariaLabel=t('theme');$('close').ariaLabel=$('clear').ariaLabel=t('close');$('order').ariaLabel=t('order');
 $('download').title=$('json').title=t('export');$('bar').title=t('pick');$('theme').textContent=document.documentElement.classList.contains('night')?'☼':'☾';
 const groups=['dataset','model','paper','benchmark','code'].map(k=>[k,curated.filter(x=>x.type===k).length]);
 $('chart').innerHTML=groups.map(([k,n])=>'<div><span>'+t(k)+'</span><i style="width:'+100*n/Math.max(...groups.map(g=>g[1]))+'%"></i>'+n+'</div>').join('');
 exercise();options();render();
}
function pool(){return mode==='home'?curated:mode==='extra'?extra:[...curated,...extra].filter(x=>book.includes(x.url))}
function options(){
 const all=pool();
 $('filters').innerHTML=fields.map(k=>{
 const values=k==='language'?['ps','fa']:[...new Set(all.map(d=>d[k]))].filter(Boolean).sort();
 if(!values.includes(filter[k]))filter[k]='';
 return '<label>'+t(k)+'<select id="'+k+'"><option value="">'+t('any')+'</option>'+values.map(v=>'<option value="'+esc(v)+'" '+(filter[k]===v?'selected':'')+'>'+esc(t(v))+'</option>').join('')+'</select></label>';
 }).join('');
 for(const k of fields)$(k).onchange=()=>{filter[k]=$(k).value;limit=7;render()};
}
function external(r,txt){return '<a target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+esc(txt)+' ↗</a>'}
function card(r,i){
 const picked=chosen.some(d=>d.url===r.url), saved=book.includes(r.url);
 return '<article class="row"><span class="badge '+(Object.hasOwn(icons,r.type)?r.type:'')+'">'+icon(r.type)+'</span><div class="body"><div class="kind"><b>'+esc(t(r.type))+'</b> · <bdi>'+esc(r.creator)+'</bdi></div><h3 dir="auto">'+external(r,r.title)+'</h3>'+
 (r.notes?'<p>'+esc(r.notes[langs.indexOf(lang)])+'</p>':'')+'<div class="tags">'+[t(r.language),t(r.task),r.license||t('terms')].filter(Boolean).map(s=>'<span>'+esc(s)+'</span>').join('')+'</div></div><div class="icons">'+
 '<button aria-pressed="'+saved+'" aria-label="'+t(saved?'remove':'save')+' '+esc(r.title)+'" data-mark="'+i+'">'+icon('save')+'</button><label><input type="checkbox" data-pick="'+i+'" '+(picked?'checked':chosen.length===3?'disabled':'')+'> '+t('compare')+'</label></div></article>'
}
function render(){
 const terms=normalize($('query').value.trim()).split(/\s+/);
 rows=pool().filter(r=>fields.every(k=>!filter[k]||filter[k]===r[k]||k==='language'&&r.language==='both')&&terms.every(term=>normalize([r.title,r.creator,r.license,r.url,...[r.language,r.task,r.type].flatMap(k=>[k,...(labels[k]||[])]),...(r.notes||[]),...(r.language==='both'?[...labels.ps,...labels.fa]:[])].join(' ')).includes(term)));
 if($('order').value==='az')rows.sort((a,b)=>a.title.localeCompare(b.title));
 for(const m of ['home','extra','saved'])$(m).setAttribute('aria-pressed',mode===m);
 $('saved').textContent=t('saved')+' ('+book.length+')';
 $('count').textContent=rows.length+' '+t('matches');$('info').hidden=mode!=='extra';
 $('results').innerHTML=rows.slice(0,limit).map(card).join('')||'<p>'+t(mode==='extra'&&loading?'loading':mode==='extra'&&failed?'unavailable':'nothing')+'</p>';
 $('more').hidden=rows.length<=limit;$('json').disabled=$('download').disabled=!rows.length;
 $('bar').hidden=!chosen.length;$('picked').textContent=chosen.length+' / 3';$('vs').disabled=chosen.length<2;
}
function reset(){filter={};limit=7;$('query').value='';$('order').value='featured';options();render()}
async function loadExtra(){
 if(extra.length||loading)return;
 loading=true;failed=false;render();
 try{
  const res=await fetch('https://heelalabs.github.io/api/v1/resources.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(14000)});
  if(!res.ok)throw Error();
  const data=await res.json(),seen=new Set(curated.map(r=>r.url)),out=[];
  for(const r of data.resources){
   if(r.language!=='pashto'||!r.title||seen.has(r.url))continue;
   let url;try{url=new URL(r.url)}catch{continue}
   if(!['https:','http:'].includes(url.protocol)||url.username||url.password)continue;
   seen.add(r.url);
   out.push({title:String(r.title),language:'ps',type:String(r.type),task:String(r.tasks?.[0]||'').replace(/^asr$/,'speech'),license:String(r.license||''),url:url.href,creator:url.hostname});
  }
  if(!out.length)throw Error();extra=out;
 }catch{failed=true}finally{loading=false;options();render()}
}
for(const m of ['home','extra','saved'])$(m).onclick=()=>{mode=m;reset();if(m==='extra'||m==='saved'&&book.some(u=>!curated.some(r=>r.url===u)))loadExtra()};
$('results').onclick=e=>{
 const b=e.target.closest('[data-mark]');
 if(!b)return;const u=rows[b.dataset.mark].url;
 book=book.includes(u)?book.filter(x=>x!==u):[...book,u];save('saved',book);render();
};
$('results').onchange=e=>{
 const r=rows[e.target.dataset.pick];if(!r)return;
 chosen=chosen.filter(x=>x.url!==r.url);if(e.target.checked&&chosen.length<3)chosen.push(r);render();
};
$('vs').onclick=()=>{
 $('matrix').innerHTML='<table><thead><tr><th>'+t('compare')+'</th>'+chosen.map(x=>'<th>'+external(x,x.title)+'</th>').join('')+'</tr></thead><tbody>'+['creator',...fields].map(k=>'<tr><th>'+t(k==='creator'?'publisher':k)+'</th>'+chosen.map(r=>'<td>'+esc(t(r[k])||t('terms'))+'</td>').join('')+'</tr>').join('')+'</tbody></table><p>'+t('notice')+'</p>';$('table').showModal();
};
$('close').onclick=()=>$('table').close();$('clear').onclick=()=>{chosen=[];render()};
$('reset').onclick=reset;$('more').onclick=()=>{limit+=12;render()};$('order').onchange=render;$('query').oninput=()=>{limit=7;render()};
$('find').onsubmit=e=>{e.preventDefault();render();$('catalog').scrollIntoView()};
document.querySelectorAll('[data-task]').forEach(el=>el.onclick=()=>{mode='home';reset();filter.task=el.dataset.task;options();render();$('catalog').scrollIntoView()});
$('suggest').onclick=()=>window.open(repo+'/issues/new?title='+encodeURIComponent(t('contribute'))+'&body='+encodeURIComponent(t('how')+'\n\nURL\n\n'+t('language')+'\n\n'+t('task')+'\n\n'+t('license')+'\n'),'_blank','noopener');
$('lang').onchange=()=>{lang=$('lang').value;params.set('lang',lang);try{history.replaceState(null,'','?'+params+location.hash)}catch{}translate()};
$('theme').onclick=()=>{save('dark',document.documentElement.classList.toggle('night'));translate()};
function exportRows(json){
 const cols=['title','creator','url',...fields],quote=s=>'"'+String(s||'').replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';
 const output=json?JSON.stringify(rows,null,2):'\uFEFF'+[cols.join(','),...rows.map(r=>cols.map(k=>quote(r[k])).join(','))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([output],{type:json?'application/json':'text/csv;charset=utf-8'}));a.download='pashto-ai.'+(json?'json':'csv');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('download').onclick=()=>exportRows(false);$('json').onclick=()=>exportRows(true);
function exercise(){
 const values=['one','two'].map((id,i)=>{let v=$(id).value;if($('norm').checked)v=v.replace(/ك/g,'ک').replace(/ي/g,'ی');$(i?'b':'a').textContent=[...v].map(c=>'U+'+c.codePointAt(0).toString(16).padStart(4,'0').toUpperCase()).join(' ');return v});
 $('answer').textContent=t(values[0]===values[1]?'same':'diff')
}
for(const id of ['one','two','norm'])$(id).oninput=exercise;
document.documentElement.classList.toggle('night',read('dark',false));translate();