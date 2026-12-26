// Fenêtre « Aide » : bouton #baide du bandeau, fenêtre #aide de la page.
(() => {
  const bouton = document.getElementById('baide'), aide = document.getElementById('aide');
  bouton.addEventListener('click', () => { aide.showModal(); aide.querySelector('.corps').scrollTop = 0; });
  document.getElementById('aclose').addEventListener('click', () => aide.close());
  aide.addEventListener('click', e => { if (e.target === aide) aide.close(); }); // clic à côté de la fenêtre
})();
