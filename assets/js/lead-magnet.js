/* Pop-up de capture d'email des articles du blog.
   Un bouton la déclenche avec data-lead="ressource" ou data-lead="roadmap".
   Les deux formulaires sont déclarés en HTML statique dans /blog/formulaires.html,
   sans quoi Netlify ne les détecte pas au déploiement.

   Réglages du bouton :
     data-lead            ressource | roadmap
     data-lead-titre      titre de la pop-up (par défaut : le texte du bouton)
     data-lead-intro      phrase sous le titre (facultatif)
     data-lead-ressource  nom du fichier demandé (ressource seulement)

   Le bouton est un lien : sans JavaScript, il mène à son href (ex. /rdv). */
(function () {
  if (!window.HTMLDialogElement) return;

  var CONSENTEMENT = 'Votre email sert à vous envoyer ce que vous avez demandé. Nous pourrons aussi vous écrire si une autre de nos ressources peut vous intéresser. Vous pouvez nous demander de ne plus le faire à tout moment.';

  var ROLES = ['Dirigeant', 'COO', 'CFO', 'CTO', 'Autre'];

  var CHAMPS = {
    ressource: [],
    roadmap: [
      { nom: 'role', label: 'Votre rôle', type: 'select', options: ROLES },
      { nom: 'secteur', label: 'Secteur d’activité' },
      { nom: 'taille', label: 'Taille de l’entreprise' },
      { nom: 'outils', label: 'Les outils que vous utilisez aujourd’hui (tableurs, CRM, outils métiers)', type: 'textarea' },
      { nom: 'suivi', label: 'Ce que vous suivez aujourd’hui, et comment', type: 'textarea' },
      { nom: 'souhait', label: 'Ce que vous aimeriez voir et ne voyez pas', type: 'textarea' },
      { nom: 'hesitation', label: 'Ce qui vous fait hésiter à passer à l’étape suivante', type: 'textarea' }
    ]
  };

  var MERCI = {
    ressource: 'Merci, c’est noté. Vous recevrez la ressource par email.',
    roadmap: 'Merci, c’est noté. Vous recevrez votre roadmap par email.'
  };

  function el(tag, attrs, texte) {
    var n = document.createElement(tag);
    for (var k in attrs) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (texte) n.textContent = texte;
    return n;
  }

  function champ(c) {
    var label = el('label', { 'class': 'form-offre__champ' });
    label.appendChild(el('span', {}, c.label));
    var input;
    if (c.type === 'select') {
      input = el('select', { name: c.nom, required: '' });
      input.appendChild(el('option', { value: '' }, 'Choisir'));
      c.options.forEach(function (o) { input.appendChild(el('option', { value: o }, o)); });
    } else if (c.type === 'textarea') {
      input = el('textarea', { name: c.nom, rows: '3', style: 'min-height:96px' });
    } else {
      input = el('input', { type: 'text', name: c.nom });
    }
    label.appendChild(input);
    return label;
  }

  function construire(type, bouton) {
    var m = el('dialog', { 'class': 'modale', 'aria-labelledby': 'lead-titre' });
    var f = el('form', { 'class': 'form-offre', method: 'POST' });
    var fermer = el('button', { 'class': 'modale__fermer', type: 'button', 'aria-label': 'Fermer' });
    fermer.innerHTML = '&times;';
    f.appendChild(fermer);
    f.appendChild(el('h2', { id: 'lead-titre' }, bouton.getAttribute('data-lead-titre') || bouton.textContent.replace(/[→]/g, '').trim()));
    var intro = bouton.getAttribute('data-lead-intro');
    if (intro) f.appendChild(el('p', { 'class': 'modale__intro' }, intro));

    f.appendChild(el('input', { type: 'hidden', name: 'form-name', value: 'blog-' + type }));
    f.appendChild(el('input', { type: 'hidden', name: 'article', value: location.pathname }));
    if (type === 'ressource') f.appendChild(el('input', { type: 'hidden', name: 'ressource', value: bouton.getAttribute('data-lead-ressource') || '' }));
    var piege = el('p', { 'class': 'cachette' });
    var piegeLabel = el('label', {}, 'Ne pas remplir : ');
    piegeLabel.appendChild(el('input', { name: 'societe', tabindex: '-1', autocomplete: 'off' }));
    piege.appendChild(piegeLabel);
    f.appendChild(piege);

    var email = el('label', { 'class': 'form-offre__champ' });
    email.appendChild(el('span', {}, type === 'roadmap' ? 'Email professionnel' : 'Votre email'));
    email.appendChild(el('input', { type: 'email', name: 'email', placeholder: 'vous@entreprise.com', required: '', autocomplete: 'email' }));
    f.appendChild(email);
    CHAMPS[type].forEach(function (c) { f.appendChild(champ(c)); });

    var envoyer = el('button', { 'class': 'btn', type: 'submit' }, 'Envoyer');
    f.appendChild(envoyer);
    var note = el('p', { 'class': 'form-offre__note' }, CONSENTEMENT);
    f.appendChild(note);

    fermer.addEventListener('click', function () { m.close(); });
    m.addEventListener('click', function (e) { if (e.target === m) m.close(); });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      envoyer.disabled = true;
      envoyer.textContent = 'Envoi…';
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(f)).toString()
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        f.innerHTML = '';
        f.appendChild(fermer);
        f.appendChild(el('h2', {}, 'C’est envoyé.'));
        f.appendChild(el('p', { 'class': 'modale__intro' }, MERCI[type]));
        if (window.gtag) gtag('event', 'generate_lead', { lead_type: type, article: location.pathname });
      }).catch(function () {
        envoyer.disabled = false;
        envoyer.textContent = 'Envoyer';
        note.textContent = 'L’envoi n’a pas abouti. Réessayez, ou écrivez-nous à amaury.amal@ada-s.com.';
      });
    });

    m.appendChild(f);
    document.body.appendChild(m);
    return m;
  }

  document.querySelectorAll('[data-lead]').forEach(function (bouton) {
    var type = bouton.getAttribute('data-lead');
    if (!CHAMPS[type]) return;
    var m;
    bouton.addEventListener('click', function (e) {
      e.preventDefault();
      m = m || construire(type, bouton);
      m.showModal();
    });
  });
})();
