/* Pop-up de capture d'email des articles du blog.
   Un bouton la déclenche avec data-lead="ressource" ou data-lead="roadmap".
   Les deux formulaires sont déclarés en HTML statique dans /blog/formulaires.html,
   sans quoi Netlify ne les détecte pas au déploiement.

   Réglages du bouton :
     data-lead            ressource | roadmap | diagnostic-recrutement | cycle-de-vie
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
    ],
    // Diagnostic « La Séquence » (article qui-recruter-en-premier-start-up).
    // Les valeurs commencent par la lettre de la réponse : le barème est dans la note Attio de l'article.
    'diagnostic-recrutement': [
      { nom: 'q1_stade', label: '1. Où en êtes-vous aujourd’hui ?', type: 'select', options: [
        'A. Pas encore de MVP ni de clients payants : je teste mon marché',
        'B. Un MVP et quelques premiers clients, rien de récurrent ni de prévisible',
        'C. Du revenu récurrent qui grandit, mais pas encore rentable',
        'D. Un revenu solide et croissant, nous passons à l’échelle'] },
      { nom: 'q2_goulot', label: '2. Si vous pouviez débloquer une seule chose demain matin, ce serait laquelle ?', type: 'select', options: [
        'A. Avoir un produit qui tient vraiment sa promesse, ou tenir la dette technique',
        'B. Trouver plus de clients, vendre plus',
        'C. Arrêter de tout faire moi-même : le chaos interne me freine',
        'D. Sécuriser du cash ou structurer une levée',
        'E. Me débarrasser des tâches administratives'] },
      { nom: 'q3_temps', label: '3. Sur quoi partent la plupart de vos journées en ce moment ?', type: 'select', options: [
        'A. Je construis le produit, je code',
        'B. Je vends, je prospecte, je fais des démos',
        'C. Je coordonne, j’éteins des feux, je gère les imprévus',
        'D. Facturation, support, relances, paperasse',
        'E. Je cours après des financements ou des investisseurs'] },
      { nom: 'q4_equipe', label: '4. Combien êtes-vous dans l’équipe ?', type: 'select', options: [
        'A. Seul, ou à deux', 'B. 3 à 8', 'C. 9 à 20', 'D. Plus de 20'] },
      { nom: 'q5_symptome', label: '5. Lequel de ces symptômes vous parle le plus ?', type: 'select', options: [
        'A. Des choses tombent entre les mailles, il n’y a pas de process',
        'B. On sait quoi faire, mais on manque de bras',
        'C. On ne sait pas quoi prioriser, tout semble urgent',
        'D. Le produit casse, les clients remontent des bugs',
        'E. On ne signe pas assez, ou les clients ne reviennent pas'] },
      { nom: 'q6_format', label: '6. Qu’est-ce qui vous arrange, maintenant ?', type: 'select', options: [
        'A. Je ne peux pas encore financer un recrutement',
        'B. Je peux financer un freelance ou un temps partiel senior',
        'C. Je peux recruter un temps plein'] },
      { nom: 'q7_trajectoire', label: '7. Quel est le plan pour les 12 prochains mois ?', type: 'select', options: [
        'A. Lever des fonds',
        'B. Atteindre la rentabilité en autofinancement',
        'C. Grandir vite, quitte à consommer du cash',
        'D. Stabiliser et consolider l’existant'] },
      { nom: 'situation', label: 'En une phrase, la situation qui vous a poussé à faire ce diagnostic', type: 'textarea', requis: true },
      { nom: 'entreprise', label: 'Nom de l’entreprise ou site (facultatif)' }
    ],
    // Carte du cycle de vie (article relancer-automatiquement-lead-selon-son-etape-attio).
    // Amaury renvoie la carte à la main, ou propose un appel si la description ne suffit pas.
    'cycle-de-vie': [
      { nom: 'parcours', label: 'Votre activité et votre parcours client', type: 'textarea', requis: true,
        placeholder: 'Votre entreprise, vos clients (B2B, B2C), ce que vous vendez (un produit, un service, plusieurs), vos campagnes, et les étapes entre le premier contact et l’achat.' },
      { nom: 'disponibilites', label: 'Vos disponibilités dans les 15 prochains jours (facultatif, seulement si vous préférez nous l’expliquer de vive voix)', type: 'textarea' }
    ]
  };

  var MERCI = {
    ressource: 'Merci, c’est noté. Vous recevrez la ressource par email.',
    roadmap: 'Merci, c’est noté. Vous recevrez votre roadmap par email.',
    'diagnostic-recrutement': 'Merci, c’est noté. Vous recevrez votre diagnostic par email.',
    'cycle-de-vie': 'Merci, c’est noté. Vous recevrez la carte de votre cycle de vie par email, ou un message pour caler un échange si nous avons besoin de précisions.'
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
      input = el('textarea', { name: c.nom, rows: '3', style: 'min-height:96px', required: c.requis ? '' : null, placeholder: c.placeholder || null });
    } else {
      input = el('input', { type: 'text', name: c.nom, required: c.requis ? '' : null });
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
    email.appendChild(el('span', {}, type === 'ressource' ? 'Votre email' : 'Email professionnel'));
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
