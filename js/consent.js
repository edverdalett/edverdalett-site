/* Consentimiento y medición de edverdalett.com
   - Nada de Google ni Clarity se carga antes de que la persona acepte.
   - ad_personalization queda SIEMPRE denegado: sitio de bienestar, sin remarketing.
   - Los eventos nunca llevan texto, solo ubicación, formato o número de pregunta. */
(function(){
  var GTM_ID = 'GTM-XXXXXXX'; // TODO: reemplazar con el ID real del contenedor
  var KEY = 'ev_consent';
  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied',
    ad_personalization: 'denied', functionality_storage: 'denied',
    personalization_storage: 'denied', security_storage: 'granted'
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', false);

  function read(){ try { return localStorage.getItem(KEY); } catch(e){ return null; } }
  function save(v){ try { localStorage.setItem(KEY, v); } catch(e){} }

  var loaded = false;
  function loadGTM(){
    if (loaded || !/^GTM-[A-Z0-9]+$/.test(GTM_ID) || GTM_ID === 'GTM-XXXXXXX') return;
    loaded = true;
    dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }
  function grant(){
    gtag('consent', 'update', {
      analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted',
      ad_personalization: 'denied'
    });
    dataLayer.push({event: 'consent_granted'});
    loadGTM();
  }
  function wipe(){
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function(c){
      var n = c.split('=')[0].trim();
      if (/^(_ga|_gid|_gcl|_clck|_clsk|_uet|CLID|MUID)/.test(n)) {
        ['', '; domain=' + host, '; domain=.' + host].forEach(function(d){
          document.cookie = n + '=; Max-Age=0; path=/' + d;
        });
      }
    });
  }
  function deny(){
    gtag('consent', 'update', {
      analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    wipe();
  }
  window.evConsent = { granted: function(){ return read() === 'granted'; } };

  if (read() === 'granted') grant();

  function banner(){
    var old = document.getElementById('cookies'); if (old) old.remove();
    var b = document.createElement('div');
    b.id = 'cookies'; b.className = 'cookies'; b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Aviso de cookies');
    b.innerHTML =
      '<p>Uso cookies para saber cuántas personas visitan esta página y qué anuncios funcionan. ' +
      'Nunca registro lo que escribes ni nada sobre tu salud. ' +
      '<a href="privacidad.html#cookies">Más detalles</a>.</p>' +
      '<div class="cookies-actions">' +
      '<button type="button" class="btn btn-sm" data-c="granted">Aceptar</button>' +
      '<button type="button" class="btn btn-sm" data-c="denied">Rechazar</button>' +
      '</div>';
    b.addEventListener('click', function(e){
      var v = e.target.getAttribute && e.target.getAttribute('data-c'); if (!v) return;
      var prev = read(); save(v);
      if (v === 'granted') grant(); else if (prev === 'granted') deny();
      b.remove();
    });
    document.body.appendChild(b);
  }

  // Medición: solo se registra si ya hay consentimiento (nada queda en cola para después).
  function track(obj){ if (read() === 'granted') dataLayer.push(obj); }

  document.addEventListener('DOMContentLoaded', function(){
    if (!read()) banner();
    document.querySelectorAll('[data-cookies]').forEach(function(el){
      el.addEventListener('click', function(e){ e.preventDefault(); banner(); });
    });
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href');
      if (h.indexOf('wa.me/') > -1) {
        track({event: 'click_whatsapp', ubicacion: a.getAttribute('data-ubicacion') || 'otro'});
      } else if (h.indexOf('amazon.') > -1) {
        track({event: 'click_amazon', formato: a.getAttribute('data-formato') || 'otro'});
      }
    });
    document.querySelectorAll('.faq details').forEach(function(d, i){
      d.addEventListener('toggle', function(){
        if (d.open) track({event: 'faq_open', pregunta_num: i + 1});
      });
    });
  });
})();
