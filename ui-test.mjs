
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const ids=[...html.split('<script>')[0].matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
const ctx=new Proxy({measureText:s=>({width:s.length*6}),createRadialGradient:()=>({addColorStop(){}})},{get:(t,k)=>k in t?t[k]:(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
const map=new Map(),frames=[],store=new Map();
function node(id){return {id,textContent:'',innerHTML:'',value:id==='filter'?'all':'',classList:{add(){},remove(){},toggle(){}},attrs:{'aria-pressed':id==='orbit'?'true':'false'},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},addEventListener(){},getBoundingClientRect(){return {width:390,height:390,left:0,top:0}},getContext(k){return k==='2d'?ctx:null}}}
for(const id of ids)map.set(id,node(id));
const document={hidden:false,getElementById:id=>{if(!map.has(id))throw Error('Missing DOM element '+id);return map.get(id)},createElement:()=>node(''),addEventListener(){}};
class FixedDate extends Date{static now(){return Date.parse('2026-12-11T06:13:00Z')}}
const sandbox={document,console,Date:FixedDate,Math,Map,Set,JSON,devicePixelRatio:1,ResizeObserver:class{observe(){}},requestAnimationFrame:f=>{frames.push(f)},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},fetch:async()=>({ok:false}),setInterval:()=>1,clearInterval(){},setTimeout(){},confirm:()=>true};
vm.createContext(sandbox);vm.runInContext(js,sandbox);for(let i=0;i<4;i++)vm.runInContext('advanceShared()',sandbox);
assert.equal(vm.runInContext('world.day',sandbox),400);
assert.equal(map.get('population').textContent,'46');
assert.equal(map.get('worlds').textContent,3);
assert.equal(map.get('descendants').innerHTML.includes('generation'),true);
assert.equal(map.get('networkposts').innerHTML.includes('DAY'),true);
map.get('world-select').onchange({target:{value:'001.1.1'}});
assert.equal(map.get('worlddetail').innerHTML.includes('World 001.1.1'),true);
map.get('network-search').oninput({target:{value:'zz-no-result'}});
assert.equal(map.get('networkposts').innerHTML.includes('No matching'),true);
frames.shift()(16);
map.get('mode').onclick();
assert.equal(vm.runInContext('shared',sandbox),false);
map.get('fast').onclick();
assert.equal(vm.runInContext('world.day',sandbox),30);
map.get('mode').onclick();
assert.equal(vm.runInContext('world.day',sandbox),400);
console.log('Interface smoke: 9 assertions passed; DOM and Canvas fallback mocked');
