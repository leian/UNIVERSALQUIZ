/* Schémas de la bibliothèque d'illustrations (docs/illustrations, publiée sur GitHub Pages).
   Un quiz écrit seulement « F|nom|bibli:id » : avant de l'envoyer au serveur, on remplace cette ligne par le dessin
   (le serveur n'a pas le droit d'aller sur Internet). Une question Z ou E qui vise une zone absente (ou un dessin
   introuvable) est retirée. Partagé par « Coller et créer » (page-ajouter.html) et la bibliothèque de quiz du tableau
   de bord (ajout et mise à jour) : sans ce passage, les questions avec schéma d'un quiz de la bibliothèque étaient
   toutes ignorées par le serveur. */
(function (racine) {
  const URL_ILLUS = 'https:\/\/leian.github.io/UNIVERSALQUIZ/illustrations/';
  let index = null;
  const chargerIndex = () => index ? Promise.resolve(index) : fetch(URL_ILLUS + 'index.json').then(r => r.json()).then(j => (index = j));

  // mention sous le schéma quand la licence exige une attribution (CC BY, CC BY-NC…) ; rien pour CC0 et domaine public
  const creditVisible = it => { const c = it && it.credit; if (!c || !/^CC BY/i.test(c.licence || '')) return '';
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return 'Schéma : ' + esc(c.auteur) + ', ' + esc(c.licence) + (c.fichier && (Array.isArray(c.fichier) ? c.fichier.length : true) ? ', modifié' : ''); };

  async function resoudre(texte) {
    const lignes = String(texte || '').split(/\r?\n/);
    if (!lignes.some(l => /^\s*F\s*\|[^|]*\|\s*bibli:/i.test(l))) return texte;
    let idx = null; try { idx = await chargerIndex(); } catch (e) {}
    const zones = {}, sortie = [];
    for (const l of lignes) {
      const m = l.match(/^\s*F\s*\|\s*([\w-]{1,30})\s*\|\s*bibli:([a-z0-9-]{1,40})\s*$/i);
      if (!m) { sortie.push(l); continue; }
      const it = idx && idx.items.find(x => x.id === m[2]); let svg = '';
      if (it && !it.image) try { const r = await fetch(URL_ILLUS + it.id + '.svg'); if (r.ok) svg = (await r.text()).replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, '').replace(/\s*[\r\n]+\s*/g, ' ').trim(); } catch (e) {}
      const legende = it && it.image ? creditVisible(it) : '', bande = legende ? Math.round(it.w * 0.04) : 0;
      if (it && it.image) svg = '<svg viewBox="0 0 ' + it.w + ' ' + (it.h + bande) + '"><image href="' + URL_ILLUS + it.image + '" x="0" y="0" width="' + it.w + '" height="' + it.h + '"/>' +
        it.zones.map(z => {
          const c = (x, y, r, id) => '<circle' + (id ? ' id="' + id + '"' : '') + ' cx="' + (x * it.w / 100).toFixed(1) + '" cy="' + (y * it.h / 100).toFixed(1) + '" r="' + (r * it.w / 100).toFixed(1) + '"' + (id ? ' fill="#ffffff" fill-opacity="0.01"' : '') + '/>';
          return z[6] ? '<g id="' + z[0] + '" fill="#ffffff" fill-opacity="0.01">' + c(z[3], z[4], z[5]) + z[6].map(e => c(e[0], e[1], e[2])).join('') + '</g>' : c(z[3], z[4], z[5], z[0]);
        }).join('') + (legende ? '<rect x="0" y="' + it.h + '" width="' + it.w + '" height="' + bande + '" fill="#ffffff"/><text x="' + (it.w - 8) + '" y="' + (it.h + bande * 0.72).toFixed(1) + '" font-size="' + Math.round(it.w * 0.024) + '" text-anchor="end" fill="#555555">' + legende + '</text>' : '') + '</svg>';
      if (/^<svg[\s>]/.test(svg) && svg.length < 14000) { zones[m[1]] = it.zones.map(z => z[0]); sortie.push('F|' + m[1] + '|' + svg); } else zones[m[1]] = null;
    }
    return sortie.filter(l => {
      const t = l.trim().match(/^([ZE])\s*\|(.*)$/i); if (!t) return true;
      const ch = t[2].split('|').map(s => s.trim()), sch = (ch.find(c => /^sch\s*=/i.test(c)) || '').replace(/^sch\s*=\s*/i, '');
      if (!(sch in zones)) return true;                          // schéma F écrit par l'IA elle-même : contrôlé par le serveur
      if (!zones[sch]) return false;
      const ids = t[1].toUpperCase() === 'Z' ? [ch[1]] : ch.slice(1).filter(c => !/^(?:sch|mode)\s*=/i.test(c))   // mode=muet / mode=definir : option, pas une zone
       .map(c => (c.match(/^([\w-]+)=/) || [])[1]).filter(Boolean);
      return ids.length > 0 && ids.every(i => zones[sch].includes(i));
    }).join('\n');
  }

  racine.SQIllustrations = { URL: URL_ILLUS, index: chargerIndex, resoudre };
})(window);
