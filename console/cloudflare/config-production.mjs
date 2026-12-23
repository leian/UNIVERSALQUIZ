// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Configurations de production : voir BASCULE.md. Déployées seulement par console-production.yml, lancé à la main et approuvé par Yan.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const champs = ['account_id', 'access_aud', 'console_db_id', 'reception_db_id'];
const empreinte = a => createHash('sha256').update(JSON.stringify(champs.map(k=>a[k]))).digest('hex');
// Empreinte des ressources créées le 22/12/2026 (vide = toute génération refusée). Ne change que par une PR validée par Yan.
const ATTENDUE = '7706d9474e21022f3a7addc568cfac25597fdfcea9b325ab1c2c7aefea485779';
export const ORIGINES = ['https://app.soccaquiz.fr','https://soccaquiz.fr','https://www.soccaquiz.fr'];
// Chaque phase est un choix explicite : un redéploiement ne rouvre ni ne coupe rien en silence.
export const PHASES = {
  fermee: {admin:false,reception:false,mails:false},
  controle: {admin:true,reception:false,mails:false},
  ouverte: {admin:true,reception:true,mails:false},
  mails: {admin:true,reception:true,mails:true}
};
export function configProduction(chaine, phase, attendu=ATTENDUE) {
  let a;
  try { a=JSON.parse(chaine); } catch { throw Error('Configuration production absente ou invalide.'); }
  if (!attendu || !a || Object.keys(a).length!==champs.length || !champs.every(k=>typeof a[k]==='string') ||
    !/^[0-9a-f]{32}$/.test(a.account_id) || !/^[0-9a-f]{64}$/.test(a.access_aud) ||
    !uuid.test(a.console_db_id) || !uuid.test(a.reception_db_id) || a.console_db_id===a.reception_db_id ||
    empreinte(a)!==attendu) throw Error('Identifiants de production non conformes : aucun déploiement.');
  if (!Object.hasOwn(PHASES,phase||'')) throw Error('Phase de production inconnue.');
  const p=PHASES[phase], commun={account_id:a.account_id,compatibility_date:'2026-12-20',workers_dev:true,preview_urls:false,observability:{enabled:false}};
  const base={binding:'RECEPTION_DB',database_name:'soccaquiz-reception',database_id:a.reception_db_id};
  return {
    console:{...commun,name:'soccaquiz-console',main:'worker.mjs',
      // La console lit le bilan du relais, autre Worker du même sous-domaine workers.dev (erreur 1042 sinon).
      compatibility_flags:['global_fetch_strictly_public'],
      vars:{CONSOLE_ENVIRONNEMENT:'production',ACCESS_AUD:a.access_aud,CLOUDFLARE_ANALYTICS_ACCOUNT_ID:a.account_id,
        RECEPTION_ADMIN_ACTIVE:p.admin?'production':'',ADMIN_ROLLOUT:p.admin?'autorise':'',
        MAIL_ACTIVE:p.mails?'production':'',MAIL_PLAFOND_24H:p.mails?'5':'',BIBLIO_ACTIVE:p.admin?'pr':'',BIBLIO_SUPPRESSION:p.admin?'directe':'',SAISONS_ACTIVE:''},
      d1_databases:[{binding:'CONSOLE_DB',database_name:'soccaquiz-console',database_id:a.console_db_id},base]},
    reception:{...commun,name:'soccaquiz-reception',main:'reception.mjs',
      vars:{RECEPTION_ACTIVE:p.reception?'production':'',RECEPTION_ROLLOUT:p.reception?'autorise':'',RECEPTION_PROFIL:'standard',ORIGINES_PRODUCTION:ORIGINES.join(',')},
      triggers:{crons:['0 * * * *']},d1_databases:[base]}
  };
}
if (process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
  if (process.env.GITHUB_REF!=='refs/heads/main' || process.env.GITHUB_EVENT_NAME!=='workflow_dispatch' || process.env.GITHUB_REPOSITORY!=='leian/UNIVERSALQUIZ') throw Error('Déploiement interdit hors lancement manuel depuis main.');
  const c=configProduction(process.env.CONSOLE_PRODUCTION_CONFIG,process.env.PHASE_PRODUCTION);
  for (const k of ['console','reception']) writeFileSync(new URL('./wrangler.'+k+'.production.generated.json',import.meta.url),JSON.stringify(c[k]),{flag:'wx',mode:0o600});
  console.log('Configurations de production vérifiées.');
}
