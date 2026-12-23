(() => {
  'use strict';

  const FEATURES = [
    {
      id: 'smart-plan',
      icon: '✦',
      title: 'Planning intelligent',
      description: 'Répartis tes révisions sur plusieurs jours avec des suggestions de séances.',
      details: 'Un assistant de planification pourra proposer une répartition de tes tâches selon les dates d’examen, les priorités et le temps disponible. Tu garderas toujours le contrôle du planning.'
    },
    {
      id: 'deep-stats',
      icon: '↗',
      title: 'Statistiques avancées',
      description: 'Visualise ton temps de travail, tes habitudes et ta progression.',
      details: 'Un espace de statistiques plus complet est prévu : temps de concentration, historique des séances, tendances hebdomadaires et objectifs personnels.'
    },
    {
      id: 'flashcards',
      icon: '▤',
      title: 'Fiches de révision',
      description: 'Crée des cartes de mémorisation et révise à ton rythme.',
      details: 'Tu pourras créer tes propres cartes question/réponse, les classer par matière et les réviser avec un mode d’entraînement dédié.'
    },
    {
      id: 'templates',
      icon: '▦',
      title: 'Modèles de planning',
      description: 'Démarre avec des structures prêtes à adapter à tes objectifs.',
      details: 'Une bibliothèque de modèles pourra proposer des plannings de révision, des routines de semaine et des checklists personnalisables.'
    }
  ];

  const STYLE = `
    .sf-premium-preview{margin-top:20px;padding:22px;border:1px solid #e8e2f6;border-radius:18px;background:linear-gradient(135deg,#fbfaff 0%,#f2effb 100%);box-shadow:0 12px 35px rgba(54,45,91,.045)}
    .sf-premium-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:17px}
    .sf-premium-kicker{margin:0 0 7px;color:#887bb7;font-size:9px;font-weight:800;letter-spacing:1.45px;text-transform:uppercase}
    .sf-premium-title{margin:0;color:#28263a;font:800 21px/1.25 Manrope,'DM Sans',sans-serif;letter-spacing:-.5px}
    .sf-premium-intro{max-width:650px;margin:7px 0 0;color:#77718b;font-size:12px;line-height:1.6}
    .sf-premium-demo-badge{flex-shrink:0;display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border:1px solid #ded6f1;border-radius:999px;background:#fff;color:#6b5ba8;font-size:10px;font-weight:800;white-space:nowrap}
    .sf-premium-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    .sf-premium-card{min-width:0;display:flex;flex-direction:column;gap:10px;padding:16px;border:1px solid #e8e4f0;border-radius:15px;background:rgba(255,255,255,.88);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
    .sf-premium-card:hover{transform:translateY(-2px);border-color:#cfc4e9;box-shadow:0 9px 22px rgba(65,49,110,.07)}
    .sf-premium-card-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
    .sf-premium-icon{width:34px;height:34px;display:grid;place-items:center;border-radius:11px;background:#f0edfa;color:#7566b8;font-size:17px;font-weight:800}
    .sf-premium-lock{display:inline-flex;align-items:center;gap:5px;color:#81799a;font-size:10px;font-weight:800}
    .sf-premium-card h3{margin:0;color:#302b43;font:750 14px Manrope,'DM Sans',sans-serif}
    .sf-premium-card p{margin:0;color:#858096;font-size:11px;line-height:1.55}
    .sf-premium-open{align-self:flex-start;margin-top:auto;padding:8px 11px;border:1px solid #ded8ee;border-radius:9px;background:#f8f6fc;color:#625392;font-size:10px;font-weight:800;cursor:pointer}
    .sf-premium-open:hover{background:#eee9f8}
    .sf-premium-footnote{margin:13px 0 0;color:#89839a;font-size:10px;line-height:1.5}
    .sf-premium-dialog{width:min(92vw,440px);padding:0;border:1px solid #e8e2f2;border-radius:19px;background:#fff;color:#302b43;box-shadow:0 24px 80px rgba(27,20,54,.23)}
    .sf-premium-dialog::backdrop{background:rgba(29,24,48,.55);backdrop-filter:blur(3px)}
    .sf-premium-dialog-body{padding:24px}
    .sf-premium-dialog-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
    .sf-premium-dialog-label{display:inline-flex;align-items:center;gap:7px;color:#7566b8;font-size:10px;font-weight:900;letter-spacing:.8px;text-transform:uppercase}
    .sf-premium-dialog-close{width:31px;height:31px;border:0;border-radius:50%;background:#f2eff8;color:#756b8e;font-size:19px;cursor:pointer}
    .sf-premium-dialog h2{margin:0 0 9px;color:#302b43;font:800 21px Manrope,'DM Sans',sans-serif}
    .sf-premium-dialog p{margin:0;color:#777187;font-size:13px;line-height:1.65}
    .sf-premium-dialog-note{margin-top:16px;padding:12px 13px;border-radius:11px;background:#f6f3fc;color:#675c8c;font-size:11px;line-height:1.55}
    .sf-premium-dialog-actions{display:flex;justify-content:flex-end;margin-top:18px}
    .sf-premium-dialog-ok{padding:10px 15px;border:0;border-radius:10px;background:#7566b8;color:#fff;font-size:12px;font-weight:800;cursor:pointer}
    [data-theme="dark"] .sf-premium-preview{background:linear-gradient(135deg,#242238,#2d2942);border-color:#48415f}
    [data-theme="dark"] .sf-premium-title,[data-theme="dark"] .sf-premium-card h3,[data-theme="dark"] .sf-premium-dialog h2{color:#f4f0ff}
    [data-theme="dark"] .sf-premium-intro,[data-theme="dark"] .sf-premium-card p,[data-theme="dark"] .sf-premium-footnote,[data-theme="dark"] .sf-premium-dialog p{color:#c0bad1}
    [data-theme="dark"] .sf-premium-card{background:#302c46;border-color:#4a435f}
    [data-theme="dark"] .sf-premium-demo-badge{background:#302c46;border-color:#595071;color:#d3c9f5}
    [data-theme="dark"] .sf-premium-lock{color:#c5bddc}
    [data-theme="dark"] .sf-premium-open{background:#3d3658;border-color:#5c527f;color:#e0d8ff}
    [data-theme="dark"] .sf-premium-dialog{background:#28253b;border-color:#4a435f;color:#f4f0ff}
    [data-theme="dark"] .sf-premium-dialog-close{background:#403a59;color:#e7e0f9}
    [data-theme="dark"] .sf-premium-dialog-note{background:#36314d;color:#d4c9f3}
    @media(max-width:760px){.sf-premium-preview{padding:17px}.sf-premium-head{display:block}.sf-premium-demo-badge{margin-top:12px}.sf-premium-grid{grid-template-columns:1fr}.sf-premium-title{font-size:19px}}
    @media(prefers-reduced-motion:reduce){.sf-premium-card{transition:none}.sf-premium-card:hover{transform:none}}
  `;

  function addStyles() {
    if (document.getElementById('sf-premium-preview-styles')) return;
    const style = document.createElement('style');
    style.id = 'sf-premium-preview-styles';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  function createDialog() {
    let dialog = document.getElementById('sfPremiumDialog');
    if (dialog) return dialog;

    dialog = document.createElement('dialog');
    dialog.id = 'sfPremiumDialog';
    dialog.className = 'sf-premium-dialog';
    dialog.setAttribute('aria-labelledby', 'sfPremiumDialogTitle');
    dialog.innerHTML = `
      <div class="sf-premium-dialog-body">
        <div class="sf-premium-dialog-top">
          <span class="sf-premium-dialog-label">🔒 Aperçu de la version finale</span>
          <button class="sf-premium-dialog-close" type="button" aria-label="Fermer">×</button>
        </div>
        <h2 id="sfPremiumDialogTitle">Fonctionnalité à venir</h2>
        <p id="sfPremiumDialogDescription"></p>
        <div class="sf-premium-dialog-note">Cette fonction est volontairement verrouillée dans la démo. Aucun achat ni abonnement n’est proposé pour le moment.</div>
        <div class="sf-premium-dialog-actions"><button class="sf-premium-dialog-ok" type="button">J’ai compris</button></div>
      </div>`;

    document.body.appendChild(dialog);
    const close = () => dialog.close();
    dialog.querySelector('.sf-premium-dialog-close').addEventListener('click', close);
    dialog.querySelector('.sf-premium-dialog-ok').addEventListener('click', close);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) close();
    });
    return dialog;
  }

  function openFeature(feature) {
    const dialog = createDialog();
    dialog.querySelector('#sfPremiumDialogTitle').textContent = feature.title;
    dialog.querySelector('#sfPremiumDialogDescription').textContent = feature.details;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function mount() {
    const home = document.getElementById('view-accueil');
    if (!home || home.querySelector('.sf-premium-preview')) return;

    const anchor = home.querySelector('.weekly-panel') || home.lastElementChild;
    if (!anchor) return;

    addStyles();

    const section = document.createElement('section');
    section.className = 'sf-premium-preview';
    section.setAttribute('aria-labelledby', 'sfPremiumHeading');
    section.innerHTML = `
      <div class="sf-premium-head">
        <div>
          <p class="sf-premium-kicker">Ce qui arrive ensuite</p>
          <h2 class="sf-premium-title" id="sfPremiumHeading">Découvre le futur de StudyFlow</h2>
          <p class="sf-premium-intro">De nouveaux outils sont en préparation pour t’aider à organiser tes révisions plus facilement. Voici un aperçu des fonctionnalités prévues pour la version finale.</p>
        </div>
        <span class="sf-premium-demo-badge">🔒 Aperçu démo</span>
      </div>
      <div class="sf-premium-grid">
        ${FEATURES.map((feature) => `
          <article class="sf-premium-card">
            <div class="sf-premium-card-top">
              <span class="sf-premium-icon" aria-hidden="true">${feature.icon}</span>
              <span class="sf-premium-lock">🔒 Verrouillé</span>
            </div>
            <h3>${feature.title}</h3>
            <p>${feature.description}</p>
            <button class="sf-premium-open" type="button" data-premium-feature="${feature.id}" aria-label="Voir l’aperçu : ${feature.title}">Voir l’aperçu</button>
          </article>`).join('')}
      </div>
      <p class="sf-premium-footnote">Les fonctions présentées sont des aperçus : elles ne sont pas encore actives dans cette version de démonstration.</p>
    `;

    anchor.insertAdjacentElement('afterend', section);
    section.addEventListener('click', (event) => {
      const button = event.target.closest('[data-premium-feature]');
      if (!button) return;
      const feature = FEATURES.find((item) => item.id === button.dataset.premiumFeature);
      if (feature) openFeature(feature);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
