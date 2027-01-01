# Notifications iPhone gratuites

## Principe

Cette solution utilise un raccourci iPhone ou Mac. Elle vérifie régulièrement les inscriptions et envoie un SMS/iMessage lorsque une date atteint 8 joueurs, puis les seuils suivants : 12, 16, 20, 24, 28, 32, 36 et 40.

## Numéro configuré pour le test

`0695736708`

Il peut être remplacé ultérieurement en ajoutant la variable d’environnement Vercel :

`ADMIN_PHONE=0695736708`

## Endpoint

URL à interroger :

`https://padel-chu.vercel.app/api/notifications`

Le résultat contient :

- `adminPhone` : numéro configuré
- `alerts` : dates ayant au moins 8 joueurs
- `reachedThresholds` : seuils atteints
- `message` : texte prêt à envoyer
- `smsLink` : lien SMS/iMessage

## Raccourci iPhone recommandé

1. Ouvrir l’application **Raccourcis**.
2. Créer un nouveau raccourci nommé `Vérifier les inscriptions Padel`.
3. Ajouter : **Obtenir le contenu de l’URL** avec l’endpoint ci-dessus.
4. Ajouter : **Obtenir le dictionnaire depuis l’entrée**.
5. Ajouter : **Obtenir la valeur pour `alerts` dans le dictionnaire**.
6. Ajouter : **Répéter avec chaque élément**.
7. Dans la répétition :
   - obtenir `message` ;
   - envoyer un message au numéro `0695736708`.

## Automatisation

Dans l’app Raccourcis :

1. Onglet **Automatisation**.
2. **Nouvelle automatisation**.
3. Choisir **Heure de la journée**.
4. Planifier toutes les heures ou plusieurs fois par jour.
5. Désactiver « Demander avant d’exécuter ».
6. Choisir le raccourci créé précédemment.

Important : l’iPhone doit être allumé, connecté à Internet et autoriser les automations silencieuses. Ce fonctionnement n’est pas aussi garanti qu’un service SMS professionnel comme Twilio.

## Changement de numéro

Pour remplacer le numéro test :

1. Dans Vercel, ouvrir les variables d’environnement.
2. Ajouter ou modifier `ADMIN_PHONE` avec le nouveau numéro international au format `+33...`.
3. Redéployer.

Sans serveur SMS professionnel, cette solution reste dépendante du raccourci iPhone exécuté régulièrement.

## Anti-doublon

Une date n’est envoyée qu’une seule fois : dès que son nombre de joueurs atteint 8, l’endpoint mémorise la date dans les données Supabase sous `__sentNotifications`. Les vérifications suivantes ne renverront plus cette alerte pour la même date.
