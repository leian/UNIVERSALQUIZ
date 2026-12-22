import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {lireClasseur,dateTableur} from './classeur.mjs';
import {createHash} from 'node:crypto';
import {convertir} from './migration.mjs';
import {sha256} from './empreinte.mjs';
import {pageControle} from './construire-controle.mjs';
// Archive ZIP minimale : pas de contrôle CRC à la lecture, les champs inutiles restent à zéro.
function zip(fichiers){
  const corps=[],dir=[];let pos=0;
  for(const [nom,xml] of Object.entries(fichiers)){
    const n=Buffer.from(nom),d=deflateRawSync(Buffer.from(xml)),l=Buffer.alloc(30),c=Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50,0);l.writeUInt16LE(8,8);l.writeUInt32LE(d.length,18);l.writeUInt16LE(n.length,26);
    c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(8,10);c.writeUInt32LE(d.length,20);c.writeUInt16LE(n.length,28);c.writeUInt32LE(pos,42);
    corps.push(l,n,d);dir.push(c,n);pos+=l.length+n.length+d.length;
  }
  const t=Buffer.concat(dir),f=Buffer.alloc(22);f.writeUInt32LE(0x06054b50,0);f.writeUInt16LE(dir.length/2,10);f.writeUInt32LE(t.length,12);f.writeUInt32LE(pos,16);
  return new Uint8Array(Buffer.concat([...corps,t,f]));
}
const entete=['id','date','statut','titre','classe','matiere','nb','texte','version','publie'];
const T0=(s,r)=>'<c r="'+r+'" t="inlineStr"><is><t>'+s+'</t></is></c>', A=k=>String.fromCharCode(65+k);
const feuille=lignes=>'<worksheet><sheetData><row r="1">'+entete.map((h,k)=>T0(h,A(k)+'1')).join('')+'</row>'+lignes+'</sheetData></worksheet>';
const classeur=(lignes,plus='')=>zip({'xl/workbook.xml':'<workbook><sheets><sheet name="Feuille 1" sheetId="1" r:id="r1"/>'+plus+'</sheets></workbook>',
  'xl/_rels/workbook.xml.rels':'<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/sharedStrings.xml':'<sst><si><t>nouveau</t></si><si><r><t>Été </t></r><r><t xml:space="preserve">&amp; &#x1F338;</t></r></si></sst>','xl/worksheets/sheet1.xml':feuille(lignes)});
const ligne=(n,id,texte)=>'<row r="'+n+'">'+T0(id,'A'+n)+'<c r="B'+n+'" s="2"><v>46204.4375</v></c><c r="C'+n+'" t="s"><v>0</v></c><c r="D'+n+'" t="s"><v>1</v></c><c r="G'+n+'"><v>3</v></c>'+T0(texte,'H'+n)+'<c r="J'+n+'" s="1"/></row>';
test('Classeur .xlsx : cellules manquantes, texte mis en forme, dates de Paris, onglet étranger ignoré',async()=>{
  assert.equal(dateTableur(46204.4375),'2026-07-01T08:30:00.000Z');assert.equal(dateTableur(46357.4375),'2026-12-01T09:30:00.000Z');
  const r=await lireClasseur(classeur(ligne(2,'a1','T|x\nQ|y')+ligne(4,'a2','T|z'),'<sheet name="Brouillon" sheetId="2" r:id="r9"/>'));
  assert.deepEqual(r.ignorees,['Brouillon']);assert.equal(r.tronquees,0);
  const {lignes,compte}=convertir(r.exportPrive);assert.equal(compte.Propositions,2);
  assert.equal(lignes[0][2],Date.parse('2026-07-01T08:30:00Z'));assert.equal(JSON.parse(lignes[0][5]).titre,'Été & 🌸');assert.equal(JSON.parse(lignes[0][5]).texte,'T|x\nQ|y');
});
test('Doublons : tous signalés par feuille et ligne, sans citer de valeur',async()=>{
  const r=await lireClasseur(classeur(ligne(2,'a1','T|secret')+ligne(3,'a2','T|secret')+ligne(4,'a1','T|autre')));
  assert.throws(()=>convertir(r.exportPrive),e=>/Propositions \/ 3 \(Même contenu/.test(e.message)&&/Propositions \/ 4 \(Identifiant/.test(e.message)&&!/secret|a1/.test(e.message));
  await assert.rejects(lireClasseur(new Uint8Array(50)),/\.xlsx/);
});
test('Page de contrôle : aucun envoi possible',()=>{
  const p=pageControle();assert.match(p,/default-src 'none'/);assert.doesNotMatch(p,/connect-src|fetch\(|XMLHttpRequest|sendBeacon|https?:\/\/(?!github\.com)/);
});
test('SHA-256 de la page identique à celui de Node, y compris aux limites de bloc',()=>{
  for(const s of ['','abc','é🌸|\n',...[55,56,63,64,65,119,120,1000,70000].map(n=>'x'.repeat(n))])assert.equal(sha256(s),createHash('sha256').update(s).digest('hex'));
});
