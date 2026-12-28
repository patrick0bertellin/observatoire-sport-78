/**
 * Reçoit les messages de la page « Votre avis » de l'Atlas et les envoie par e-mail.
 *
 * À installer sur script.google.com avec le compte Google qui doit recevoir les messages :
 * le programme écrit à ce compte, son adresse n'est donc écrite nulle part.
 * Déployer > Nouveau déploiement > Application Web,
 *   Exécuter en tant que : Moi ; Qui a accès : Tout le monde.
 * L'adresse obtenue (https://script.google.com/macros/s/…/exec) se met dans ENVOI, dans avis.html.
 */
const TYPES = ['Correction', 'Suggestion', 'Commentaire', 'Question'];

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    if (p.controle) return reponse(true); // champ caché, rempli seulement par les robots
    const ligne = (t, max) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, max);
    const message = String(p.message || '').trim().slice(0, 4000);
    const type = TYPES.indexOf(p.type) < 0 ? 'Commentaire' : p.type;
    const nom = ligne(p.nom, 120), page = ligne(p.page, 300), email = ligne(p.email, 190);
    if (!message) return reponse(false);
    // Un compte Gmail gratuit peut envoyer 100 e-mails par jour ainsi : on en garde 30 pour ses autres programmes.
    if (MailApp.getRemainingDailyQuota() <= 30) return reponse(false);
    const valide = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email);
    const envoi = {
      to: Session.getEffectiveUser().getEmail(),
      name: 'Atlas du sport en Yvelines',
      subject: '[Atlas] ' + type + (nom ? ' de ' + nom : ''),
      body: [
        message, '', '----------',
        'Type : ' + type,
        'Page : ' + (page || 'non précisée'),
        'Nom : ' + (nom || 'non précisé'),
        'E-mail pour répondre : ' + (email || 'non donné, pas de réponse attendue'),
        '', 'Message envoyé depuis la page « Votre avis » de l\'atlas. L\'identité de l\'expéditeur n\'est pas vérifiée.'
      ].join('\n')
    };
    if (valide) envoi.replyTo = email;
    MailApp.sendEmail(envoi);
    return reponse(true);
  } catch (err) {
    console.error(err);
    return reponse(false);
  }
}

function reponse(ok) {
  return ContentService.createTextOutput(JSON.stringify({ok: ok})).setMimeType(ContentService.MimeType.JSON);
}

/** À lancer une fois avec « Exécuter » : autorise l'envoi et envoie un message d'essai. */
function essai() {
  doPost({parameter: {type: 'Commentaire', message: 'Message d\'essai : le formulaire de l\'atlas peut vous écrire.', nom: 'Atlas'}});
}
