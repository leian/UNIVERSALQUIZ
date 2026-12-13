// SQLQ-013 — SoccaQuiz (leian), CC BY-NC 4.0.
// Unités sensibles à la casse. Ne pas rabattre « Mg » sur « mg ».
function sqkConversion13_(n, a, b) {
  var u = SQLQ_U6_[a], v = SQLQ_U6_[b];
  if (!Array.isArray(u) || !Array.isArray(v) || u[0] !== v[0] || a === b ||
      !sqlqRationnel_(n)) return null;
  return 'conv:' + n + ':' + a + '>' + b;
}
function sqkPart13_(t, n) {
  // Conserver la graphie : 1/2, 2/4 et 50 % ont des confusions distinctes.
  return sqlqRationnel_(t) && sqlqRationnel_(n) ? 'part:' + t + ':' + n : null;
}
function sqkPuissance13_(s) {
  var m = s.match(/^(\d+)([²³])$/);
  if (m) return 'puiss:' + m[1] + ':' + (m[2] === '²' ? 2 : 3);
  m = s.match(/^le (carre|cube) de (\d+)$/);
  return m ? 'puiss:' + m[2] + ':' + (m[1] === 'carre' ? 2 : 3) : null;
}
function sqkFait13_(texte) {
  var m = texte.trim().replace(/\s+/g,' ').match(/^(\d+(?:\/\d+)?) (\S+) correspond à (\d+(?:,\d+)?) (\S+)\.$/);
  if (m) {
    var cle = sqkConversion13_(m[1],m[2],m[4]);
    return cle ? {k:cle,u:m[4],r:m[3]} : null;
  }
  var s = sqkTexte12_(texte);
  m = s.match(/^(\d+(?:\/\d+| %)) de (\d+) vaut (\d+)\.$/);
  if (m) {
    var part = sqkPart13_(m[1],m[2]);
    return part ? {k:part,u:'',r:m[3]} : null;
  }
  m = s.match(/^(\d+[²³]|le (?:carre|cube) de \d+) (?:=|est) ([\d ]+)\.$/);
  return m ? {k:sqkPuissance13_(m[1]),u:'',r:m[2]} : null;
}
function sqkQuestion13_(texte) {
  var q = texte.trim().replace(/\s+/g,' ').replace(/[.?!]$/,'').trim();
  var m = q.match(/^[Cc]onvertis (\d+(?:\/\d+)?) (\S+) en (\S+)$/);
  if (m) return sqkConversion13_(m[1],m[2],m[3]);
  m = q.match(/^(?:[Cc]ombien de (\S+) dans|[Àà] combien de (\S+) correspond) (\d+(?:\/\d+)?) (\S+)$/);
  if (m) return sqkConversion13_(m[3],m[4],m[1] || m[2]);
  m = sqkTexte12_(q).match(/^quel est (le (?:carre|cube) de \d+)$/);
  if (m) return sqkPuissance13_(m[1]);
  m = sqkTexte12_(q).match(/^(?:que vaut|calcule|combien font) (.+)$/);
  if (!m) return null;
  var p = m[1].match(/^(\d+(?:\/\d+| %)) de (\d+)$/);
  return p ? sqkPart13_(p[1],p[2]) : sqkPuissance13_(m[1]);
}
function sqkFactCle12_(f){
  if(!f||f.matiere!=='maths'||typeof f.fait!=='string'||f.fait.length>200)return null;
  var s=sqkTexte12_(f.fait), m=s.match(/^(.+?)\s*=\s*(.+)\.$/), k;
  if(m&&(k=sqkExpr12_(m[1].trim())))return {k:k,u:'',r:m[2]};
  m=s.match(SQLQ_DB_RE12_);
  if(m){k=sqkRKey12_(sqkVal12_(m[2],''));if(k)return {k:(m[1]==='le double'?'double:':'moitie:')+k,u:'',r:m[3]};}
  m=s.match(/^un (angle plein|demi-tour) mesure (\d+)°\.$/);
  if(m)return {k:'angle:'+m[1],u:'°',r:m[2]};
  return sqkFait13_(f.fait);
}
function sqkQuestionCle12_(q){
  if(typeof q!=='string'||q.length>200)return null;
  var s=sqkTexte12_(q).replace(/[.!?]$/,'').trim(),m,k;
  m=s.match(/^(?:combien font|que vaut|calcule) (.+)$/);
  if(m&&(k=sqkExpr12_(m[1])))return k;
  m=s.match(SQLQ_DBQ_RE12_);
  if(m){k=sqkRKey12_(sqkVal12_(m[2],''));if(k)return (m[1]==='quel est le double'?'double:':'moitie:')+k;}
  m=s.match(/^combien de degres mesure un (angle plein|demi-tour)$/);
  return m?'angle:'+m[1]:sqkQuestion13_(q);
}
