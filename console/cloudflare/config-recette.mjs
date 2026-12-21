// Required Notice: Copyright 2026 leian (https://github.com/leian/UNIVERSALQUIZ)
// Licence PolyForm Noncommercial 1.0.0
// Configuration de déploiement exclusivement pour la console de recette.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const champs = ['account_id', 'access_aud', 'console_db_id', 'reception_db_id'];
const empreinte = a => createHash('sha256').update(JSON.stringify(champs.map(k=>a[k]))).digest('hex');
// Empreinte des quatre identifiants non secrets, constatés dans les tableaux de bord.
// Ne pas actualiser sans contrôle des deux D1 de recette et accord de Yan.
const ATTENDUE = '46180e5d8f1690e37e2c2b76155e82ad0fbf96da356ef172444ff96bd6694e30';
export function configRecette(chaine, attendu=ATTENDUE) {
  let a;
  try { a=JSON.parse(chaine); } catch { throw Error('Configuration recette absente ou invalide.'); }
  if (!a || Object.keys(a).length!==champs.length || !champs.every(k=>typeof a[k]==='string') ||
    !/^[0-9a-f]{32}$/.test(a.account_id) || !/^[0-9a-f]{64}$/.test(a.access_aud) ||
    !uuid.test(a.console_db_id) || !uuid.test(a.reception_db_id) || a.console_db_id===a.reception_db_id ||
    empreinte(a)!==attendu) throw Error('Identifiants de recette non conformes : aucun déploiement.');
  return {name:'soccaquiz-console-recette',account_id:a.account_id,main:'worker.mjs',compatibility_date:'2026-12-20',
    workers_dev:true,preview_urls:false,
    vars:{CLOUDFLARE_ANALYTICS_ACCOUNT_ID:a.account_id,ACCESS_AUD:a.access_aud,RECEPTION_ADMIN_ACTIVE:'recette',MAIL_ACTIVE:'',ADMIN_ROLLOUT:'',BIBLIO_ACTIVE:'',MAIL_PLAFOND_24H:'',SAISONS_ACTIVE:''},
    d1_databases:[{binding:'CONSOLE_DB',database_name:'soccaquiz-console-recette',database_id:a.console_db_id},
      {binding:'RECEPTION_DB',database_name:'soccaquiz-reception-recette',database_id:a.reception_db_id}],
    observability:{enabled:true}};
}
if (process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
  if (process.env.GITHUB_REF!=='refs/heads/lot/CONSOLE-002-cloudflare' || process.env.GITHUB_EVENT_NAME!=='workflow_dispatch' || process.env.GITHUB_REPOSITORY!=='leian/UNIVERSALQUIZ') throw Error('Déploiement interdit hors recette manuelle.');
  writeFileSync(new URL('./wrangler.recette.generated.json',import.meta.url),JSON.stringify(configRecette(process.env.CONSOLE_RECETTE_CONFIG)),{flag:'wx',mode:0o600});
  console.log('Configuration de recette vérifiée.');
}
