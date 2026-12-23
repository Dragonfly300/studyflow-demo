STUDYFLOW 3.0 — MISE À JOUR AVEC COMPTES ET SYNCHRONISATION SUPABASE

CONTENU
- index.html : interface de l’application
- app.js : tâches, examens, focus, stockage local, authentification et synchronisation
- styles.css : apparence
- supabase-config.js : emplacement des deux valeurs publiques Supabase
- service-worker.js : cache PWA version 3
- manifest.webmanifest et dossier icons : installation mobile

AVANT LA PUBLICATION
1. Décompresse studyflow-v3.zip sur ton ordinateur.
2. Ouvre supabase-config.js avec un éditeur de texte.
3. Remplace COLLER_ICI_LE_PROJECT_URL par le Project URL Supabase.
4. Remplace COLLER_ICI_LA_PUBLISHABLE_KEY par la Publishable key Supabase.
5. Enregistre le fichier.
6. Téléverse le contenu du dossier à la racine du dépôt GitHub Pages, en remplaçant les anciens fichiers.

SÉCURITÉ
- Seules l’URL du projet et la Publishable key sont prévues dans le navigateur.
- Ne mets JAMAIS de Secret key, service_role, mot de passe de base de données ou clé privée dans supabase-config.js ou GitHub.
- La table attendue est public.studyflow_user_data avec les politiques RLS déjà créées.
- N’ouvre pas les accès anon à cette table.

FONCTIONNEMENT
- Sans connexion : données locales dans ce navigateur.
- Première connexion : les anciennes données locales sont migrées vers le compte (fusion par identifiant si un espace cloud existe déjà).
- Avec un compte : sauvegarde cloud après les changements et vérification des mises à jour sur les autres appareils environ toutes les 30 secondes / au retour sur l’application.
- Déconnexion : les données du compte restent dans son espace local propre et ne sont pas montrées à l’utilisateur déconnecté.

LIMITES DE LA BÊTA
- La synchronisation est une synchronisation du document JSON entier, avec une politique simple de dernière sauvegarde. Évite de modifier le même élément simultanément sur plusieurs appareils.
- La confirmation d’adresse e-mail dépend du réglage Supabase et du service e-mail de ton projet. Pour les tests, vérifie que l’e-mail de confirmation est bien reçu.
- Teste d’abord avec un compte de test et des données fictives.
