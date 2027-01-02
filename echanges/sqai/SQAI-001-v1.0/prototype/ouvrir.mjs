// Page relais : Android n'ouvre une appli que juste après un clic. Ici le changement de page se fait sans clic, pour rester dans le navigateur.
// L'adresse passe par la mémoire de l'appareil, jamais par l'adresse de cette page, et n'est lue qu'une fois.
const u = localStorage.getItem('sqai-ouvrir'); localStorage.removeItem('sqai-ouvrir');
if (/^https:\/\//.test(u || '')) { const l = document.getElementById('lien'); l.href = u; l.rel = 'noopener noreferrer'; setTimeout(() => location.replace(u), 300); setTimeout(() => { l.hidden = false; }, 3000); } else location.replace('/');
