import { chromium } from '@playwright/test';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir=path.dirname(fileURLToPath(import.meta.url));
const sourceDir=path.resolve(dir,'../lojas/capturas-android');
const sha256=buffer=>createHash('sha256').update(buffer).digest('hex');
function pngInfo(buffer){
 if(buffer.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('PNG inválido');
 return {width:buffer.readUInt32BE(16),height:buffer.readUInt32BE(20),bitDepth:buffer[24],colorType:buffer[25]};
}
const sets=[['google-play',1080,1920],['app-store-iphone-grande',1320,2868],['app-store-iphone-medio',1206,2622]];
const browser=await chromium.launch({headless:true});
const files=[],checks=[],slides=[];
try{
 const page=await browser.newPage({deviceScaleFactor:1});
 for(const [folder,w,h] of sets){
  await mkdir(path.join(dir,folder),{recursive:true});
  for(let slide=0;slide<7;slide++){
   await page.setViewportSize({width:w,height:h});
   await page.goto(pathToFileURL(path.join(dir,'artes.html')).href+`?slide=${slide}&height=${h*1080/w}`);
   await page.evaluate(async zoom=>{document.body.style.zoom=String(zoom);await window.artReady;},w/1080);
   const info=await page.evaluate(()=>window.artInfo);
   if(folder===sets[0][0])slides.push(info);
   const geometry=await page.evaluate(()=>{
    const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
    const im=document.querySelector('.screen'),screen=rect('.screen'),phone=rect('.phone'),head=rect('.head'),note=rect('.note'),foot=rect('.foot'),art=rect('.art');
    return {screen,phone,head,note,foot,art,naturalWidth:im.naturalWidth,naturalHeight:im.naturalHeight,
     proportional:Math.abs(screen.width/screen.height-im.naturalWidth/im.naturalHeight)<0.0001,
     wholeScreen:screen.x>=0&&screen.right<=art.width&&screen.y>=0&&screen.bottom<=art.height,
     noOverlap:head.bottom+20<phone.y&&phone.bottom+20<note.y&&note.bottom+20<foot.y,
     fontsLoaded:document.fonts.check('900 83px Nunito')&&document.fonts.check('400 31px Inter')&&document.fonts.check('600 25px Inter')};
   });
   if(!geometry.proportional||!geometry.wholeScreen||!geometry.noOverlap||!geometry.fontsLoaded)throw Error(`Falha no layout ${folder}/${info.slug}: ${JSON.stringify(geometry)}`);
   const original=await readFile(path.join(sourceDir,info.screen)),copy=await readFile(path.join(dir,'assets',info.screen));
   if(sha256(original)!==sha256(copy))throw Error(`Captura alterada: ${info.screen}`);
   const file=`${folder}/${info.slug}-${w}x${h}.png`;
   await page.screenshot({path:path.join(dir,file),type:'png',omitBackground:false,animations:'disabled'});
   const data=await readFile(path.join(dir,file)),actual=pngInfo(data);
   if(actual.width!==w||actual.height!==h||actual.colorType!==2||actual.bitDepth!==8)throw Error(`PNG fora da especificação: ${file}: ${JSON.stringify(actual)}`);
   files.push({file,width:w,height:h,slide:slide+1,capture:info.screen});
   checks.push({file,...actual,mode:'RGB',alpha:false,sha256:sha256(data),sourceSha256:sha256(original),sourceUnchanged:true,geometry});
  }
 }
 const previews=[];
 for(const [folder,name] of [['google-play','previa-google-play.jpg'],['app-store-iphone-grande','previa-app-store.jpg']]){
  const selected=files.filter(f=>f.file.startsWith(folder+'/'));
  await page.setViewportSize({width:1880,height:680});
  await page.setContent(`<html lang="pt-BR"><meta charset="utf-8"><style>@font-face{font-family:Inter;src:url('${pathToFileURL(path.join(dir,'fontes/inter-600.woff2')).href}');font-weight:600}*{box-sizing:border-box}body{margin:0;padding:24px;background:#e7e7e7;font:600 15px Inter,sans-serif;color:#142433}header{height:52px;font-size:22px}.grid{display:flex;gap:16px}.item{flex:0 0 244px;min-width:0;text-align:center}.item img{width:auto;max-width:244px;height:530px;display:block;margin:0 auto 14px}span{font-size:14px}</style><header>Garfeed · v2 · ${folder==='google-play'?'1080 × 1920':'1320 × 2868'} · sequência completa</header><div class="grid">${selected.map((f,i)=>`<div class="item"><img src="${pathToFileURL(path.join(dir,f.file)).href}"><span>${String(i+1).padStart(2,'0')} · ${slides[i].title.replaceAll(/<[^>]+>/g,' ').trim()}</span></div>`).join('')}</div></html>`);
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(im=>im.decode()));});
  await page.screenshot({path:path.join(dir,name),type:'jpeg',quality:92});
  previews.push({file:name,width:1880,height:680,format:'JPEG',sha256:sha256(await readFile(path.join(dir,name)))});
 }
 const bannerFile='google-play/play-store-feature-1024x500.png';
 await page.setViewportSize({width:1024,height:500});
 await page.goto(pathToFileURL(path.join(dir,'banner.html')).href);
 await page.evaluate(async()=>{await window.artReady;});
 const bannerLayout=await page.evaluate(()=>{
  const im=document.querySelector('.screen'),r=im.getBoundingClientRect(),phone=document.querySelector('.phone').getBoundingClientRect();
  return {wholeScreen:r.x>=0&&r.y>=0&&r.right<=1024&&r.bottom<=500,proportional:Math.abs(r.width/r.height-im.naturalWidth/im.naturalHeight)<0.0001,phoneWithinCanvas:phone.right<=1024&&phone.bottom<=500};
 });
 if(Object.values(bannerLayout).some(value=>!value))throw Error('Banner fora do enquadramento');
 await page.screenshot({path:path.join(dir,bannerFile),type:'png',omitBackground:false});
 const bannerData=await readFile(path.join(dir,bannerFile)),bannerPng=pngInfo(bannerData);
 if(bannerPng.width!==1024||bannerPng.height!==500||bannerPng.colorType!==2||bannerPng.bitDepth!==8)throw Error('Banner fora da especificação');
 const banner={file:bannerFile,...bannerPng,mode:'RGB',alpha:false,sha256:sha256(bannerData),capture:'painel-03-ao-vivo.png',layout:bannerLayout,requirementsSource:'https://support.google.com/googleplay/android-developer/answer/9866151'};
 const sources=[];
 for(const file of (await readdir(sourceDir)).filter(f=>f.endsWith('.png')).sort()){
  const data=await readFile(path.join(sourceDir,file));
  sources.push({file,...pngInfo(data),sha256:sha256(data),selected:slides.some(s=>s.screen===file)});
 }
 await writeFile(path.join(dir,'manifesto.json'),JSON.stringify({version:2,status:'GERADO_COM_CAPTURAS_REAIS_SEM_VALORES_MONETARIOS',locale:'pt-BR',direction:'Direção de arte da v1: logo original, Nunito/Inter locais, creme, laranja e azul-escuro.',constraints:{wholeScreens:true,neutralPhoneFrames:true,noMonetaryValues:true,noSubscriptionScreens:true,noRegistration:true},slides:slides.map(s=>({...s,title:s.title.replaceAll(/<[^>]+>/g,' ').trim(),source:`../lojas/capturas-android/${s.screen}`})),files,banner,previews,remaining:['Revisão editorial final antes do envio às lojas.','Para retomar mapa de mesas, foto/vídeo e feed: fornecer novas capturas reais sem valores monetários.']},null,2)+'\n');
 await writeFile(path.join(dir,'verificacao.json'),JSON.stringify({status:'OK',expectedPngCount:21,actualPngCount:checks.length,allDimensionsMatch:true,allRgbWithoutAlpha:true,allSourcesUnchanged:true,allLayoutsWithoutOverlap:true,visualReview:'Prévia dos dois formatos e inspeção visual durante a criação; os resultados abaixo são verificações automáticas.',sources,files:checks,banner,previews},null,2)+'\n');
 console.log(`${checks.length} PNGs RGB conferidos; 2 prévias JPEG; manifesto.json e verificacao.json atualizados.`);
}finally{await browser.close();}
