// T01 : exécute la branche réelle actionExercice('nombre') du moteur, sans DOM complet.
// node --test tests/nombres-stricts.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../moteur/commun/moteur-quiz.js', import.meta.url), 'utf8');
// Le bloc de validation est extrait par les bornes du case, indépendamment de son implémentation.
const pos = src.indexOf("      case 'nombre': {\n        const inp = document.getElementById('ans-input')");
assert.ok(pos >= 0, 'branche N introuvable');
const fin = src.indexOf("      case 'parler':", pos);
assert.ok(fin > pos);
const bloc = src.slice(pos, fin).replace(/^\s*case 'nombre': \{/, '').replace(/\}\s*$/, '');
const helpers = src.includes('/*NOMBRE-STRICT-DEBUT*/') ? src.split('/*NOMBRE-STRICT-DEBUT*/')[1].split('/*NOMBRE-STRICT-FIN*/')[0] : '';
const verifier = new Function('q', 'document', 'enregistrer', helpers + '\n' + bloc);
const cas = [
  [
    "12",
    12,
    0,
    "",
    true
  ],
  [
    "12abc",
    12,
    0,
    "",
    false
  ],
  [
    "12/5",
    12,
    0,
    "",
    false
  ],
  [
    "12+3",
    12,
    0,
    "",
    false
  ],
  [
    "1 2",
    12,
    0,
    "",
    false
  ],
  [
    "12 kg",
    12,
    0,
    "",
    false
  ],
  [
    "12,5,8",
    12.5,
    0,
    "",
    false
  ],
  [
    "1 000",
    1000,
    0,
    "",
    true
  ],
  [
    "−3,5",
    -3.5,
    0,
    "",
    true
  ],
  [
    "0",
    0,
    0,
    "",
    true
  ],
  [
    "12",
    12,
    0,
    "cm",
    true
  ],
  [
    "12 cm",
    12,
    0,
    "cm",
    true
  ],
  [
    "12 mm",
    12,
    0,
    "cm",
    false
  ],
  [
    "12 cm²",
    12,
    0,
    "cm²",
    true
  ],
  [
    "12 cm³",
    12,
    0,
    "cm²",
    false
  ],
  [
    "1,42",
    1.414,
    0.01,
    "",
    true
  ],
  [
    "1,43",
    1.414,
    0.01,
    "",
    false
  ],
  [
    "12!",
    12,
    0,
    "",
    false
  ],
  [
    "12e0",
    12,
    0,
    "",
    false
  ],
  [
    "12.0",
    12,
    0,
    "",
    true
  ],
  [
    "1 000",
    1000,
    0,
    "",
    true
  ],
  [
    "12 c.m",
    12,
    0,
    "cm",
    false
  ],
  [
    "12\n",
    12,
    0,
    "",
    true
  ],
  [
    "12 345 678",
    12345678,
    0,
    "",
    true
  ],
  [
    "12 34",
    1234,
    0,
    "",
    false
  ],
  [
    "12, 5",
    12.5,
    0,
    "",
    false
  ],
  [
    "12\ncm",
    12,
    0,
    "cm",
    true
  ],
  [
    "12 min",
    12,
    0,
    "minutes",
    true
  ],
  [
    "12 m",
    12,
    0,
    "cm",
    false
  ],
  [
    ".5",
    0.5,
    0,
    "",
    true
  ],
  [
    "12",
    12,
    0,
    "kg",
    true
  ],
  [
    "12 kg",
    12,
    0,
    "kg",
    true
  ],
  [
    "10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
    12,
    0,
    "",
    false
  ]
];
for (const [v,a,tol,unit,attendu] of cas) test(JSON.stringify([v,a,tol,unit]), () => {
  const obtenu = verifier({a,tol,unit}, {getElementById: () => ({value:v,focus(){}})}, (_,ok) => ok);
  assert.equal(obtenu, attendu);
});
