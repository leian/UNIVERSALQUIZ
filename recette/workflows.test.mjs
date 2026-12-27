import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const lire = nom => readFileSync(new URL('../.github/workflows/'+nom+'.yml',import.meta.url),'utf8');
test('les workflows de production et historiques refusent une branche recette même en dispatch manuel',()=>{
  for (const nom of ['relais','relais-essai','appli','saisons','console-production']) {
    assert.match(lire(nom),/if:.*github\.repository == 'leian\/UNIVERSALQUIZ'.*github\.ref == 'refs\/heads\/main'/,nom);
  }
});
test('recette application exclusivement manuelle, branche fixe, tests réutilisés, environnement dédié',()=>{
  const w=lire('application-recette');
  assert.match(w,/\n  workflow_dispatch:\n/);
  assert.doesNotMatch(w,/\n  (push|pull_request|schedule|workflow_call):/);
  assert.equal((w.match(/github\.ref == 'refs\/heads\/recette\/application'/g)||[]).length,2);
  assert.match(w,/uses: \.\/\.github\/workflows\/recette\.yml/);
  assert.match(w,/needs: \[tests\]/);
  assert.match(w,/environment: application-recette/);
  assert.doesNotMatch(w,/secrets\.CLOUDFLARE_API_TOKEN|--project-name=soccaquiz\s|--branch=main|secrets: inherit/);
  assert.match(w,/--project-name=soccaquiz-recette --branch=recette/);
  assert.match(w,/soccaquiz-relais-recette/);
  assert.match(lire('recette'),/workflow_call:/);
});


test('le déploiement du relais conserve la politique de minimisation des journaux',()=>{
  const w=lire('relais');
  assert.match(w,/\[observability\]\s+enabled = false\s+redact_query_string = true\s+\[observability.logs\]\s+enabled = false\s+invocation_logs = false\s+\[observability.traces\]\s+enabled = false\s+TOML/);
});

test('publication recette existante : aucun secret réécrit, contrôle avant et après',()=>{
  const w=lire('application-recette');
  assert.doesNotMatch(w,/GOOGLE_SECRET:|node recette\/publier-relais\.mjs|secret put/);
  assert.match(w,/AVANT=\$\(verifier_secrets\)\s+wrangler deploy --config recette\/wrangler\.json\s+APRES=\$\(verifier_secrets\)\s+test "\$AVANT" = "\$APRES"/);
  assert.match(w,/CLE_CHIFFREMENT","GOOGLE_CLIENT_SECRET"/);
  assert.match(w,/observability=\{enabled:false/);
});
test('production : pas de création D1, contrôle du binding et des secrets avant publication',()=>{
  const w=lire('relais');
  assert.doesNotMatch(w,/d1 create|secret put|npx --yes wrangler@4/);
  assert.match(w,/b\.name==="DB"&&b\.type==="d1"&&b\.id===process\.env\.ID/);
  assert.match(w,/CLE_CHIFFREMENT"&&x\.type==="secret_text"/);
  assert.match(w,/AVANT=\$\(verifier_secrets\)\s+wrangler deploy\s+APRES=\$\(verifier_secrets\)\s+test "\$AVANT" = "\$APRES"/);
  assert.match(w,/BINDINGS_AVANT=\$\(verifier_bindings\)/);
  assert.match(w,/BINDINGS_APRES=\$\(verifier_bindings\)/);
  assert.match(w,/test "\$BINDINGS_AVANT" = "\$BINDINGS_APRES"/);
  assert.match(w,/keep_vars = true/);
  assert.match(w,/wrangler@4\.176\.0/);
});
