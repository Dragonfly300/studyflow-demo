STUDYFLOW 2.0 — VERSION BÊTA
============================

NOUVEAUTÉS
- Thème clair, sombre ou selon les réglages de l'appareil.
- Statistiques d'activité sur les sept derniers jours (pour les tâches cochées après la mise à jour).
- Indication visuelle des tâches en retard.
- Export et import d'une sauvegarde JSON.
- Rappels par notifications du navigateur, sur autorisation explicite.
- Minuteur amélioré : le compte à rebours reste cohérent quand l'onglet passe en arrière-plan.
- Mise à jour du cache hors-ligne (service worker v2).

IMPORTANT — CONSERVATION DES DONNÉES
Cette version conserve la même clé de stockage local que la démo précédente pour reprendre les tâches et examens déjà enregistrés sur le même navigateur et la même adresse du site. Les données restent sur l'appareil, sans compte ni synchronisation cloud.
Avant toute mise à jour ou réinitialisation importante, télécharge une sauvegarde JSON dans Paramètres > Sauvegarde.

CONTENU
- index.html : structure de l'application
- styles.css : présentation et thème sombre
- app.js : tâches, examens, statistiques, sauvegarde, rappels et minuteur
- manifest.webmanifest : configuration PWA
- service-worker.js : cache hors-ligne et clics sur notifications
- icons/ : icônes de l'application

METTRE À JOUR UN DÉPÔT GITHUB PAGES EXISTANT
1. Télécharge et décompresse studyflow-v2.zip.
2. Ouvre le dossier décompressé contenant directement index.html, app.js, styles.css, etc.
3. Ouvre le dépôt GitHub existant de StudyFlow.
4. Clique sur Add file > Upload files.
5. Sélectionne le contenu du dossier décompressé : index.html, app.js, styles.css, manifest.webmanifest, service-worker.js et le dossier icons.
   Important : dépose les fichiers à la racine du dépôt. Ne crée pas un sous-dossier studyflow-v2 dans le dépôt.
6. Accepte le remplacement des fichiers existants, puis clique sur Commit changes.
7. Attends la fin du déploiement GitHub Pages.
8. Ouvre l'adresse habituelle de StudyFlow et actualise la page. Si l'ancienne version reste visible, ferme l'application, ouvre l'adresse dans Chrome/Safari, actualise une nouvelle fois et attends quelques instants que le service worker se mette à jour.

TEST CONSEILLÉ APRÈS MISE À JOUR
1. Vérifie que tes anciennes tâches et tes anciens examens sont toujours là.
2. Ajoute une tâche de test et coche-la : l'activité de la semaine doit augmenter.
3. Va dans Paramètres > Apparence et teste le thème sombre puis le thème clair.
4. Va dans Paramètres > Sauvegarde et exporte un fichier JSON.
5. Vérifie que tu peux sélectionner ce fichier pour le réimporter (confirme uniquement si tu souhaites remplacer les données actuelles par cette sauvegarde).
6. Les rappels sont facultatifs. Active-les uniquement si tu souhaites autoriser les notifications du navigateur.

LIMITES ET CONFIDENTIALITÉ
- StudyFlow 2.0 est une bêta de démonstration : aucun compte, aucun paiement, aucune publicité et aucun serveur de synchronisation.
- Les tâches, examens et préférences restent dans le stockage local de ce navigateur/appareil. Une suppression des données du navigateur peut les effacer.
- Les données déjà présentes dans la démo précédente sont reprises sur le même navigateur et la même URL grâce à la conservation de la clé locale.
- Les notifications sont vérifiées au lancement, lors du retour dans l'application et périodiquement lorsque la page reste ouverte. Ce ne sont pas des alarmes garanties lorsque l'application est totalement fermée ou que le navigateur limite son activité en arrière-plan.
- Le thème système suit les préférences de l'appareil lorsqu'il le permet.
- N'inscris pas d'informations sensibles ou confidentielles dans une application de démonstration.
