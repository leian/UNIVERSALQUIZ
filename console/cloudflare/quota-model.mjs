// SoccaQuiz — modèle de dimensionnement, pas une mesure de facturation.
// Références publiques vérifiées le 21/12/2026. Le forfait réel reste à vérifier.
export const QUOTAS_REFERENCE = Object.freeze([
  { id:'workers', nom:'Workers', unite:'requêtes/jour', limite:100000, source:'https://developers.cloudflare.com/workers/platform/limits/', tableau:'https://dash.cloudflare.com/?to=/:account/workers-and-pages', offre:'Free' },
  { id:'d1Lectures', nom:'D1 — lectures', unite:'lignes/jour', limite:5000000, source:'https://developers.cloudflare.com/d1/platform/pricing/', tableau:'https://dash.cloudflare.com/?to=/:account/d1', offre:'Free' },
  { id:'d1Ecritures', nom:'D1 — écritures', unite:'lignes/jour', limite:100000, source:'https://developers.cloudflare.com/d1/platform/pricing/', tableau:'https://dash.cloudflare.com/?to=/:account/d1', offre:'Free' },
  { id:'drive', nom:'Drive API', unite:'unités/minute/projet', limite:1000000, source:'https://developers.google.com/workspace/drive/api/guides/quotas', tableau:'https://console.cloud.google.com/apis/api/drive.googleapis.com/quotas?project=soccaquiz', offre:'Standard' }
]);
// Unités de la méthode Drive la plus chère utilisée par le relais (téléchargement).
export const DRIVE_UNITES_MAX = 200;
// Explications en langage courant, affichées sur chaque carte de la page Quotas.
export const QUOTAS_CLAIRS = Object.freeze({
  workers: { titre:'Demandes traitées', technique:'Workers', aide:'Les petits programmes de SoccaQuiz hébergés chez Cloudflare. Ils travaillent à chaque ouverture de l’appli ou enregistrement d’une partie.', unite:'requêtes par jour', atteinte:'L’appli répondrait par une erreur jusqu’à la remise à zéro du compteur, chaque nuit à 1 h (2 h en été).' },
  d1Lectures: { titre:'Consultations de la base', technique:'D1, lectures', aide:'D1 est la base de données de Cloudflare : liste des familles, réglages chiffrés, messages reçus. Ici, les lignes consultées.', unite:'lignes par jour', atteinte:'La base ne répondrait plus jusqu’à la remise à zéro du compteur, chaque nuit à 1 h (2 h en été).' },
  d1Ecritures: { titre:'Enregistrements dans la base', technique:'D1, écritures', aide:'La même base D1 : ici, les lignes ajoutées ou modifiées.', unite:'lignes par jour', atteinte:'Plus rien ne s’enregistrerait dans la base jusqu’à la remise à zéro du compteur, chaque nuit à 1 h (2 h en été).' },
  drive: { titre:'Échanges avec Google Drive', technique:'Drive API', aide:'L’accès aux quiz et aux résultats, rangés dans le Google Drive de chaque famille. Google compte en unités : un téléchargement en vaut 200. Estimation haute.', unite:'unités par minute', atteinte:'Google refuserait des demandes pendant quelques instants.' }
});
export function niveauQuota(valeur, limite) {
  if (!Number.isFinite(valeur) || valeur<0 || !Number.isFinite(limite) || limite<=0) return {ratio:null,etat:'Non renseigné',couleur:'#6b7280'};
  const ratio=100*valeur/limite;
  return {ratio,etat:ratio>=100?'Plafond atteint ou dépassé':ratio>=95?'Critique':ratio>=85?'Très élevé':ratio>=70?'Vigilance':'Sous le seuil de vigilance',couleur:ratio>=95?'#b91c1c':ratio>=85?'#c2410c':ratio>=70?'#a16207':'#15803d'};
}
function pourcent(v) {
  if (typeof v!=='number'||!Number.isFinite(v)||v<0||v>100) throw Error('Pourcentage invalide');
  return v/100;
}
export function projeterQuotas(inscrits,{actifsPct=20,ongletsPct=50,cachePct=20,picPct=10}={}) {
  if(!Number.isSafeInteger(inscrits)||inscrits<0||inscrits>50000)throw Error('Effectif invalide');
  const actifs=Math.round(inscrits*pourcent(actifsPct)), autres=pourcent(ongletsPct), cache=pourcent(cachePct), pic=pourcent(picPct);
  // 80% enfants (2 parties), 20% parents (1 tableau + 0,25 création).
  // Recette 6d583076 : enfant 7/11/6 ; parent 3 à 5/3 à 5/0 ;
  // création 2/4/3 (invocations, SELECT, mutations SQLite). Froid : 3 media et 1 mutation.
  const enfants=actifs*.8, parents=actifs*.2, creations=parents*.25;
  const relais=Math.round(enfants*7+parents*(3+2*autres)+creations*2);
  const froid=Math.round(relais*cache);
  const workers=relais+Math.ceil(actifs*.02)+100; // réception illustrative + administration
  const d1Lectures=Math.ceil(enfants*11+parents*(3+2*autres)+creations*4);
  // Une mutation de télémétrie supplémentaire par cache froid, hypothèse prudente.
  const d1Ecritures=Math.ceil(enfants*6+creations*3)+froid;
  const media=froid*3, ecriture=Math.ceil(enfants*4+creations*2);
  const driveJour=media*200+ecriture*50, drive=Math.ceil(driveJour*pic/10);
  return {inscrits,actifs,relais,froid,workers,d1Lectures,d1Ecritures,media,ecriture,driveJour,drive};
}
