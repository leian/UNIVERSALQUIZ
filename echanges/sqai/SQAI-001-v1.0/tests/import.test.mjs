// Le quiz reçu par le lien passe par le VRAI import de SoccaQuiz (build/Code.gs, après « node construire.mjs »). Aucun moteur modifié.
import test from 'node:test'; import assert from 'node:assert/strict'; import vm from 'node:vm'; import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { accepter, lire } from '../prototype/sqai/protocole.mjs';
const gs = new URL('../../../../build/Code.gs', import.meta.url), ctx = vm.createContext({ console }); vm.runInContext(readFileSync(gs, 'utf8'), ctx); const importer = t => vm.runInContext('construireQuiz_', ctx)(t);
test('tous les types du lien sont importés et jouables', () => {
  const l = '#sq1~lune-tigre-pomme-sable-427~T|La_digestion|sciences~Q|Où_finit_la_digestion_?|l’intestin_grêle|la_bouche|le_gros_intestin|Les_nutriments_passent_dans_le_sang.~V|Les_dents_broient_les_aliments.|V|C’est_la_mastication.~S|Quel_liquide_contient_la_bouche_?|salive|Elle_attaque_l’amidon.~O|Range_le_trajet_des_aliments.|bouche|œsophage|estomac~A|Relie_chaque_organe_à_son_rôle.|dents=broyer|estomac=brasser|intestin_grêle=absorber~FIN|5';
  const a = accepter(lire(l), { code: 'lune-tigre-pomme-sable-427', nombre: 5, creee: 1 }, 2); assert.equal(a.etat, 'pret'); const q = importer(a.texte); assert.ok(!q.erreur, q.erreur); assert.equal(q.jouables ?? q.nb, 5, JSON.stringify(q).slice(0, 600));
});
const D = new URL('../evaluation/', import.meta.url);
for (const f of readdirSync(D).filter(x => /\.json$/.test(x))) for (const e of JSON.parse(readFileSync(new URL(f, D))).essais) test(`réponse d’un vrai modèle (${f}, ${e.lecon}) importée`, t => { const lu = lire(e.reponse), a = accepter(lu, { code: lu.code, nombre: e.nombre, creee: 1 }, 2); if (a.etat !== 'pret') return t.skip(`refusée avant l'import : ${a.etat} ${a.recues}/${a.attendues}`); const q = importer(a.texte); assert.ok(!q.erreur, q.erreur); console.log(`${f} ${e.lecon} : ${q.jouables ?? q.nb}/${e.nombre} jouables`, (q.avert || q.avertissements || []).join(' | ')); });
