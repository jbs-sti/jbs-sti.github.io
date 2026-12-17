/* Niveaux du jeu et simulation du robot.
 *
 * Une carte est un dessin : # mur, . sol, p paquet, A serveur d'arrivée,
 * > v < ^ départ du robot et sa direction. Le bord de la carte est un mur.
 *
 * La simulation exécute tout le programme d'avance et renvoie la liste des
 * étapes ; l'interface les rejoue ensuite, à la vitesse choisie.
 */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./mini-python.js'));
  else racine.MoteurRobot = fabrique(racine.MiniPython);
})(typeof self !== 'undefined' ? self : this, function (MiniPython) {
  'use strict';

  const ACTIONS = ['avancer', 'tourner_gauche', 'tourner_droite'];

  const NIVEAUX = [
    {
      titre: 'Premiers pas',
      notion: 'séquence',
      consigne: 'Amener le robot sur le serveur. Les instructions s’exécutent de haut en bas, une par ligne.',
      commandes: ['avancer'],
      depart: 'avancer()\n',
      indice: 'Compter les cases entre le robot et le serveur : il faut un avancer() par case.',
      cartes: [['#####', '>..A#', '#####']]
    },
    {
      titre: 'Tourner',
      notion: 'séquence',
      consigne: 'Le couloir tourne. Tourner fait pivoter le robot sur place : il ne change pas de case.',
      commandes: ACTIONS,
      depart: 'avancer()\navancer()\n',
      indice: 'La gauche et la droite sont celles du robot, pas celles de l’écran. Se mettre à sa place, dans le sens de la flèche.',
      cartes: [['>..##', '##.##', '##..A']]
    },
    {
      titre: 'Ramasser les paquets',
      notion: 'séquence',
      consigne: 'Ramasser les deux paquets, puis rejoindre le serveur. Le robot doit être sur la case du paquet pour le ramasser.',
      commandes: [...ACTIONS, 'ramasser'],
      depart: '',
      indice: 'Faire le trajet case par case : avancer deux fois, ramasser, tourner, et ainsi de suite.',
      cartes: [['##p.A', '##.##', '>.p##']]
    },
    {
      titre: 'Répéter',
      notion: 'boucle for',
      consigne: 'Rejoindre le serveur avec 3 lignes de code au plus. La boucle for répète le bloc décalé de 4 espaces.',
      commandes: ['avancer', 'for'],
      maxLignes: 3,
      depart: 'for i in range(2):\n    avancer()\n',
      indice: 'range(2) répète 2 fois. Combien de cases le robot doit-il parcourir ?',
      cartes: [['##########', '>........A', '##########']]
    },
    {
      titre: 'L’escalier',
      notion: 'boucle for',
      consigne: 'Descendre l’escalier avec 6 lignes de code au plus. Trouver ce qui se répète à chaque marche.',
      commandes: [...ACTIONS, 'for'],
      maxLignes: 6,
      depart: '',
      indice: 'Écrire d’abord les instructions d’une seule marche, jusqu’à ce que le robot regarde de nouveau vers la droite. Les placer ensuite dans une boucle for.',
      cartes: [['>.###', '#..##', '##..#', '###..', '####A']]
    },
    {
      titre: 'Décider',
      notion: 'if',
      consigne: 'Ramasser tous les paquets. Le même programme doit réussir sur les trois cartes, où les paquets changent de place.',
      commandes: ['avancer', 'ramasser', 'sur_paquet', 'for', 'if'],
      depart: 'for i in range(7):\n    avancer()\n',
      indice: 'Après chaque avancer(), tester si le robot est sur un paquet : if sur_paquet(): puis, décalé, ramasser().',
      cartes: [['>.p..p.A'], ['>p...p.A'], ['>..ppp.A']]
    },
    {
      titre: 'Tant que',
      notion: 'boucle while',
      consigne: 'La longueur du couloir change d’une carte à l’autre. Avancer tant que le robot n’est pas arrivé.',
      commandes: ['avancer', 'arrive', 'while'],
      depart: '',
      indice: 'while not arrive(): se lit « tant que le robot n’est pas arrivé ». Le bloc décalé est répété tant que c’est vrai.',
      cartes: [['>...A'], ['>.......A'], ['>.A']]
    },
    {
      titre: 'Les virages',
      notion: 'while et if',
      consigne: 'Suivre le couloir jusqu’au serveur, sur les deux cartes. Tous les virages vont vers la droite du robot.',
      commandes: [...ACTIONS, 'mur_devant', 'arrive', 'while', 'if', 'else'],
      depart: 'while not arrive():\n    avancer()\n',
      indice: 'À chaque tour de boucle, deux cas : s’il y a un mur devant, tourner à droite ; sinon, avancer.',
      cartes: [
        ['>....', '####.', 'A###.', '.###.', '.....'],
        ['>..', '##.', '##.', 'A..']
      ]
    },
    {
      titre: 'Compter',
      notion: 'variable compteur',
      consigne: 'Ramasser tous les paquets, rejoindre le serveur, puis afficher le nombre de paquets ramassés avec print().',
      commandes: ['avancer', 'ramasser', 'sur_paquet', 'arrive', 'while', 'if', 'print'],
      compter: true,
      depart: 'total = 0\n',
      indice: 'Créer total = 0 avant la boucle. À chaque paquet ramassé, écrire total = total + 1. Le print() vient après la boucle, sans décalage.',
      cartes: [['>.p.pp.A'], ['>ppp.p.p.A'], ['>..p.A']]
    },
    {
      titre: 'Le labyrinthe',
      notion: 'if, elif, else',
      consigne: 'Sortir des deux labyrinthes avec le même programme. Il y a des impasses.',
      commandes: [...ACTIONS, 'mur_devant', 'mur_droite', 'mur_gauche', 'arrive', 'while', 'if', 'elif', 'else'],
      depart: '',
      indice: 'Garder toujours la main droite sur le mur. Si la droite est libre, y aller ; sinon, si le devant est libre, avancer ; sinon, tourner à gauche.',
      cartes: [
        ['>..#...', '##.#.#.', '...#.#.', '.###.#.', '.....#A'],
        ['>.....#', '.####.#', '.#.....', '.#.###.', '.#.#A..']
      ]
    }
  ];

  const DX = [1, 0, -1, 0];
  const DY = [0, 1, 0, -1];
  const DIRECTIONS = ['vers la droite', 'vers le bas', 'vers la gauche', 'vers le haut'];

  function lireCarte(dessin) {
    const carte = { largeur: dessin[0].length, hauteur: dessin.length, murs: new Set(), paquets: new Set() };
    dessin.forEach((ligne, y) => [...ligne].forEach((c, x) => {
      const cle = `${x},${y}`;
      if (c === '#') carte.murs.add(cle);
      if (c === 'p') carte.paquets.add(cle);
      if (c === 'A') carte.arrivee = cle;
      if ('>v<^'.includes(c)) carte.depart = { x, y, d: '>v<^'.indexOf(c) };
    }));
    return carte;
  }

  const estMur = (carte, x, y) =>
    x < 0 || y < 0 || x >= carte.largeur || y >= carte.hauteur || carte.murs.has(`${x},${y}`);

  /* Renvoie { etapes, reussi, message, type, ligne }. Chaque étape décrit l'état
   * après une instruction : { ligne, x, y, d, restants, note, sortie, variables }. */
  function simuler(code, niveau, dessin) {
    const carte = lireCarte(dessin);
    const robot = { ...carte.depart };
    const restants = new Set(carte.paquets);
    const sortie = [];
    let variables = {};
    const etapes = [];
    const ici = () => `${robot.x},${robot.y}`;
    const noter = (ligne, note) => etapes.push({
      ligne, note, ...robot, restants: [...restants], sortie: [...sortie], variables
    });
    noter(0, 'Départ.');

    const tourner = (sens, nom) => ligne => {
      robot.d = (robot.d + sens + 4) % 4;
      noter(ligne, `Le robot tourne à ${nom}.`);
    };
    const mur = sens => () => {
      const d = (robot.d + sens + 4) % 4;
      return estMur(carte, robot.x + DX[d], robot.y + DY[d]);
    };
    const fonctions = {
      avancer(ligne) {
        if (mur(0)()) {
          throw new MiniPython.ErreurPython('Mur', 'Le robot est bloqué : il y a un mur devant lui.', ligne);
        }
        robot.x += DX[robot.d];
        robot.y += DY[robot.d];
        noter(ligne, 'Le robot avance d’une case.');
      },
      tourner_gauche: tourner(-1, 'gauche'),
      tourner_droite: tourner(1, 'droite'),
      ramasser(ligne) {
        if (!restants.delete(ici())) {
          throw new MiniPython.ErreurPython('Paquet', 'Il n’y a pas de paquet à ramasser sur cette case.', ligne);
        }
        noter(ligne, 'Le robot ramasse un paquet.');
      },
      sur_paquet: () => restants.has(ici()),
      arrive: () => ici() === carte.arrivee,
      mur_devant: mur(0),
      mur_droite: mur(1),
      mur_gauche: mur(-1)
    };

    const echec = (type, message, ligne) => ({ etapes, reussi: false, type, message, ligne });
    try {
      MiniPython.executer(code, {
        fonctions,
        limite: 3000,
        etape: (ligne, note, v) => { variables = v; noter(ligne, note); },
        afficher: (t, ligne) => { sortie.push(t); noter(ligne, `Le programme affiche : ${t}`); }
      });
    } catch (e) {
      if (!(e instanceof MiniPython.ErreurPython)) throw e;
      // Boucle sans fin : seul le début est rejoué.
      if (e.type === 'BoucleInfinie') etapes.length = Math.min(etapes.length, 40);
      return echec(e.type, e.message, e.ligne);
    }

    const n = restants.size;
    if (ici() !== carte.arrivee) {
      return echec('Fin', 'Le programme est terminé, mais le robot n’est pas sur le serveur.', 0);
    }
    if (n) {
      return echec('Fin', `Le robot est sur le serveur, mais il reste ${n} paquet${n > 1 ? 's' : ''} à ramasser.`, 0);
    }
    if (niveau.compter) {
      const total = String(carte.paquets.size);
      const nombres = (sortie[sortie.length - 1] || '').match(/-?\d+(?:\.\d+)?/g) || [];
      if (!sortie.length) return echec('Fin', 'Le trajet est bon. Il reste à afficher le nombre de paquets avec print().', 0);
      if (nombres.length !== 1 || nombres[0] !== total) {
        return echec('Fin', `Le trajet est bon, mais la dernière ligne affichée devrait donner le nombre de paquets ramassés : ${total}.`, 0);
      }
    }
    return { etapes, reussi: true, message: '', ligne: 0 };
  }

  return { NIVEAUX, DIRECTIONS, lireCarte, estMur, simuler };
});
