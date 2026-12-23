STUDYFLOW — CORRECTIF DE NAVIGATION + APERÇU PREMIUM
===================================================

Ce correctif :
- remplace les écouteurs de navigation attachés un par un par une navigation déléguée,
  plus robuste pour les boutons du menu latéral, du menu mobile et les liens internes ;
- conserve les fonctionnalités existantes de StudyFlow ;
- charge correctement le module d'aperçu Premium ;
- remplace le cache uniquement-cache-first par une stratégie réseau d'abord pour
  index.html, app.js, styles.css et les fichiers de configuration, afin d'éviter
  de servir un mélange de versions anciennes et nouvelles.

INSTALLATION
------------
1. Télécharge et décompresse cette archive.
2. Ouvre ton dépôt GitHub studyflow-demo.
3. Ajoute/remplace à la racine ces quatre fichiers :
   - index.html
   - app.js
   - service-worker.js
   - premium-preview.js
4. Fais un seul commit, par exemple :
   StudyFlow hotfix: navigation and cache refresh
5. Ne modifie PAS supabase-config.js, les tables Supabase, manifest.webmanifest,
   styles.css ni les icônes.
6. Attends la fin du déploiement GitHub Pages.
7. Sur le téléphone, ferme StudyFlow complètement. Ouvre ensuite l'URL du site
   dans le navigateur et recharge la page. Le service worker v4-hotfix téléchargera
   les fichiers actualisés et supprimera les anciens caches StudyFlow.
8. Réouvre l'application installée. Si l'ancienne version apparaît encore, supprime
   le raccourci PWA, ouvre l'URL dans Chrome/Safari et ajoute-la de nouveau à l'écran
   d'accueil après vérification. Ne vide pas les données du site : cela pourrait
   effacer les données locales non synchronisées.

TESTS
-----
- Les cinq boutons de navigation changent de page.
- « Tout voir » ouvre la page des tâches.
- Les boutons d'ajout ouvrent les formulaires.
- Les quatre aperçus Premium ouvrent et ferment leur fenêtre.
- Connexion Supabase, tâches, examens et sauvegarde restent opérationnels.

SÉCURITÉ
--------
Le correctif ne change ni les clés Supabase ni les règles RLS. Ne publie jamais
une clé secrète/service_role ou un mot de passe.
