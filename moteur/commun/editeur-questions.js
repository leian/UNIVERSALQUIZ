/* Éditeur de questions de l'espace parent (17 déc. 2026, demande de Yan) : chaque question en fiche — question,
   bonne réponse, mauvaises réponses, explication — sans le format en lignes (Q|…), et une corbeille par question.
   Seuls des textes changent : schéma, zones, sons et exercices fabriqués restent ceux du quiz.
   Serveur : apiQuestionsQuiz (lecture) et apiModifierQuestions (mêmes contrôles qu'à la création, filtre parental
   compris ; même fichier : adresse, résultats et révisions gardés).
   Utilisé par le tableau de bord (liste des quiz, erreurs signalées, questions ratées) et la page « Quiz prêt ».
   EditeurQuestions.ouvrir({ fichier, appel, cible, enregistre, controle }) → Promise, à la fermeture (réponse du serveur, ou null)
     appel(nom, ...args) → Promise rejetée sur { erreur } ; cible : texte de la question à montrer d'abord ;
     enregistre(reponse) : appelé dès l'enregistrement, avant la fermeture ;
     controle(reponse) → Promise<html> : contrôles en plus après l'enregistrement (page « Quiz prêt »). */
(function () {
  if (window.EditeurQuestions) return;
  const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const sans = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const NOMS = { qcm: "Question à choix", vf: "Vrai ou faux", input: "Réponse écrite", nombre: "Nombre", trous: "Texte à trous",
    cliquer: "Mots à toucher", ordre: "Remettre dans l'ordre", paires: "Relier", classer: "Classer", legende: "Légender le schéma",
    zone: "Toucher la zone", parler: "Phrase à dire", clavier: "Notes à jouer", placer: "Note à placer" };

  function style() {
    if (document.getElementById("eq-style")) return;
    const s = document.createElement("style");
    s.id = "eq-style";
    s.textContent = `
dialog.eq{border:none;border-radius:18px;padding:0;width:min(760px,calc(100% - 16px));max-width:none;max-height:calc(100% - 16px);background:var(--card,#fff);color:var(--ink,#1f2937);box-shadow:0 12px 40px rgba(0,0,0,.25)}
dialog.eq::backdrop{background:rgba(20,16,40,.45)}
.eq-corps{display:flex;flex-direction:column;max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px)}
.eq-tete{padding:16px 52px 8px 18px;border-bottom:1px solid rgba(0,0,0,.08)}
.eq-tete h3{margin:0 0 4px;font-family:"Fredoka",sans-serif;font-size:1.15rem}
.eq-tete p{margin:4px 0;color:var(--soft,#555);font-size:.9rem}
.eq-liste{overflow:auto;padding:10px 18px;flex:1}
.eq-x{position:absolute;top:8px;right:10px;width:40px;height:40px;border:none;background:none;font-size:1.6rem;line-height:1;cursor:pointer;color:inherit;border-radius:50%}
.eq-x:hover,.eq-x:focus-visible{background:rgba(0,0,0,.07)}
.eq-fiche{border:1px solid rgba(0,0,0,.14);border-radius:14px;padding:10px 12px 12px;margin:0 0 12px}
.eq-fiche.cible{border-color:#f59e0b;box-shadow:0 0 0 3px rgba(245,158,11,.25)}
.eq-fiche.suppr{opacity:.55;background:rgba(220,38,38,.06)}
.eq-fiche.suppr .eq-champs{display:none}
.eq-fiche legend{font-weight:700;padding:0 6px;font-size:.9rem}
.eq-fiche legend small{font-weight:400;color:var(--soft,#555)}
.eq-fiche label{display:block;margin:8px 0 2px;font-size:.85rem;font-weight:600}
.eq-fiche label.bonne{color:#15803d}.eq-fiche label.faux{color:#b91c1c}
.eq-fiche input[type=text],.eq-fiche textarea{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:8px 10px;border:1px solid rgba(0,0,0,.25);border-radius:10px;background:#fff;color:#111}
.eq-fiche textarea{min-height:2.6em;resize:vertical}
.eq-paire{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center;margin:4px 0}
.eq-vf{display:flex;gap:16px;margin:6px 0}.eq-vf label{display:inline-flex;gap:6px;align-items:center;margin:0;font-weight:400}
.eq-aide{font-size:.8rem;color:var(--soft,#555);margin:4px 0 0}
.eq-act{display:flex;justify-content:flex-end;margin-top:8px}
.eq-bas{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:flex-end;padding:10px 18px 14px;border-top:1px solid rgba(0,0,0,.08)}
.eq-bas .eq-msg{flex:1 1 200px;margin:0;font-size:.9rem;color:var(--soft,#555)}
.eq-bas .eq-msg.ko{color:#b91c1c}
.eq-res{padding:6px 0}.eq-res .eq-alerte{background:rgba(220,38,38,.08);border-radius:12px;padding:10px 12px;margin:10px 0}
.eq-res ul{margin:6px 0;padding-left:20px}`;
    document.head.appendChild(s);
  }

  // un champ texte (une ligne) ou une zone de texte (plusieurs lignes)
  const champ = (cle, libelle, valeur, o = {}) => {
    const id = "eq-" + Math.random().toString(36).slice(2, 9);
    const c = o.classe ? ` class="${o.classe}"` : "";
    return `<label for="${id}"${c}>${esc(libelle)}</label>` + (o.long
      ? `<textarea id="${id}" data-c="${cle}" rows="${o.rows || 2}">${esc(valeur)}</textarea>`
      : `<input id="${id}" type="text" data-c="${cle}" value="${esc(valeur)}" autocomplete="off">`);
  };
  const exp = q => q.exp != null ? champ("exp", "Explication (montrée après la réponse)", q.exp, { long: true }) : "";

  function champs(q) {
    if (q.auto) return `<p class="eq-aide">${esc(q.q)}<br>Exercice fabriqué par SoccaQuiz : les nombres changent à chaque partie. Il peut seulement être supprimé.</p>`;
    let h = "";
    switch (q.type) {
      case "qcm":
        h = champ("q", "Question", q.q, { long: true }) + champ("bonne", "Bonne réponse", q.bonne, { classe: "bonne" }) +
          q.faux.map((f, j) => champ("faux." + j, "Mauvaise réponse " + (j + 1), f, { classe: "faux" })).join(""); break;
      case "vf":
        h = champ("q", "Affirmation", q.q, { long: true }) + `<div class="eq-vf" role="radiogroup" aria-label="Cette affirmation est">
          <label><input type="radio" name="vf-${q.i}" data-c="vrai" value="1"${q.vrai ? " checked" : ""}> Vraie</label>
          <label><input type="radio" name="vf-${q.i}" data-c="vrai" value="0"${q.vrai ? "" : " checked"}> Fausse</label></div>`; break;
      case "input":
        h = champ("q", "Question", q.q, { long: true }) + q.reponses.map((r, j) => champ("reponses." + j, j ? "Autre écriture acceptée" : "Bonne réponse", r, { classe: j ? "" : "bonne" })).join(""); break;
      case "nombre":
        h = champ("q", "Question", q.q, { long: true }) + champ("valeur", "Bonne réponse (nombre)", q.valeur, { classe: "bonne" }); break;
      case "trous":
        h = champ("texte", "Texte", q.texte, { long: true, rows: 3 }) + `<p class="eq-aide">Les mots entre crochets [ ] sont ceux que l'enfant doit retrouver : gardez les crochets.</p>`; break;
      case "cliquer":
        h = champ("q", "Consigne", q.q, { long: true }) + champ("texte", "Phrase", q.texte, { long: true }) + `<p class="eq-aide">Les mots entre étoiles * * sont ceux à toucher : gardez les étoiles.</p>`; break;
      case "ordre":
        h = champ("q", "Consigne", q.q, { long: true }) + q.items.map((x, j) => champ("items." + j, (j + 1) + (j ? "e" : "er") + " dans le bon ordre", x)).join(""); break;
      case "paires":
        h = champ("q", "Consigne", q.q, { long: true }) + `<label>Paires à relier</label>` + q.paires.map((p, j) =>
          `<div class="eq-paire"><input type="text" data-c="paires.${j}.0" value="${esc(p[0])}" aria-label="Paire ${j + 1}, à gauche"><span aria-hidden="true">↔</span><input type="text" data-c="paires.${j}.1" value="${esc(p[1])}" aria-label="Paire ${j + 1}, à droite"></div>`).join(""); break;
      case "classer":
        h = champ("q", "Consigne", q.q, { long: true }) + q.groupes.map((g, j) => champ("groupes." + j + ".nom", "Catégorie " + (j + 1), g.nom) +
          champ("groupes." + j + ".items", "Éléments de « " + g.nom + " » (un par ligne)", g.items.join("\n"), { long: true, rows: Math.min(6, g.items.length + 1) })).join(""); break;
      case "legende":
        h = champ("q", "Consigne", q.q, { long: true }) + q.etiquettes.map((e, j) => champ("etiquettes." + j, "Étiquette " + (j + 1), e)).join("") +
          `<p class="eq-aide">Le schéma et la place des étiquettes ne changent pas.</p>`; break;
      case "parler":
        h = champ("q", "Consigne", q.q, { long: true }) + champ("phrase", "Phrase à dire", q.phrase); break;
      default:
        h = champ("q", "Consigne", q.q, { long: true }) + `<p class="eq-aide">${q.illustree ? "Le schéma ne change pas." : "Seul le texte se modifie ici."}</p>`;
    }
    return h + exp(q);
  }

  // valeurs d'une fiche, dans la forme d'origine (même structure que la question lue)
  function lire(f, q) {
    const v = k => { const e = f.querySelector(`[data-c="${k}"]`); return e ? e.value.trim() : undefined; };
    const o = {};
    if (q.q != null && q.type !== "trous") o.q = v("q");
    if (q.exp != null) o.exp = v("exp");
    switch (q.type) {
      case "qcm": o.bonne = v("bonne"); o.faux = q.faux.map((x, j) => v("faux." + j)).filter(Boolean); break;
      case "vf": { const r = f.querySelector('[data-c="vrai"]:checked'); o.vrai = r ? r.value === "1" : q.vrai; break; }
      case "input": o.reponses = q.reponses.map((x, j) => v("reponses." + j)).filter(Boolean); break;
      case "nombre": o.valeur = v("valeur"); break;
      case "trous": o.texte = v("texte"); break;
      case "cliquer": o.texte = v("texte"); break;
      case "ordre": o.items = q.items.map((x, j) => v("items." + j)).filter(Boolean); break;
      case "paires": o.paires = q.paires.map((p, j) => [v("paires." + j + ".0"), v("paires." + j + ".1")]).filter(p => p[0] && p[1]); break;
      case "classer": o.groupes = q.groupes.map((g, j) => ({ nom: v("groupes." + j + ".nom"), items: String(v("groupes." + j + ".items") || "").split(/\n+/).map(s => s.trim()).filter(Boolean) })); break;
      case "legende": o.etiquettes = q.etiquettes.map((x, j) => v("etiquettes." + j)); break;
      case "parler": o.phrase = v("phrase"); break;
    }
    return o;
  }
  const original = q => { const o = {}; ["q", "exp", "bonne", "faux", "vrai", "reponses", "valeur", "texte", "items", "paires", "groupes", "etiquettes", "phrase"].forEach(k => { if (q[k] != null) o[k] = q[k]; }); if (q.type === "trous") delete o.q; return o; };
  // champ vide qui rendrait la question injouable : on le dit avant d'envoyer
  function manque(q, o) {
    if ("q" in o && !o.q) return "la question est vide";
    if (q.type === "qcm" && (!o.bonne || !o.faux.length)) return "il faut une bonne réponse et au moins une mauvaise";
    if (q.type === "qcm" && o.faux.some(f => sans(f) === sans(o.bonne))) return "une mauvaise réponse est identique à la bonne";
    if (q.type === "input" && !o.reponses.length) return "il faut au moins une bonne réponse";
    if (q.type === "nombre" && !isFinite(parseFloat(String(o.valeur || "").replace(/[\s\u00a0\u202f]/g, "").replace(",", ".")))) return "la bonne réponse doit être un nombre";
    if (q.type === "trous" && !/\[[^\]]+\]/.test(o.texte || "")) return "il faut au moins un mot entre crochets [ ]";
    if (q.type === "cliquer" && !/\*[^*]+\*/.test(o.texte || "")) return "il faut au moins un mot entre étoiles * *";
    if (q.type === "ordre" && o.items.length < 2) return "il faut au moins deux éléments";
    if (q.type === "paires" && o.paires.length < 2) return "il faut au moins deux paires complètes";
    if (q.type === "classer" && o.groupes.filter(g => g.nom && g.items.length).length < 2) return "il faut au moins deux catégories remplies";
    if (q.type === "legende" && o.etiquettes.some(e => !e)) return "une étiquette est vide";
    if (q.type === "parler" && !o.phrase) return "la phrase à dire est vide";
    return "";
  }

  function ouvrir(opt) {
    style();
    const appel = opt.appel;
    return new Promise(fini => {
      const avant = document.activeElement;
      const d = document.createElement("dialog");
      d.className = "eq";
      d.setAttribute("aria-labelledby", "eq-titre");
      d.innerHTML = `<div class="eq-corps"><button class="eq-x croix" type="button" data-fermer aria-label="Fermer">×</button>
        <div class="eq-tete"><h3 id="eq-titre">Modifier le quiz</h3><p role="status">Chargement des questions…</p></div>
        <div class="eq-liste"></div>
        <div class="eq-bas"><p class="eq-msg" role="status" aria-live="polite"></p><button class="btn" type="button" data-fermer>Annuler</button><button class="btn principal" type="button" data-ok disabled>Enregistrer</button></div></div>`;
      let resultat = null, data = null, occupe = false;
      const tete = d.querySelector(".eq-tete"), liste = d.querySelector(".eq-liste"), msg = d.querySelector(".eq-msg"), ok = d.querySelector("[data-ok]");
      d.addEventListener("cancel", e => { if (occupe) e.preventDefault(); });
      d.addEventListener("click", e => { if (!occupe && e.target.closest("[data-fermer]")) d.close(); });
      d.addEventListener("close", () => { d.remove(); if (avant && avant.isConnected && avant.focus) try { avant.focus({ preventScroll: true }); } catch (x) {} fini(resultat); });
      document.body.appendChild(d);
      if (d.showModal) d.showModal(); else d.setAttribute("open", "");

      appel("apiQuestionsQuiz", opt.fichier).then(r => {
        data = r;
        tete.innerHTML = `<h3 id="eq-titre">Modifier « ${esc(r.titre)} »</h3><p>Changez le texte des questions et des réponses, ou supprimez une question. Le quiz garde son adresse et ses résultats.</p>` +
          (r.biblio ? `<p>Ce quiz vient de la bibliothèque SoccaQuiz : vos changements ne touchent que votre copie.</p>` : "");
        const cle = sans(String(opt.cible || "").replace(/^À retenir : /, "")).slice(0, 40);
        let cible = -1;
        liste.innerHTML = r.questions.map(q => {
          const texte = sans([q.q, q.texte].filter(Boolean).join(" "));
          if (cible < 0 && cle && (texte.includes(cle) || (texte.length > 8 && cle.includes(texte.slice(0, 40))))) cible = q.i;
          return `<fieldset class="eq-fiche" data-i="${q.i}"><legend>Question ${q.i + 1} <small>· ${esc(NOMS[q.type] || "Question")}${q.cat ? " · " + esc(q.cat) : ""}${q.illustree ? " · 🖼️ illustrée" : ""}</small></legend>
            <div class="eq-champs">${champs(q)}</div>
            <div class="eq-act"><button class="btn" type="button" data-suppr aria-label="Supprimer la question ${q.i + 1}">🗑 Supprimer cette question</button></div></fieldset>`;
        }).join("");
        ok.disabled = false;
        if (cible >= 0) {
          const f = liste.querySelector(`.eq-fiche[data-i="${cible}"]`);
          f.classList.add("cible");
          setTimeout(() => { try { f.scrollIntoView({ block: "start" }); } catch (x) {} const c = f.querySelector("input,textarea"); if (c) try { c.focus({ preventScroll: true }); } catch (x) {} }, 60);
        }
      }).catch(e => { tete.querySelector("p").textContent = (e && e.message) || "Lecture du quiz impossible."; tete.querySelector("p").className = "eq-msg ko"; });

      liste.addEventListener("click", e => {
        const b = e.target.closest("[data-suppr]"); if (!b) return;
        const f = b.closest(".eq-fiche"), oui = !f.classList.contains("suppr");
        f.classList.toggle("suppr", oui);
        b.textContent = oui ? "↩ Garder cette question" : "🗑 Supprimer cette question";
        const n = liste.querySelectorAll(".eq-fiche.suppr").length;
        msg.className = "eq-msg";
        msg.textContent = n ? n + (n > 1 ? " questions seront supprimées" : " question sera supprimée") + " à l'enregistrement." : "";
      });

      ok.addEventListener("click", async () => {
        if (!data) return;
        const suppr = [], ch = {};
        let erreur = "";
        data.questions.forEach(q => {
          const f = liste.querySelector(`.eq-fiche[data-i="${q.i}"]`);
          if (f.classList.contains("suppr")) { suppr.push(q.i); return; }
          if (q.auto) return;
          const o = lire(f, q);
          if (JSON.stringify(o) === JSON.stringify(original(q))) return;
          const m = manque(q, o);
          if (m && !erreur) { erreur = "Question " + (q.i + 1) + " : " + m + "."; f.scrollIntoView({ block: "start" }); }
          ch[q.i] = o;
        });
        msg.className = "eq-msg ko";
        if (erreur) { msg.textContent = erreur; return; }
        if (!suppr.length && !Object.keys(ch).length) { msg.textContent = "Rien n'a changé."; return; }
        if (suppr.length === data.questions.length) { msg.textContent = "Gardez au moins une question, ou supprimez tout le quiz depuis la liste des quiz."; return; }
        occupe = true; ok.disabled = true; msg.className = "eq-msg"; msg.textContent = "Enregistrement et vérification…";
        let r;
        try { r = await appel("apiModifierQuestions", opt.fichier, { u: data.u, suppr, champs: ch }); }
        catch (e) { occupe = false; ok.disabled = false; msg.className = "eq-msg ko"; msg.textContent = (e && e.message) || "Enregistrement impossible."; return; }
        resultat = r;
        if (opt.enregistre) try { opt.enregistre(r); } catch (x) {}
        const illusOtees = data.questions.filter(q => q.illustree && suppr.includes(q.i)).length;
        const sens = (r.filtreParental || []);
        const conseils = r.sqlqAvis && r.sqlqAvis.constats ? r.sqlqAvis.constats.length : 0;
        let plus = "";
        if (opt.controle) { msg.textContent = "Vérification des questions modifiées…"; try { plus = await opt.controle(r) || ""; } catch (x) {} }
        occupe = false;
        tete.innerHTML = `<h3 id="eq-titre">✅ Quiz enregistré</h3>`;
        liste.innerHTML = `<div class="eq-res"><p><b>${esc(r.titre)}</b> : ${esc(r.nb)} question${r.nb > 1 ? "s" : ""}` +
          [r.modifiees ? r.modifiees + " modifiée" + (r.modifiees > 1 ? "s" : "") : "", r.supprimees ? r.supprimees + " supprimée" + (r.supprimees > 1 ? "s" : "") : ""].filter(Boolean).map(x => " · " + x).join("") + `.</p>
          <p>La nouvelle version est jouée dès la prochaine partie. Une question réécrite repart à zéro dans le suivi.</p>` +
          (illusOtees ? `<p>🖼️ ${illusOtees > 1 ? illusOtees + " questions illustrées ont été retirées" : "Une question illustrée a été retirée"} : le quiz comptera moins d'images.</p>` : "") +
          (sens.length ? `<div class="eq-alerte"><b>⚠️ À relire avant de donner ce quiz</b><br>` + sens.map(c => esc(c.n ? "Question " + c.n : "Titre ou « À retenir »") + " (" + esc(c.categorie) + ") : « " + esc(c.extrait) + " »").join("<br>") + `</div>` : "") +
          ((r.avertissements || []).length ? `<p class="eq-aide">${r.avertissements.map(esc).join("<br>")}</p>` : "") +
          (conseils ? `<details class="eq-aide"><summary>💡 ${conseils} conseil${conseils > 1 ? "s" : ""} de relecture (facultatif)</summary><ul>` +
            r.sqlqAvis.constats.slice(0, 15).map(c => `<li>Question ${esc(c.n)} : ${esc(c.description || c.id)}</li>`).join("") + `</ul></details>` : "") +
          plus + `</div>`;
        d.querySelector(".eq-bas").innerHTML = `<p class="eq-msg"></p><button class="btn principal" type="button" data-fermer>Fermer</button>`;
        const f = d.querySelector(".eq-bas [data-fermer]"); if (f) f.focus();
      });
    });
  }
  window.EditeurQuestions = { ouvrir, _lire: lire, _manque: manque, _champs: champs };
})();
