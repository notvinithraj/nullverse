import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
const html=readFileSync('index.html');
const server=createServer((req,res)=>{if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return;}res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
mkdirSync('qa',{recursive:true});
try{
 for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:name==='mobile',hasTouch:name==='mobile'});
 const errors=[],warnings=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='warning')warnings.push(m.text())});
 await page.route('https://raw.githubusercontent.com/**',route=>route.abort());
 await page.addInitScript(()=>{Date.now=()=>Date.parse('2026-12-11T06:13:00Z');window.__orbitalFrames=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...args){if(this.canvas.id==='planet')window.__orbitalFrames++;return old.apply(this,args);};});
 const response=await page.goto(url);assert.equal(response.status(),200);
 await page.waitForFunction(()=>document.getElementById('day').textContent==='400',{},{timeout:20000});
 assert.equal(await page.locator('#population').textContent(),'46');
 assert.equal(await page.locator('#worlds').textContent(),'3');
 assert.equal(await page.locator('#descendants details').count(),26);
 await page.locator('#world-select').selectOption('001.1.1');
 assert.match(await page.locator('#worlddetail').textContent(),/World 001.1.1/);
 await page.locator('#network-search').fill('no-such-record-999');assert.match(await page.locator('#networkposts').textContent(),/No matching/);
 await page.locator('#network-search').fill('');
 await page.locator('#mode').click();await page.locator('#fast').click();assert.equal(await page.locator('#day').textContent(),'30');await page.locator('#mode').click();
 assert.equal(await page.locator('#day').textContent(),'400');
 await page.locator('#cinema').click();await page.locator('#night').click();
 const dimensions=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,frames:window.__orbitalFrames}));
 assert.ok(dimensions.width<=dimensions.viewport+2,'Horizontal overflow '+JSON.stringify(dimensions));
 assert.equal(errors.length,0,errors.join('\n'));
 assert.ok(dimensions.frames>0,'WebGL satellite path did not draw: '+warnings.join(' | '));
 await page.screenshot({path:'qa/'+name+'.png',fullPage:false});
 console.log(name,JSON.stringify(dimensions),'passed');await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
