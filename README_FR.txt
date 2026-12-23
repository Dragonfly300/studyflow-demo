STUDYFLOW — AJOUT « APERÇU PREMIUM » POUR LA DÉMO
==================================================

Ce module ajoute à l'accueil quatre cartes de fonctionnalités futures, verrouillées dans la démo :
- Planning intelligent
- Statistiques avancées
- Fiches de révision
- Modèles de planning

Un clic sur « Voir l'aperçu » ouvre une fenêtre expliquant la fonction. Aucun paiement, aucune collecte d'adresse e-mail et aucun déverrouillage n'est activé.

IMPORTANT
---------
Cette modification est une présentation visuelle. Les cartes ne constituent pas une protection de fonctionnalités ni un système d'abonnement. Les fonctions réelles devront être développées et, si elles sont payantes, leurs droits d'accès devront être contrôlés côté serveur avant le lancement commercial.

INSTALLATION SUR LE DÉPÔT GITHUB EXISTANT
----------------------------------------
1. Télécharge et extrais l'archive.
2. Dans ton dépôt GitHub studyflow-demo, clique sur Add file > Upload files.
3. Ajoute premium-preview.js à la racine du dépôt.
4. Remplace service-worker.js par celui fourni dans cette archive.
5. Ouvre index.html dans GitHub, puis clique sur Edit (icône crayon).
6. Repère les deux dernières balises script, actuellement proches de la fin :

   <script src="./app.js" defer></script>

7. Ajoute juste après cette ligne :

   <script src="./premium-preview.js" defer></script>

8. Enregistre avec Commit changes.
9. Attends le déploiement GitHub Pages, puis ferme complètement StudyFlow sur le téléphone et rouvre le site.
10. Si l'ancienne version reste affichée, recharge le site. Le service worker fourni utilise un nouveau nom de cache pour forcer la mise à jour des ressources.

CONSEIL
-------
Ne modifie pas supabase-config.js et ne remplace pas la configuration Supabase. Ne partage jamais de clé secrète ou service_role.

Après publication, vérifie :
- que la section « Découvre le futur de StudyFlow » apparaît sous le tableau de bord ;
- que les quatre cartes s'affichent sur mobile et ordinateur ;
- que « Voir l'aperçu » ouvre une fenêtre ;
- que le bouton « J'ai compris » ferme cette fenêtre ;
- que les tâches, examens, compte et synchronisation fonctionnent toujours.
