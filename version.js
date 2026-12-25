// Recharge la page si une version plus récente est en ligne : à l'ouverture (copie gardée
// par le navigateur) et quand on revient sur un onglet resté ouvert.
(() => {
  const verifier = async () => {
    try {
      const r = await fetch(location.pathname, {method: 'HEAD', cache: 'no-cache'});
      const enLigne = r.ok && r.headers.get('last-modified');
      if (!enLigne || new Date(enLigne) - new Date(document.lastModified) < 2000) return;
      if (sessionStorage.getItem('version') === enLigne) return; // déjà tenté : pas de boucle
      sessionStorage.setItem('version', enLigne);
      location.reload();
    } catch (e) { /* hors ligne : on garde la page affichée */ }
  };
  verifier();
  addEventListener('pageshow', e => { if (e.persisted) verifier(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) verifier(); });
})();
