import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const dir=path.dirname(fileURLToPath(import.meta.url));
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({deviceScaleFactor:1});
const sets=[['google-play',1080,1920],['app-store-iphone-medio',1206,2622],['app-store-iphone-grande',1320,2868]];
const files=[];
for(const [folder,w,h] of sets){
 await mkdir(path.join(dir,folder),{recursive:true});
 for(let slide=0;slide<7;slide++){
  const baseH=h*1080/w;
  await page.setViewportSize({width:w,height:h});
  await page.goto(pathToFileURL(path.join(dir,'artes.html')).href+`?slide=${slide}&height=${baseH}`);
  await page.evaluate(async ({w})=>{document.body.style.zoom=String(w/1080);await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode()));},{w});
  const info=await page.evaluate(()=>window.artInfo);
  const name=`${info.slug}-${w}x${h}.png`;
  await page.screenshot({path:path.join(dir,folder,name)});
  files.push({file:`${folder}/${name}`,width:w,height:h,slide:slide+1});
 }
}
await page.setViewportSize({width:1024,height:500});
await page.goto(pathToFileURL(path.join(dir,'artes.html')).href+'?feature=1');
await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode()));});
await page.screenshot({path:path.join(dir,'google-play','feature-1024x500.png')});
files.push({file:'google-play/feature-1024x500.png',width:1024,height:500});
await writeFile(path.join(dir,'manifesto.json'),JSON.stringify({status:'REVISAO_PENDENTE_TELAS_REAIS',locale:'pt-BR',files},null,2));
await browser.close();
console.log(`${files.length} artes exportadas.`);
