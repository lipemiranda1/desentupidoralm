/* Grupo LM — origem do lead (UTMs) + conversão do Google Ads + WhatsApp pré-preenchido.
   - Guarda utm_source/medium/campaign/term/content e gclid da chegada (sessão).
   - Acrescenta "[Origem: ...]" em toda mensagem de WhatsApp, para o Helena CRM identificar a campanha.
   - Dispara a conversão "TESTE WHATSAPP" (AW-16826432513) e o evento no dataLayer (GTM-TR642CZ2). */
(function () {
  var WHATS = '5531983418799';
  var CHAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  var origem = {};
  try { origem = JSON.parse(sessionStorage.getItem('lm_origem') || '{}'); } catch (e) { origem = {}; }
  var params = new URLSearchParams(window.location.search);
  var chegou = false;
  CHAVES.forEach(function (k) { if (params.get(k)) { origem[k] = params.get(k); chegou = true; } });
  if (chegou) { try { sessionStorage.setItem('lm_origem', JSON.stringify(origem)); } catch (e) {} }

  window.lmOrigemTexto = function () {
    if (!origem.utm_source && !origem.gclid) return '';
    var fonte = (!origem.utm_source || origem.utm_source === 'google') ? 'Google Ads' : origem.utm_source;
    var partes = [fonte];
    if (origem.utm_campaign) partes.push(origem.utm_campaign);
    if (origem.utm_term) partes.push('termo: ' + origem.utm_term);
    partes.push('pág: ' + (window.location.pathname.replace(/^\//, '') || 'inicio'));
    return '\n\n[Origem: ' + partes.join(' | ') + ']';
  };

  window.lmConversao = function (servico) {
    try {
      if (typeof gtag === 'function') {
        gtag('event', 'conversion', { 'send_to': 'AW-16826432513/Mgt8COuRhKAaEIH4u9c-', 'value': 1.0, 'currency': 'BRL' });
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ 'event': 'whatsapp_lead', 'servico': servico || 'geral',
        'utm_campaign': origem.utm_campaign || '', 'utm_term': origem.utm_term || '' });
    } catch (e) {}
  };

  window.lmWhats = function (mensagem, servico) {
    window.lmConversao(servico);
    window.open('https://wa.me/' + WHATS + '?text=' + encodeURIComponent(mensagem + window.lmOrigemTexto()), '_blank');
  };

  // Links diretos de WhatsApp: acrescenta a origem na mensagem e conta a conversão
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
    if (!a) return;
    try {
      var url = new URL(a.href);
      var texto = url.searchParams.get('text') || 'Olá! Vim pelo site e gostaria de um orçamento.';
      if (texto.indexOf('[Origem:') === -1) {
        a.href = url.origin + url.pathname + '?text=' + encodeURIComponent(texto + window.lmOrigemTexto());
      }
    } catch (err) {}
    window.lmConversao(a.getAttribute('data-servico') || 'link');
  }, true);
})();
