/* Textes, questions et réponses des missions du laboratoire.
 *
 * Étape : { titre, texte, vue, question }. La question est de type
 *   choix    : { options: [[texte, juste, explication]], plusieurs? }
 *   nombre   : { reponse }
 *   texte    : { reponse } (comparaison sans casse ni espaces)
 *   message  : { message } (verdict et indices sur un message reçu)
 *   objectif : { atteint(evenement) } validé par une action dans la vue
 * `code` entre accents graves ; **gras** entre doubles astérisques. */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./moteurs.js'));
  else racine.MissionsLabo = fabrique(racine.MoteursLabo);
})(typeof self !== 'undefined' ? self : this, function (M) {
  'use strict';

  // --- Mission 2 : boîte de réception. suspect : explication, sinon null. -----
  const MESSAGES = [
    { hameconnage: true, contexte: 'Aucun colis n’est attendu.',
      zones: [
        ['expediteur', 'ColisPlume <service@colisplume-info.example>', 'Le site officiel est colisplume.example. `colisplume-info.example` est un autre domaine, que n’importe qui peut acheter.'],
        ['objet', 'Votre colis est bloqué : action requise', null],
        ['texte', 'Bonjour cher client,', 'La formule est vague : un vrai transporteur connaît le nom du destinataire.'],
        ['texte', 'Votre colis est en attente dans notre centre de tri.', null],
        ['texte', 'Payez 1,99 € dans les 24 heures, sinon il sera détruit.', 'L’urgence et la menace poussent à agir sans réfléchir. Le petit montant sert à obtenir le numéro de carte.'],
        ['lien', 'https://colisplume.example/suivi', 'Le texte du lien ment. La destination appartient à `suivi-paiement.example` : un domaine se lit par la fin.', 'https://colisplume.suivi-paiement.example/carte']
      ] },
    { hameconnage: false, contexte: 'Lina est élève au lycée des Acacias, dont le site est acacias.example.',
      zones: [
        ['expediteur', 'Vie scolaire <viescolaire@acacias.example>', null],
        ['objet', 'Réunion parents-professeurs de jeudi', null],
        ['texte', 'Bonjour Lina,', null],
        ['texte', 'La réunion aura lieu jeudi à 18 h dans le hall. Le plan des salles est sur le site du lycée.', null],
        ['lien', 'https://www.acacias.example/agenda', null, 'https://www.acacias.example/agenda']
      ],
      bilan: 'L’adresse et le lien appartiennent au domaine du lycée, le message est précis et ne demande aucune information.' },
    { hameconnage: true, contexte: 'Le message semble venir du service informatique du lycée.',
      zones: [
        ['expediteur', 'Service informatique Acacias <support.acacias@courrier-libre.example>', 'Le nom affiché se choisit librement. L’adresse, elle, n’est pas en `acacias.example`.'],
        ['objet', 'Boîte de réception pleine', null],
        ['texte', 'Votre boîte de réception a atteint sa limite.', null],
        ['texte', 'Confirmez votre identifiant et votre mot de passe pour la conserver.', 'Aucun service sérieux ne demande un mot de passe par message.'],
        ['texte', 'Sans réponse avant ce soir, votre compte sera supprimé.', 'Encore une menace avec un délai très court.'],
        ['lien', 'https://acacias.example/messagerie', 'La destination commence par `acacias.example`, mais le domaine est `verif-compte.example`, à la fin.', 'https://acacias.example.verif-compte.example/connexion']
      ] },
    { hameconnage: false, contexte: 'Lina a un compte à la Banque du Val, dont le site est banqueduval.example.',
      zones: [
        ['expediteur', 'Banque du Val <releves@banqueduval.example>', null],
        ['objet', 'Votre relevé de décembre est disponible', null],
        ['texte', 'Bonjour Lina Morel,', null],
        ['texte', 'Votre relevé est disponible dans votre espace client.', null],
        ['texte', 'Pour votre sécurité, ce message ne contient aucun lien : ouvrez l’application comme d’habitude.', null]
      ],
      bilan: 'Le domaine est le bon, et le message ne demande ni lien à suivre, ni information, ni paiement.' },
    { hameconnage: true, contexte: 'Hugo est dans la même classe que Lina. Il lui écrit d’habitude depuis hugo@acacias.example.',
      zones: [
        ['expediteur', 'Hugo <hugo.2ndeb.1987@courrier-libre.example>', 'Ce n’est pas l’adresse habituelle de Hugo. Le nom affiché ne prouve rien.'],
        ['objet', 'regarde ça', null],
        ['texte', 'c’est toi sur cette photo ???', 'La curiosité sert d’appât. Le message ne dit rien que seul Hugo saurait.'],
        ['piece', 'photo.jpg.exe', 'La vraie extension est la dernière : `.exe`, un programme Windows, pas une image.']
      ] },
    { hameconnage: false, contexte: 'Lina vient de cliquer sur « Mot de passe oublié » sur cineflux.example.',
      zones: [
        ['expediteur', 'Cinéflux <compte@cineflux.example>', null],
        ['objet', 'Réinitialisation de votre mot de passe', null],
        ['texte', 'Vous avez demandé un nouveau mot de passe. Ce lien est valable 30 minutes.', null],
        ['texte', 'Si vous n’êtes pas à l’origine de cette demande, ignorez ce message.', null],
        ['lien', 'https://cineflux.example/reinitialiser', null, 'https://cineflux.example/reinitialiser?jeton=8f2c41']
      ],
      bilan: 'Lina vient de faire la demande, et la destination appartient bien à `cineflux.example`. Sans demande de sa part, il faudrait ignorer le message.' }
  ];

  const NB_ECHECS = M.filtrer('Failed password').length;
  const ATTAQUANT = '203.0.113.45';
  const NB_ATTAQUE = M.filtrer('Failed password', ATTAQUANT).length;

  const MISSIONS = [
    { id: 'mission-1', titre: 'Casser un mot de passe',
      intro: 'Comprendre pourquoi certains mots de passe tombent en une seconde, et ce que le serveur doit faire pour les protéger.',
      etapes: [
        { titre: 'Compter les possibilités', vue: 'calcul',
          texte: 'Une attaque par **force brute** essaie toutes les combinaisons. Leur nombre vaut : (nombre de caractères possibles) puissance (longueur). Régler le calculateur, puis répondre.',
          question: { type: 'nombre', enonce: 'Combien de codes PIN de 4 chiffres existe-t-il ?', reponse: 10000,
            indice: 'Il y a 10 chiffres possibles, et 4 positions : 10 × 10 × 10 × 10.',
            succes: 'Exact : 10⁴ = 10 000. Un PIN ne résiste que parce que l’appareil se bloque après quelques essais.' } },
        { titre: 'Longueur ou complexité ?', vue: 'calcul',
          texte: 'Comparer les trois mots de passe avec le calculateur. Ils sont supposés tirés au hasard.',
          question: { type: 'choix', enonce: 'Lequel résiste le plus longtemps à la force brute ?',
            options: [
              ['8 caractères, avec les quatre types', false, 'Il tient environ 8 jours. La longueur compte davantage que les signes.'],
              ['14 lettres minuscules', true, 'Exact : 26¹⁴ dépasse largement 95⁸. Chaque caractère ajouté multiplie le temps.'],
              ['10 chiffres', false, 'Il tient environ une seconde : 10 possibilités seulement par caractère.']
            ] } },
        { titre: 'L’attaque par dictionnaire', vue: 'attaque',
          texte: 'Un serveur ne garde pas les mots de passe, mais leur **empreinte** (ici, SHA-256). On ne peut pas revenir de l’empreinte au mot de passe. Mais on peut calculer l’empreinte de mots courants et comparer. Cette liste de comptes fictifs a fuité : lancer l’attaque.',
          question: { type: 'nombre', enonce: 'Combien de comptes l’attaque a-t-elle trouvés ?', reponse: 4,
            indice: 'Lancer l’attaque, puis compter les mots de passe affichés dans la dernière colonne.',
            succes: 'Exact : 4 comptes sur 5, avec seulement 20 mots. Le mot de passe de sarah, long et absent du dictionnaire, résiste.' } },
        { titre: 'Deux empreintes identiques', vue: 'attaque',
          texte: 'Comparer les empreintes de lina et de mehdi.',
          question: { type: 'choix', enonce: 'Que peut en déduire l’attaquant, avant même de lancer l’attaque ?',
            options: [
              ['Lina et Mehdi ont le même mot de passe', true, 'Exact : un même texte donne toujours la même empreinte. En trouver un donne l’autre.'],
              ['Lina et Mehdi sont la même personne', false, 'Non : l’empreinte dépend du mot de passe, pas de la personne.'],
              ['Le serveur s’est trompé', false, 'Non : une fonction de hachage donne toujours le même résultat pour le même texte.']
            ] } },
        { titre: 'Ajouter du sel', vue: 'attaque', sel: true,
          texte: 'Le **sel** est un texte au hasard, différent pour chaque compte, ajouté au mot de passe avant le calcul de l’empreinte. Cocher « Empreintes salées », puis relancer l’attaque. Comparer les empreintes et le nombre de calculs.',
          question: { type: 'choix', enonce: 'Qu’apporte le sel ?',
            options: [
              ['Les mots de passe courants deviennent introuvables', false, 'Non : l’attaque trouve toujours les 4 comptes. Un mot de passe faible reste faible.'],
              ['Deux mots de passe identiques n’ont plus la même empreinte, et il faut refaire l’attaque pour chaque compte', true, 'Exact : 100 calculs au lieu de 20. Un vrai serveur utilise en plus une fonction volontairement lente, comme bcrypt ou Argon2.'],
              ['Le sel est secret, donc l’attaque est impossible', false, 'Non : le sel est enregistré à côté de l’empreinte. Il n’a pas besoin d’être secret.']
            ] } },
        { titre: 'Choisir ses mots de passe',
          texte: 'Dernière question : toutes les bonnes réponses sont attendues.',
          question: { type: 'choix', plusieurs: true, enonce: 'Quelles habitudes protègent vraiment ?',
            options: [
              ['12 caractères au moins avec les quatre types, ou une phrase de 7 mots', true, 'C’est l’ordre de grandeur recommandé par la CNIL.'],
              ['Un mot de passe différent pour chaque service', true, 'Sinon, une seule fuite ouvre tous les comptes.'],
              ['Le même mot de passe, avec une lettre qui change selon le site', false, 'Cette règle se devine dès la première fuite.'],
              ['La double authentification, quand elle existe', true, 'Le mot de passe volé ne suffit plus.'],
              ['Remplacer les « o » par des « 0 »', false, 'Les outils d’attaque essaient ces remplacements automatiquement.']
            ] } }
      ],
      retenir: ['La longueur compte plus que les caractères spéciaux.', 'Un mot de passe courant tombe tout de suite, même bien stocké.',
        'Un serveur garde une empreinte salée et lente à calculer, jamais le mot de passe.'] },

    { id: 'mission-2', titre: 'Repérer l’hameçonnage',
      intro: 'Six messages sont arrivés dans la boîte de Lina. Trier les vrais et les faux, en relevant les indices.',
      etapes: [
        ...MESSAGES.map((message, i) => ({
          titre: `Message ${i + 1}`, vue: 'message', message,
          texte: message.contexte + (i === 0 ? ' Signaler chaque élément suspect dans le message, puis donner le verdict.' : ''),
          question: { type: 'message', message }
        })),
        { titre: 'Et si le piège a fonctionné ?',
          texte: 'Lina a donné son mot de passe sur un faux site. Toutes les bonnes réponses sont attendues.',
          question: { type: 'choix', plusieurs: true, enonce: 'Que doit-elle faire ?',
            options: [
              ['Changer ce mot de passe tout de suite, partout où il est utilisé', true, 'C’est la première urgence.'],
              ['Prévenir le service concerné, ou un adulte', true, 'Le service peut bloquer le compte et prévenir les autres personnes visées.'],
              ['Supprimer le message et n’en parler à personne', false, 'Le message est une preuve, et le silence laisse le temps à l’attaquant.'],
              ['Garder le message et le signaler', true, 'Sur signal-spam.fr pour un e-mail, au 33700 pour un SMS.'],
              ['Répondre à l’expéditeur pour demander l’annulation', false, 'Cela confirme seulement que l’adresse est active.']
            ] } }
      ],
      retenir: ['Le nom affiché ne prouve rien : lire l’adresse.', 'Un domaine se lit par la fin, juste avant le premier « / ».',
        'Urgence, menace ou curiosité : s’arrêter et passer par le site ou l’application habituels.'] },

    { id: 'mission-3', titre: 'Comprendre l’injection SQL',
      intro: 'Un formulaire de connexion fabrique sa requête SQL en collant du texte. Trouver la faille, puis la corriger.',
      vue: 'sql',
      etapes: [
        { titre: 'Une connexion normale',
          texte: 'Le serveur cherche dans la table `comptes` une ligne avec cet identifiant et ce mot de passe. S’il en trouve une, la connexion est acceptée. Se connecter avec `lina` et `Tulipe-42`, en observant la requête.',
          question: { type: 'objectif', enonce: 'Se connecter au compte de lina avec son mot de passe.',
            atteint: e => Boolean(e.compte) && e.compte.identifiant === 'lina' && !e.injection,
            succes: 'Les deux textes saisis ont été recopiés entre apostrophes dans la requête.' } },
        { titre: 'L’apostrophe de trop',
          texte: 'En SQL, une apostrophe ouvre et ferme un texte. Essayer l’identifiant `l\'hote`, avec n’importe quel mot de passe.',
          question: { type: 'objectif', enonce: 'Provoquer une erreur de syntaxe SQL.',
            atteint: e => Boolean(e.erreur),
            succes: 'La requête est cassée : l’apostrophe saisie a fermé le texte trop tôt.' } },
        { titre: 'Ce que cela révèle',
          texte: 'Relire la dernière requête affichée.',
          question: { type: 'choix', enonce: 'Pourquoi cette erreur est-elle un signal d’alerte ?',
            options: [
              ['Le mot de passe est trop court', false, 'La longueur n’intervient pas : c’est la requête elle-même qui est mal formée.'],
              ['Ce qui est saisi devient une partie du code SQL', true, 'Exact : le serveur ne distingue plus les données et le code. C’est la définition d’une injection.'],
              ['La base de données est en panne', false, 'Elle fonctionne : elle refuse une requête mal écrite.']
            ] } },
        { titre: 'Entrer sans mot de passe',
          texte: 'En SQL, `--` commence un commentaire : la fin de la ligne est ignorée. La partie ignorée apparaît barrée dans la requête. S’en servir pour se connecter au compte `admin` sans connaître son mot de passe.',
          question: { type: 'objectif', enonce: 'Se connecter au compte admin par injection.',
            atteint: e => Boolean(e.compte) && e.compte.identifiant === 'admin' && e.injection,
            indice: 'Il faut fermer le texte juste après admin, puis mettre le reste de la requête en commentaire. Tout se passe dans le champ « Identifiant ».',
            succes: 'Le contrôle du mot de passe a disparu de la requête. Sur un vrai site, ce serait un délit.' } },
        { titre: 'Choisir la correction',
          texte: 'Voici quatre idées de développeurs, en Python avec `sqlite3`.',
          question: { type: 'choix', enonce: 'Laquelle supprime vraiment la faille ?',
            options: [
              ['Masquer les messages d’erreur', false, 'La faille reste là : l’attaquant avance simplement à l’aveugle.'],
              ['Interdire le mot « admin » dans le formulaire', false, 'L’injection marche avec n’importe quel compte, et admin ne pourrait plus se connecter.'],
              ['`cur.execute("SELECT * FROM comptes WHERE identifiant = ? AND motdepasse = ?", (ident, mdp))`', true, 'Exact : c’est une requête paramétrée. La base reçoit le code d’un côté, les données de l’autre.'],
              ['`cur.execute("SELECT * FROM comptes WHERE identifiant = \'" + ident + "\'")`', false, 'C’est la version fragile : le texte saisi est collé dans le code, et le mot de passe n’est même plus vérifié.']
            ] } },
        { titre: 'Vérifier la correction', protege: true,
          texte: 'Le formulaire utilise maintenant une requête paramétrée. Refaire exactement la même attaque contre admin.',
          question: { type: 'objectif', enonce: 'Constater que l’injection qui marchait est refusée.',
            atteint: e => e.protege && e.injection && !e.compte,
            indice: 'Reprendre l’identifiant de l’étape 4 : il aurait ouvert la version fragile.',
            succes: 'La base a cherché un compte qui porte littéralement ce nom, apostrophe comprise. Il n’existe pas.' } },
        { titre: 'La deuxième faute',
          texte: 'Cette table contient une colonne `motdepasse` que le serveur compare telle quelle.',
          question: { type: 'choix', enonce: 'Que faut-il enregistrer à la place ?',
            options: [
              ['Le mot de passe écrit à l’envers', false, 'Cela se devine tout de suite.'],
              ['Une empreinte salée du mot de passe', true, 'Exact, comme dans la mission 1. Si la base fuite, les mots de passe ne sont pas lisibles.'],
              ['Rien : la requête paramétrée suffit', false, 'Elle bloque l’injection, mais pas les autres fuites, comme une sauvegarde volée.']
            ] } }
      ],
      retenir: ['Une injection transforme une saisie en code.', 'La correction est la requête paramétrée, pas le filtrage de quelques mots.',
        'Un mot de passe ne se stocke jamais en clair.'] },

    { id: 'mission-4', titre: 'Enquêter dans les journaux',
      intro: 'Le serveur `srv-acacias` a été attaqué dans la nuit du 14 décembre. Son journal `auth.log` garde la trace des connexions SSH : retrouver ce qui s’est passé.',
      vue: 'journal',
      etapes: [
        { titre: 'Compter les échecs',
          texte: 'Chaque mot de passe refusé laisse une ligne `Failed password`. Le filtre garde les lignes qui contiennent un texte, comme la commande `grep` affichée dessous.',
          question: { type: 'nombre', enonce: 'Combien de lignes contiennent « Failed password » ?', reponse: NB_ECHECS,
            indice: 'Écrire Failed password dans le premier filtre et lire le nombre de lignes.',
            succes: `Exact : ${NB_ECHECS} échecs. Il faut maintenant savoir d’où ils viennent.` } },
        { titre: 'Trouver l’origine',
          texte: 'L’adresse IP suit le mot `from`.',
          question: { type: 'texte', enonce: 'Quelle adresse IP est à l’origine de la plupart des échecs ?', reponse: ATTAQUANT,
            indice: 'Comparer les trois adresses qui apparaissent dans les échecs, avec le second filtre.',
            succes: `Exact : ${NB_ATTAQUE} des ${NB_ECHECS} échecs viennent de cette adresse, en un peu plus d’une minute. C’est le rythme d’un programme, pas d’une personne.` } },
        { titre: 'L’attaque a-t-elle réussi ?',
          texte: 'Une connexion acceptée laisse une ligne `Accepted password`.',
          question: { type: 'texte', enonce: 'Quel compte l’attaquant a-t-il réussi à ouvrir ?', reponse: 'stage',
            indice: 'Filtrer sur l’adresse de l’attaquant et sur Accepted. Le nom du compte suit le mot for.',
            succes: 'Exact : après 6 échecs sur ce compte, le mot de passe a été trouvé.' } },
        { titre: 'L’heure de l’intrusion',
          texte: 'Cette heure sert à chercher ce qui a été fait ensuite.',
          question: { type: 'texte', enonce: 'À quelle heure précise ? (format 00:00:00)', reponse: '02:14:17',
            indice: 'Lire le début de la ligne Accepted password de l’attaquant.',
            succes: 'Exact. Toute action du compte stage après cette heure est suspecte.' } },
        { titre: 'Après l’intrusion',
          texte: 'Filtrer sur `stage` et lire les lignes qui suivent l’intrusion.',
          question: { type: 'choix', enonce: 'Qu’a tenté l’attaquant ?',
            options: [
              ['Lire /etc/shadow, le fichier des empreintes de mots de passe, et il a échoué', true, 'Exact : `user NOT in sudoers` signifie que stage n’a pas les droits d’administration. Limiter les droits a limité les dégâts.'],
              ['Lire /etc/shadow, et il a réussi', false, 'Relire la ligne sudo : `user NOT in sudoers` est un refus.'],
              ['Éteindre le serveur', false, 'Aucune ligne ne le montre. Regarder après COMMAND=.']
            ] } },
        { titre: 'Une fausse piste ?',
          texte: 'Le compte `lina` a lui aussi deux échecs, suivis d’une connexion acceptée.',
          question: { type: 'choix', enonce: 'Quelle conclusion est la plus raisonnable ?',
            options: [
              ['Lina est l’attaquante', false, 'Rien ne relie son adresse à celle de l’attaque.'],
              ['Lina s’est sans doute trompée en tapant : deux essais, le matin, depuis le réseau interne', true, 'Exact : 192.168.10.23 est une adresse privée. Un échec isolé est banal, c’est la répétition qui alerte.'],
              ['Le journal est faux', false, 'Il est cohérent : se tromper de mot de passe arrive à tout le monde.']
            ] } },
        { titre: 'Réagir',
          texte: 'Toutes les bonnes réponses sont attendues.',
          question: { type: 'choix', plusieurs: true, enonce: 'Quelles mesures prendre ?',
            options: [
              ['Bloquer le compte stage et changer son mot de passe', true, 'L’attaquant connaît ce mot de passe.'],
              ['Effacer le journal', false, 'C’est la preuve de l’attaque : il faut au contraire le sauvegarder.'],
              ['Remplacer les mots de passe SSH par des clés', true, 'C’est ce que fait déjà mehdi, avec `Accepted publickey`. Il n’y a plus de mot de passe à deviner.'],
              ['Bloquer automatiquement une adresse après plusieurs échecs', true, 'C’est le rôle d’un outil comme fail2ban.'],
              ['Ne rien faire : l’attaquant est parti', false, 'Il peut revenir avec le même mot de passe.']
            ] } }
      ],
      retenir: ['Beaucoup d’échecs en peu de temps : une attaque automatique.', 'Chercher ensuite une connexion acceptée depuis la même adresse.',
        'Un journal se conserve : c’est une preuve.'] }
  ];

  return { MISSIONS, MESSAGES };
});
