(() => {
  'use strict';

  const APP_URL = 'https://dragonfly300.github.io/studyflow-demo/';
  const FEEDBACK_LIMIT_KEY = 'studyflow_feedback_last_sent_v1';
  const FEEDBACK_COOLDOWN_MS = 24 * 60 * 60 * 1000;

  const $ = (selector, root = document) => root.querySelector(selector);

  function addDialog(id, className, title, bodyHtml) {
    let dialog = document.getElementById(id);
    if (dialog) return dialog;

    dialog = document.createElement('dialog');
    dialog.id = id;
    dialog.className = className;
    dialog.setAttribute('aria-labelledby', `${id}-title`);
    dialog.innerHTML = `
      <div class="sf-final-dialog-inner">
        <div class="sf-final-dialog-head">
          <div>
            <p class="sf-final-eyebrow">STUDYFLOW · DÉMO</p>
            <h2 id="${id}-title">${title}</h2>
          </div>
          <button class="sf-final-close" type="button" aria-label="Fermer">×</button>
        </div>
        ${bodyHtml}
      </div>
    `;
    document.body.appendChild(dialog);

    const close = () => {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    };
    $('.sf-final-close', dialog).addEventListener('click', close);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) close();
    });
    return dialog;
  }

  function openDialog(dialog) {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function openTaskDialog() {
    const button = $('[data-action="open-task"]');
    if (button) button.click();
    else {
      const nav = $('[data-view="taches"]');
      if (nav) nav.click();
    }
  }

  function mountIntro(home) {
    if ($('#sfFinalWelcome', home)) return;

    const intro = document.createElement('section');
    intro.id = 'sfFinalWelcome';
    intro.className = 'sf-final-welcome';
    intro.setAttribute('aria-labelledby', 'sfFinalWelcomeTitle');
    intro.innerHTML = `
      <div class="sf-final-welcome-copy">
        <div class="sf-final-badges">
          <span class="sf-final-badge sf-final-badge-live"><i></i> Démo publique</span>
          <span class="sf-final-badge">Gratuite · Sans paiement</span>
        </div>
        <h2 id="sfFinalWelcomeTitle">Tes études, mieux organisées.</h2>
        <p>Rassemble tes devoirs, tes dates d’examen et tes sessions de concentration dans un espace simple. Essaie les fonctions principales librement, même sans créer de compte.</p>
        <div class="sf-final-actions">
          <button class="sf-final-primary" type="button" data-sf-action="new-task">＋ Ajouter ma première tâche</button>
          <button class="sf-final-secondary" type="button" data-sf-action="tour">Découvrir comment ça marche</button>
        </div>
        <p class="sf-final-microcopy">Sans compte, tes données restent sur cet appareil. Un compte permet de les synchroniser.</p>
      </div>
      <div class="sf-final-welcome-art" aria-hidden="true">
        <div class="sf-final-art-top"><span>MON ESPACE</span><span class="sf-final-art-dot">● ● ●</span></div>
        <div class="sf-final-art-title">Cette semaine</div>
        <div class="sf-final-art-stat"><strong>3</strong><span>petites étapes à accomplir</span></div>
        <div class="sf-final-art-progress"><span></span></div>
        <div class="sf-final-art-row"><b>✓</b><span>Relire mes notes</span><small>15 min</small></div>
        <div class="sf-final-art-row"><b class="sf-final-art-empty"></b><span>Préparer les exercices</span><small>30 min</small></div>
        <div class="sf-final-art-row"><b class="sf-final-art-empty"></b><span>Faire une pause focus</span><small>25 min</small></div>
        <div class="sf-final-art-note">Exemple visuel · Aucune donnée n’est enregistrée</div>
      </div>
    `;

    const welcomeRow = $('.welcome-row', home);
    if (welcomeRow) welcomeRow.insertAdjacentElement('afterend', intro);
    else home.prepend(intro);

    intro.addEventListener('click', (event) => {
      const action = event.target.closest('[data-sf-action]')?.dataset.sfAction;
      if (!action) return;
      if (action === 'new-task') openTaskDialog();
      if (action === 'tour') openDialog(createTourDialog());
    });
  }

  function createTourDialog() {
    const dialog = addDialog('sfFinalTourDialog', 'sf-final-dialog', 'Découvrir StudyFlow', `
      <p class="sf-final-dialog-lead">Tu peux essayer les fonctions principales sans paiement et sans créer de compte.</p>
      <div class="sf-final-tour-list">
        <div><span>1</span><section><strong>Note tes tâches</strong><p>Ajoute un devoir, une matière, une date et une priorité.</p></section></div>
        <div><span>2</span><section><strong>Prépare tes examens</strong><p>Enregistre les prochaines dates et les chapitres à revoir.</p></section></div>
        <div><span>3</span><section><strong>Lance une session focus</strong><p>Choisis 5, 15 ou 25 minutes pour travailler sur une chose à la fois.</p></section></div>
      </div>
      <div class="sf-final-dialog-note">Astuce : sans compte, les données restent dans le navigateur de cet appareil. Crée un compte uniquement si tu souhaites activer la synchronisation.</div>
      <div class="sf-final-dialog-actions">
        <button class="sf-final-primary" type="button" data-sf-tour-start>Commencer</button>
      </div>
    `);
    const start = $('[data-sf-tour-start]', dialog);
    if (start && !start.dataset.bound) {
      start.dataset.bound = '1';
      start.addEventListener('click', () => {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
        openTaskDialog();
      });
    }
    return dialog;
  }

  function mountSample(home) {
    if ($('#sfFinalSample', home)) return;

    const sample = document.createElement('section');
    sample.id = 'sfFinalSample';
    sample.className = 'sf-final-sample';
    sample.innerHTML = `
      <div class="sf-final-section-head">
        <div><p class="sf-final-eyebrow">APERÇU RAPIDE</p><h2>À quoi ressemble une semaine organisée ?</h2>
        <p>Un exemple fictif pour comprendre le fonctionnement, sans modifier tes propres tâches.</p></div>
        <span class="sf-final-sample-tag">Exemple</span>
      </div>
      <div class="sf-final-sample-grid">
        <article><span class="sf-final-sample-day">LUNDI</span><b>Mathématiques</b><p>Exercices 1 à 4</p><small>30 min · Priorité haute</small></article>
        <article><span class="sf-final-sample-day">MARDI</span><b>Histoire</b><p>Relire le chapitre 3</p><small>20 min · Priorité normale</small></article>
        <article><span class="sf-final-sample-day">JEUDI</span><b>Anglais</b><p>Réviser le vocabulaire</p><small>15 min · Priorité normale</small></article>
      </div>
      <p class="sf-final-sample-foot">Ces exemples sont uniquement illustratifs et ne sont pas ajoutés à ton compte.</p>
    `;
    const anchor = $('#sfFinalWelcome', home) || $('.welcome-row', home);
    if (anchor) anchor.insertAdjacentElement('afterend', sample);
  }

  function mountFeedback(home) {
    if ($('#sfFinalFeedback', home)) return;

    const feedback = document.createElement('section');
    feedback.id = 'sfFinalFeedback';
    feedback.className = 'sf-final-feedback';
    feedback.innerHTML = `
      <div>
        <p class="sf-final-eyebrow">AIDE-NOUS À L’AMÉLIORER</p>
        <h2>Ton avis compte.</h2>
        <p>StudyFlow est encore en version démo. Un retour rapide nous aidera à choisir les prochaines améliorations.</p>
      </div>
      <div class="sf-final-feedback-actions">
        <button class="sf-final-secondary" type="button" data-sf-action="feedback">Donner mon avis</button>
        <button class="sf-final-share" type="button" data-sf-action="share">Partager StudyFlow ↗</button>
      </div>
    `;

    const premium = $('.sf-premium-preview', home);
    const weekly = $('.weekly-panel', home);
    const anchor = premium || weekly || $('#sfFinalSample', home);
    if (anchor) anchor.insertAdjacentElement('afterend', feedback);
    else home.appendChild(feedback);

    feedback.addEventListener('click', (event) => {
      const action = event.target.closest('[data-sf-action]')?.dataset.sfAction;
      if (action === 'feedback') openDialog(createFeedbackDialog());
      if (action === 'share') shareStudyFlow();
    });
  }

  function createFeedbackDialog() {
    const dialog = addDialog('sfFinalFeedbackDialog', 'sf-final-dialog sf-final-feedback-dialog', 'Donner mon avis', `
      <p class="sf-final-dialog-lead">Quelques réponses anonymes suffisent. Ne saisis pas ton nom, ton adresse e-mail, ton mot de passe ni d’autre information personnelle.</p>
      <form id="sfFinalFeedbackForm" class="sf-final-feedback-form">
        <label for="sfFinalRating">Quelle note donnerais-tu à la démo ?</label>
        <select id="sfFinalRating" required>
          <option value="">Choisir une note</option>
          <option value="5">5 — J’adore</option>
          <option value="4">4 — Très bien</option>
          <option value="3">3 — Correct</option>
          <option value="2">2 — À améliorer</option>
          <option value="1">1 — Pas convaincu(e)</option>
        </select>
        <label for="sfFinalFavorite">Quelle partie t’intéresse le plus ?</label>
        <select id="sfFinalFavorite" required>
          <option value="">Choisir une fonctionnalité</option>
          <option value="tasks">Gestion des tâches</option>
          <option value="exams">Organisation des examens</option>
          <option value="focus">Mode focus</option>
          <option value="sync">Synchronisation entre appareils</option>
          <option value="premium">Fonctionnalités annoncées pour la suite</option>
        </select>
        <label for="sfFinalSuggestion">Qu’aimerais-tu voir amélioré ? <span>(facultatif, 350 caractères max.)</span></label>
        <textarea id="sfFinalSuggestion" rows="3" maxlength="350" placeholder="Ton idée ou ta remarque…"></textarea>
        <label class="sf-final-consent"><input id="sfFinalConsent" type="checkbox" required> J’accepte que cet avis soit enregistré pour améliorer StudyFlow. Je n’inclus aucune information personnelle.</label>
        <p class="sf-final-feedback-status" id="sfFinalFeedbackStatus" role="status" aria-live="polite"></p>
        <div class="sf-final-dialog-actions"><button class="sf-final-primary" type="submit">Envoyer mon avis</button></div>
      </form>
      <p class="sf-final-dialog-note">Aucun nom ni e-mail n’est demandé. Les avis sont accessibles uniquement à l’administrateur du projet.</p>
    `);

    const form = $('#sfFinalFeedbackForm', dialog);
    if (form && !form.dataset.bound) {
      form.dataset.bound = '1';
      form.addEventListener('submit', submitFeedback);
    }
    return dialog;
  }

  function feedbackStatus(message, isError = false) {
    const status = $('#sfFinalFeedbackStatus');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  }

  async function submitFeedback(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const submit = $('button[type="submit"]', form);
    const lastSent = Number(localStorage.getItem(FEEDBACK_LIMIT_KEY) || 0);

    if (Date.now() - lastSent < FEEDBACK_COOLDOWN_MS) {
      feedbackStatus('Merci ! Un avis a déjà été envoyé depuis ce navigateur récemment.', true);
      return;
    }

    const config = window.STUDYFLOW_SUPABASE_CONFIG;
    if (!config?.url || !config?.publishableKey || !window.supabase?.createClient) {
      feedbackStatus('Le formulaire est temporairement indisponible. Réessaie plus tard.', true);
      return;
    }

    const rating = Number($('#sfFinalRating', form).value);
    const favoriteFeature = $('#sfFinalFavorite', form).value;
    const suggestion = $('#sfFinalSuggestion', form).value.trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !favoriteFeature || !$('#sfFinalConsent', form).checked) {
      feedbackStatus('Complète les champs obligatoires et coche la case de consentement.', true);
      return;
    }

    submit.disabled = true;
    feedbackStatus('Envoi en cours…');

    try {
      const client = window.supabase.createClient(config.url.trim(), config.publishableKey.trim(), {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
          detectSessionInUrl: false,
          storageKey: 'studyflow-feedback-public'
        }
      });

      const { error } = await client.from('studyflow_feedback').insert({
        rating,
        favorite_feature: favoriteFeature,
        suggestion
      });

      if (error) throw error;

      localStorage.setItem(FEEDBACK_LIMIT_KEY, String(Date.now()));
      form.reset();
      feedbackStatus('Merci ! Ton avis a bien été envoyé.');
    } catch (error) {
      console.error('StudyFlow feedback submission failed:', error);
      feedbackStatus('Impossible d’envoyer ton avis pour le moment. Vérifie que la table de retours a été créée dans Supabase.', true);
    } finally {
      submit.disabled = false;
    }
  }

  async function shareStudyFlow() {
    const shareData = {
      title: 'StudyFlow — Organise tes études',
      text: 'Découvre StudyFlow, un espace simple pour organiser tes tâches, tes examens et tes sessions de concentration.',
      url: APP_URL
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(APP_URL);
        window.alert('Lien StudyFlow copié. Tu peux maintenant le partager.');
      } else {
        window.prompt('Copie le lien StudyFlow :', APP_URL);
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        window.prompt('Copie le lien StudyFlow :', APP_URL);
      }
    }
  }

  function mount() {
    const home = $('#view-accueil');
    if (!home) return;

    mountIntro(home);
    mountSample(home);
    mountFeedback(home);

    const metaDescription = $('meta[name="description"]');
    if (metaDescription) {
      metaDescription.content = 'StudyFlow est une démo gratuite pour organiser tes tâches, préparer tes examens et rester concentré.';
    }
    document.title = 'StudyFlow — Organise tes études';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
