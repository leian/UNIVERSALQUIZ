// Attente bornée du signal de disponibilité du faux Google.
// Aucun réseau externe ; le processus est arrêté si le démarrage échoue.
export function attendreDemarrage(enfant, { delai = 10000, port } = {}) {
  return new Promise((resolve, reject) => {
    let sortie = '';
    let termine = false;
    const nettoyer = () => {
      clearTimeout(timer);
      enfant.stdout?.off('data', lire);
      enfant.off('error', erreur);
      enfant.off('exit', sortieProcessus);
      enfant.off('close', sortieProcessus);
    };
    const finir = (e, p) => {
      if (termine) return;
      termine = true;
      nettoyer();
      if (e) {
        if (enfant.exitCode === null && enfant.signalCode === null) enfant.kill();
        reject(e);
      } else {
        // Continuer à vider stdout après le signal de disponibilité.
        enfant.stdout?.resume();
        resolve(p);
      }
    };
    const erreur = e => finir(e);
    const sortieProcessus = (code, signal) =>
      finir(new Error('Faux Google arrêté avant disponibilité (' + (signal || code) + ').'));
    const lire = chunk => {
      sortie = (sortie + String(chunk)).slice(-8192);
      const m = sortie.match(/faux Google prêt sur (\d+)(?:\r?\n)/);
      if (!m) return;
      const p = Number(m[1]);
      if (p < 1 || p > 65535 || (port !== undefined && p !== port))
        return finir(new Error('Port inattendu du faux Google : ' + p));
      finir(null, p);
    };
    const timer = setTimeout(() => finir(new Error('Faux Google : délai de démarrage dépassé.')), delai);
    enfant.once('error', erreur);
    enfant.once('exit', sortieProcessus);
    enfant.once('close', sortieProcessus);
    enfant.stdout?.on('data', lire);
    if (enfant.exitCode !== null || enfant.signalCode !== null)
      sortieProcessus(enfant.exitCode, enfant.signalCode);
  });
}
