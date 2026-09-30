/* Google Analytics 4 + bandeau de consentement (Consent Mode v2).
   Rien n'est chargé chez Google tant que le visiteur n'a pas accepté.
   Le choix est gardé 6 mois dans localStorage. */
(function () {
  var GA_ID = 'G-XMC0QG7914';
  var CLE = 'adas-cookies';
  var DUREE = 1000 * 60 * 60 * 24 * 182;

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });

  function lire() {
    try {
      var v = JSON.parse(localStorage.getItem(CLE));
      if (v && (v.choix === 'oui' || v.choix === 'non') && Date.now() - v.date < DUREE) return v.choix;
    } catch (e) {}
    return null;
  }

  function ecrire(choix) {
    try { localStorage.setItem(CLE, JSON.stringify({ choix: choix, date: Date.now() })); } catch (e) {}
  }

  var charge = false;
  function charger() {
    if (charge) return;
    charge = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  function retirerCookiesGA() {
    var hote = location.hostname.split('.');
    var domaines = [location.hostname, '.' + location.hostname];
    if (hote.length > 2) domaines.push('.' + hote.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var nom = c.split('=')[0].trim();
      if (nom === '_ga' || nom.indexOf('_ga_') === 0) {
        domaines.forEach(function (d) {
          document.cookie = nom + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d;
        });
        document.cookie = nom + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      }
    });
  }

  function decider(choix) {
    ecrire(choix);
    var b = document.getElementById('bandeau-cookies');
    if (b) b.remove();
    if (choix === 'oui') {
      charger();
    } else {
      gtag('consent', 'update', { analytics_storage: 'denied' });
      retirerCookiesGA();
      if (charge) location.reload();
    }
  }

  function bandeau() {
    if (document.getElementById('bandeau-cookies')) return;
    var b = document.createElement('div');
    b.id = 'bandeau-cookies';
    b.className = 'cookies';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Cookies');
    b.innerHTML =
      '<p>Ce site utilise Google Analytics pour mesurer sa fréquentation. ' +
      'Aucun cookie n’est déposé sans votre accord. ' +
      '<a href="/mentions-legales.html#cookies">En savoir plus</a></p>' +
      '<div class="cookies__actions">' +
      '<button type="button" class="btn btn--ligne" data-choix="non">Refuser</button>' +
      '<button type="button" class="btn" data-choix="oui">Accepter</button>' +
      '</div>';
    b.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-choix');
      if (c) decider(c);
    });
    document.body.appendChild(b);
  }

  function lienGerer() {
    var bas = document.querySelector('.pied__bas');
    if (!bas) return;
    var a = document.createElement('a');
    a.href = '#cookies';
    a.textContent = 'Cookies';
    a.addEventListener('click', function (e) { e.preventDefault(); bandeau(); });
    var sep = document.createElement('span');
    sep.appendChild(a);
    bas.appendChild(sep);
  }

  function init() {
    lienGerer();
    var choix = lire();
    if (choix === 'oui') charger();
    else if (choix === null) bandeau();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
