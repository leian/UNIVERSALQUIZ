// Impression du HTML canonique à partir des captures réelles. Appelé par le test mobile.
const { readFileSync }=require('node:fs');
const { join }=require('node:path');
const { pathToFileURL }=require('node:url');
async function imprimer(browser,captureProgres,destination) {
  const contexte=await browser.newContext({viewport:{width:1123,height:794},deviceScaleFactor:1});
  try {
    const p=await contexte.newPage();
    await p.goto(pathToFileURL(join(__dirname,'plaquette.html')).href);
    if(captureProgres) {
      const uri='data:image/png;base64,'+readFileSync(captureProgres).toString('base64');
      await p.locator('img[src="captures/14-progres.png"]').evaluate((img,src)=>{img.src=src;},uri);
    }
    await p.emulateMedia({media:'print'});
    await p.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].map(img=>img.decode()));
      const pages=[...document.querySelectorAll('body>section')];
      if(pages.length!==2) throw Error('Deux faces A4 attendues');
      for(const section of pages) if(section.scrollHeight>section.clientHeight+1||section.scrollWidth>section.clientWidth+1) throw Error('Débordement A4 : '+section.className);
    });
    await p.pdf({path:destination,preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});
  } finally { await contexte.close(); }
}
module.exports={imprimer};
