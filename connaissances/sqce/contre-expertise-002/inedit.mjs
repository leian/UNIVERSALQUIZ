// Usage : dans une copie de la branche lot/SQCE-002-v0.2, lancer d'abord « node construire.mjs », puis : node connaissances/sqce/contre-expertise-002/inedit.mjs <racine-de-cette-copie> [dossier-du-lot]. Sortie attendue : inedit-resultats.txt.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const R=resolve(process.argv[2]||'.');
const D=pathToFileURL(resolve(R,process.argv[3]||'echanges/sqce/SQCE-002-v0.2')).href+'/';
const {importer,lignes}=await import(D+'import.mjs');
const {observer}=await import(D+'observer.mjs');
const src=readFileSync(resolve(R,'moteur/commun/moteur-quiz.js'),'utf8');
const bloc=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);return src.slice(i,j)};
const moteur=Function('C',bloc('const SIGNES =','const FAMILLES_SYMB =')+bloc('const UNIT_FR =','function attendu(q)')+';return bonneSaisie');
const H="Quel roi fut guillotiné en 1793 ?", N1="Mets « elle chante » à la forme négative avec ne…pas.", F1="Écris au féminin pluriel « un ami ».", F2="Écris au pluriel et avec l’article défini « cheval ».", B="Quelle est la date de la prise de la Bastille ?";
const C=[
['histoire',H,'Louis XVI','Louis XIV','-'],['histoire',H,'Louis XVI','Louis 16','+'],['histoire',H,'Louis XVI','Louis XV','-'],
['histoire','Quel siècle a vu la Révolution française ?','XVIIIe siècle','XVIIe siècle','-'],['histoire','Quel siècle a vu la Révolution française ?','XVIIIe siècle','18e siècle','+'],
['histoire','Quel empereur fut sacré en 1804 ?','Napoléon Ier','Napoléon III','-'],['histoire','Quel roi signa l’édit de Nantes ?','Henri IV','Henri VI','-'],
['francais',N1,'elle ne chante pas','elle chante pas','-'],['francais',N1,'elle ne chante pas','elle ne chante plus','-'],
['sciences','Le Soleil est-il une planète ? Réponds par une phrase.','Non, c’est une étoile','Oui, c’est une étoile','-'],
['anglais','Traduis « je n’aime pas le lait ».','I do not like milk;I don\'t like milk','I like milk','-'],
['anglais','Traduis « je n’aime pas le lait ».','I do not like milk;I don\'t like milk','I dont like milk','+'],
['espagnol','Traduis « le chat » en espagnol avec l’article.','el gato','la gato','-'],['espagnol','Traduis « le chat » en espagnol avec l’article.','el gato','gato','-'],
['espagnol','Traduis « la maison » en espagnol avec l’article.','la casa','el casa','-'],['espagnol','Traduis « merci » en espagnol.','gracias','grasias','-'],
['allemand','Traduis « le chien » en allemand avec l’article.','der Hund','die Hund','-'],['allemand','Traduis « le chien » en allemand avec l’article.','der Hund','Hund','-'],
['allemand','Traduis « la pomme » en allemand avec l’article.','der Apfel','die Apfel','-'],['espagnol','Traduis « chien » en espagnol.','perro','pero','-'],
['allemand','Traduis « maison » en allemand.','Haus','Maus','-'],['allemand','Traduis « le professeur » en allemand.','der Lehrer','die Lehrerin','?'],
['francais',F1,'des amies','des amis','-'],['francais',F1,'des amies','une amie','-'],['francais',F1,'des amies','amies','-'],
['francais',F2,'les chevaux','les chevals','-'],['francais',F2,'les chevaux','chevaux','-'],['francais','Recopie sans faute et au pluriel « le hibou ».','les hiboux','les hibous','-'],
['maths','Range dans l’ordre croissant : trois, un, deux.','un, deux, trois','deux, trois','-'],['maths','Écris en lettres 21.','vingt et un','vingt et','-'],
['francais','Écris en lettres « 1 chat ».','un chat','chat','-'],
['sciences','Quel organe filtre le sang ?','rein','reins','+'],['sciences','Quel est le symbole chimique du fer ?','Fe','fe','-'],['sciences','Quel est le symbole chimique du cobalt ?','Co','CO','-'],
['histoire',B,'14 juillet 1789','1789','-'],['histoire',B,'14 juillet 1789','14/07/1789','+'],['histoire',B,'14 juillet 1789','17 juillet 1789','-'],
['francais','Complète « Je mange … pomme » (déterminant).','une','un','-'],['francais','Écris le participe passé de « finir ».','fini','finit','-'],['francais','Écris le participe passé de « finir ».','fini','finis','-'],
['anglais','Écris le passé de « go ».','went','want','-'],['anglais','Écris le pluriel de « mouse ».','mice','mouses','-'],
['maths','Quel quadrilatère a quatre angles droits et quatre côtés égaux ?','carré','carre','+'],
['sciences','Quelle planète est la plus proche du Soleil ?','Mercure','Mercredi','-'],['sciences','Quel gaz les plantes rejettent-elles lors de la photosynthèse ?','dioxygène','dioxyde','-'],
['sciences','Comment s’appelle le passage du solide au liquide ?','fusion','fission','-'],['sciences','Quelle particule neutre se trouve dans le noyau ?','neutron','neurone','-'],
['sciences','Quelle structure contient l’information génétique dans le noyau ?','chromosome','chromosone','+'],
['sciences','Quel organite produit l’énergie de la cellule ?','mitochondrie','mitochondries','+'],
['francais','Écris au masculin « une chienne ».','un chien','un chienne','-'],
];
const ctx=[ // distracteurs : quiz entier
 {mat:'sciences',qs:[['Quel animal aquatique respire par des branchies ?','poisson'],['Quelle substance est toxique ?','poison'],['Quelle particule négative entoure le noyau ?','électron'],['Comment désigne-t-on un vote pour choisir ?','élection']],
  essais:[[0,'poison','-'],[1,'poisson','-'],[2,'élection','-'],[3,'électron','-'],[0,'poisonn','-']]},
 {mat:'histoire',qs:[['Quel roi fut surnommé le Roi-Soleil ?','Louis XIV'],['Quel roi fut guillotiné en 1793 ?','Louis XVI']],essais:[[0,'Louis XVI','-'],[1,'Louis XIV','-']]},
];
const tab=[];let n=0,fp=0,fn=0,alert=0,obsVP=0,obsFP=0,abst=0,adm=0;
function un(mat,q,att,val,s,items,item){
  const corr=moteur({matiere:['espagnol','allemand'].includes(mat)?'autre':mat,questions:items});
  const code=corr(item,val); const sig=observer(Object.freeze({type:item.type,q:item.q,ans:[...item.ans],explicites:[...item.explicites],val,code}));
  const ok=[1,3].includes(code); n++; if(s==='-'&&ok)fp++; if(s==='+'&&!ok)fn++; if(ok)adm++;
  const al=!['conforme','hors','abstention'].includes(sig); if(al){alert++; if(s==='-')obsVP++; else obsFP++;} if(sig==='abstention')abst++;
  tab.push([mat,q.slice(0,45),att.split(';')[0],val,s,code,sig,(s==='-'&&ok)?'FP':(s==='+'&&!ok)?'FN':''].join(' | '));
}
for(const [mat,q,att,val,s] of C){const it=importer(lignes(mat,q,att)); it.deduites.length&&tab.push('   (déduites: '+it.deduites.join(' • ')+')'); un(mat,q,att,val,s,[it],it);}
for(const c of ctx){const items=c.qs.map(([q,a])=>importer(lignes(c.mat,q,a))); for(const [i,val,s] of c.essais) un(c.mat+'*',c.qs[i][0],c.qs[i][1],val,s,items,items[i]);}
console.log(tab.join('\n')); console.log({n,fp,fn,admis:adm,alertes:alert,obsVP,obsFP,abst});
