import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { copierRessources, RESSOURCES, redirigerRessources } from './ressources.mjs';
function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'sq-recette-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const docs=join(dir,'docs');
  mkdirSync(docs);
  for(const n of RESSOURCES) {
    if(n.includes('.')) writeFileSync(join(docs,n),'factice '+n);
    else { mkdirSync(join(docs,n)); writeFileSync(join(docs,n,'index.json'),'{"v":99}'); }
  }
  writeFileSync(join(docs,'soccaquiz.json'),'{"propositions":"production"}');
  return {dir,docs};
}
test('copie limitée, crédits et octets conservés, aucune configuration de production',t=>{
  const {dir,docs}=fixture(t), sortie=join(dir,'build');
  const r=copierRessources(docs,sortie);
  assert.equal(r.fichiers,RESSOURCES.length);
  assert.equal(readFileSync(join(sortie,'illustrations/index.json'),'utf8'),'{"v":99}');
  assert.ok(!existsSync(join(sortie,'soccaquiz.json')));
  const r2=copierRessources(docs,join(dir,'build2'));
  assert.equal(r2.empreinte,r.empreinte);
  writeFileSync(join(docs,'illustrations/index.json'),'{"v":100}');
  assert.notEqual(copierRessources(docs,join(dir,'build3')).empreinte,r.empreinte);
});
test('refus des liens symboliques avant toute copie',t=>{
  const {dir,docs}=fixture(t), sortie=join(dir,'build');
  symlinkSync(join(docs,'soccaquiz.json'),join(docs,'illustrations/lien.json'));
  assert.throws(()=>copierRessources(docs,sortie),/non régulière/);
  assert.ok(!existsSync(sortie));
});
test('redirection des ressources, du fichier de configuration et du relais micro',()=>{
  const s=redirigerRessources("const PAGE_PARLER = 'https:\\/\\/leian.github.io/UNIVERSALQUIZ/parler.html', ORIGINE_PARLER = 'https:\\/\\/leian.github.io'; https://leian.github.io/UNIVERSALQUIZ/soccaquiz.json https://leian.github.io/UNIVERSALQUIZ/illustrations/index.json");
  assert.ok(s.includes("ORIGINE_PARLER = 'https:\\/\\/soccaquiz-recette.pages.dev'"));
  assert.ok(s.includes('soccaquiz-recette.pages.dev/ressources/parler.html'));
  assert.ok(s.includes('soccaquiz-recette.pages.dev/recette-config.json'));
  assert.ok(s.includes('soccaquiz-recette.pages.dev/ressources/illustrations/index.json'));
  assert.ok(!s.includes('leian.github.io'));
});
