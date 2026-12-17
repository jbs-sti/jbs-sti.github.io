/* Exercices des TP « Les bases de Python » (TP 1) et « Conditions et
 * boucles » (TP 2), avec leur vérification automatique.
 *
 * Chaque test donne des saisies et une fonction verifier(r) qui renvoie null
 * si tout va bien, sinon la phrase à afficher. r : { sortie, lignes, mots,
 * variables, structures, affichages }. Les invites de input() ne font pas
 * partie de l'affichage vérifié. Un exercice sans test est « à prévoir ». */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.ExercicesPython = fabrique();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const bas = t => simple(t).toLowerCase();
  const montrer = r => (r.sortie.trim() ? `Affichage obtenu : « ${simple(r.sortie).slice(0, 120)} ».` : 'Le programme n’affiche rien.');

  // Les mots attendus apparaissent dans cet ordre.
  const suite = (...attendus) => r => {
    let i = 0;
    for (const mot of r.mots) if (i < attendus.length && mot === attendus[i]) i++;
    return i === attendus.length ? null : `Il manque « ${attendus[i]} » dans l’affichage. ${montrer(r)}`;
  };
  // Un seul des mots possibles est affiché.
  const choix = (attendu, possibles) => r => {
    const vus = possibles.filter(p => bas(r.sortie).split(/[^a-z]+/).includes(p.toLowerCase()));
    return vus.length === 1 && vus[0] === attendu ? null : `Affichage attendu : « ${attendu} ». ${montrer(r)}`;
  };
  const exactement = attendues => r => {
    if (r.lignes.length !== attendues.length) return `Il faut ${attendues.length} ligne(s) affichée(s), il y en a ${r.lignes.length}.`;
    const i = attendues.findIndex((l, k) => bas(l) !== bas(r.lignes[k]));
    return i < 0 ? null : `Ligne ${i + 1} attendue : « ${attendues[i]} ». Ligne obtenue : « ${simple(r.lignes[i])} ».`;
  };
  // Même casse exigée : l'exercice porte justement sur les majuscules.
  const exactementSensible = attendu => r =>
    (r.lignes.length === 1 && r.lignes[0].trim() === attendu ? null : `Affichage attendu : « ${attendu} ». ${montrer(r)}`);
  const table = n => Array.from({ length: 10 }, (_, i) => `${n} x ${i} = ${n * i}`);

  const TEMPERATURES = ['Glace', 'Froid', 'Doux', 'Chaud'];
  const SIGNES = ['Positif', 'Negatif'];

  const EXERCICES = [
    { id: 'tp1-ex1', titre: 'Afficher des variables',
      consigne: 'Créer les variables nom, prenom et classe, puis les afficher sur une seule ligne avec un seul print().',
      depart: '',
      tests: [{ saisies: [], verifier: r => {
        for (const v of ['nom', 'prenom', 'classe']) {
          if (!(v in r.variables)) return `La variable « ${v} » n’existe pas.`;
          if (!r.variables[v].trim()) return `La variable « ${v} » est vide.`;
          if (!r.sortie.includes(r.variables[v])) return `La valeur de « ${v} » n’est pas affichée.`;
        }
        if (r.lignes.length !== 1 || r.affichages !== 1) return 'Tout doit tenir sur une seule ligne, avec un seul print().';
        return null;
      } }] },
    { id: 'tp1-ex2', titre: 'Prévoir les types',
      consigne: 'Prévoir le type de chaque valeur, puis vérifier avec type() : 12, 12.0, "12", False.',
      depart: 'print(type(12))\n' },
    { id: 'tp1-ex3', titre: 'L’âge l’année prochaine',
      consigne: 'Demander l’âge de l’utilisateur et afficher l’âge qu’il aura l’année prochaine. L’écrire d’abord sans int(), relever le message d’erreur, puis corriger.',
      depart: 'age = input("Âge : ")\n',
      tests: [{ saisies: ['17'], verifier: suite('18') }, { saisies: ['40'], verifier: suite('41') }] },
    { id: 'tp1-ex4', titre: 'Prévoir des calculs',
      consigne: 'Prévoir l’affichage de chaque ligne, puis vérifier en lançant le programme.',
      depart: 'print(7 / 2)\nprint(7 // 2, 7 % 2)\nprint(2 + 3 * 4)\n' },
    { id: 'tp1-ex5', titre: 'Prix et quantité',
      consigne: 'Demander un prix, puis une quantité, et afficher le total. Avec 12.50 et 4, le total doit valoir 50.0.',
      depart: '',
      tests: [{ saisies: ['12.50', '4'], verifier: suite('50.0') }, { saisies: ['2.5', '3'], verifier: suite('7.5') }] },
    { id: 'tp1-ex6', titre: 'Découper une chaîne',
      consigne: 'Créer la variable nom = "commutateur". Afficher sa longueur, son premier caractère, son dernier caractère, puis ses trois premiers caractères.',
      depart: 'nom = "commutateur"\n',
      tests: [{ saisies: [], verifier: suite('11', 'c', 'r', 'com') }] },
    { id: 'tp1-ex7', titre: 'Une méthode sans effet',
      consigne: 'Prévoir l’affichage, puis vérifier. Expliquer pourquoi LYON ne s’affiche pas, puis corriger.',
      depart: 'ville = "lyon"\nville.upper()\nprint(ville)\n',
      tests: [{ saisies: [], verifier: exactementSensible('LYON') }] },
    { id: 'tp1-ex8', titre: 'Synthèse : le ticket',
      consigne: 'Demander le nom d’un article, son prix et la quantité. Afficher le nom en majuscules et le total, avec une ligne de 30 tirets au-dessus et au-dessous.',
      depart: '',
      tests: [['clavier', '12.50', '4', '50.0'], ['souris', '8.25', '2', '16.5']].map(([nom, prix, n, total]) => ({
        saisies: [nom, prix, n],
        verifier: r => {
          const tirets = '-'.repeat(30);
          if (!r.mots.includes(nom.toUpperCase())) return `Le nom en majuscules (${nom.toUpperCase()}) n’est pas affiché. ${montrer(r)}`;
          if (!r.mots.includes(total)) return `Le total attendu est ${total}. ${montrer(r)}`;
          if (r.lignes[0].trim() !== tirets || r.lignes[r.lignes.length - 1].trim() !== tirets) return 'La première et la dernière ligne doivent contenir 30 tirets.';
          return null;
        }
      })) },
    { id: 'tp2-ex1', titre: 'Prévoir des comparaisons',
      consigne: 'Prévoir le résultat de chaque comparaison, puis vérifier : 10 == 10, 10 != 10, 7 > 10, 3 <= 3.',
      depart: 'print(10 == 10)\n' },
    { id: 'tp2-ex2', titre: 'Positif ou négatif',
      consigne: 'Demander un nombre et afficher Positif s’il est supérieur ou égal à zéro, Negatif sinon.',
      depart: 'nombre = int(input("Nombre : "))\n',
      tests: [['5', 'Positif'], ['0', 'Positif'], ['-3', 'Negatif']].map(([s, a]) => ({ saisies: [s], verifier: choix(a, SIGNES) })) },
    { id: 'tp2-ex3', titre: 'La température',
      consigne: 'Demander une température et afficher Glace en dessous de 0, Froid de 0 à 14, Doux de 15 à 24, et Chaud au-dessus.',
      depart: '',
      tests: [['-5', 'Glace'], ['0', 'Froid'], ['14', 'Froid'], ['15', 'Doux'], ['24', 'Doux'], ['25', 'Chaud']]
        .map(([s, a]) => ({ saisies: [s], verifier: choix(a, TEMPERATURES) })) },
    { id: 'tp2-ex4', titre: 'Répéter un message',
      consigne: 'Afficher 10 fois le message BTS CIEL, avec une boucle for.',
      depart: '', exige: ['For', 'une boucle for'],
      tests: [{ saisies: [], verifier: exactement(Array(10).fill('BTS CIEL')) }] },
    { id: 'tp2-ex5', titre: 'Prévoir une boucle',
      consigne: 'Prévoir l’affichage, puis vérifier en lançant le programme.',
      depart: 'for i in range(4):\n    print(i * 2)\n' },
    { id: 'tp2-ex6', titre: 'La table de multiplication',
      consigne: 'Demander un nombre et afficher sa table, de 0 à 9. Pour 7, la première ligne est 7 x 0 = 0 et la dernière 7 x 9 = 63.',
      depart: '', exige: ['For', 'une boucle for'],
      tests: ['7', '3'].map(n => ({ saisies: [n], verifier: exactement(table(Number(n))) })) },
    { id: 'tp2-ex7', titre: 'Le mot de passe',
      consigne: 'Compléter les trois trous : le programme redemande le mot de passe tant que l’utilisateur ne tape pas cisco, puis affiche Acces autorise.',
      depart: 'mdp = input("Mot de passe : ")\nwhile mdp ... "cisco":\n    mdp = ...("Mot de passe : ")\nprint(...)\n',
      exige: ['While', 'une boucle while'],
      tests: [['cisco'], ['admin', '1234', 'cisco']].map(saisies => ({ saisies, verifier: exactement(['Acces autorise']) })) },
    { id: 'tp2-ex8', titre: 'Synthèse : la somme',
      consigne: 'Calculer la somme de tous les nombres de 0 à 100 avec une boucle for, puis l’afficher une seule fois, après la boucle. Le résultat attendu est 5050.',
      depart: 'total = 0\n', exige: ['For', 'une boucle for'],
      tests: [{ saisies: [], verifier: r => (r.lignes.length > 1
        ? `Le programme affiche ${r.lignes.length} lignes : vérifier l’indentation du print().` : suite('5050')(r)) }] }
  ];

  /* Verdict à partir des résultats de execution.py, un par test.
   * expliquer(erreur) met en forme une erreur Python. */
  function juger(exercice, resultats, expliquer) {
    for (let i = 0; i < exercice.tests.length; i++) {
      const { saisies, verifier } = exercice.tests[i];
      const r = resultats[i];
      const avec = saisies.length ? `Avec ${saisies.length > 1 ? 'les saisies' : 'la saisie'} ${saisies.join(', ')} : ` : '';
      if (r.etat === 'erreur') return { reussi: false, message: avec + expliquer(r.erreur), ligne: r.erreur.ligne };
      if (r.etat === 'affichage') return { reussi: false, message: `${avec}le programme affiche sans fin.` };
      if (r.etat === 'saisie') return { reussi: false, message: saisies.length ? `${avec}le programme attend encore une saisie.` : 'Cet exercice ne demande aucune saisie : retirer input().' };
      if (r.lues < saisies.length) return { reussi: false, message: `${avec}le programme s’arrête sans avoir lu toutes les saisies.` };
      const lignes = r.sortie.split('\n').filter(l => l.trim());
      const faute = verifier({ ...r, lignes, mots: r.sortie.split(/\s+/).map(m => m.replace(/^[("'«]+|[)"'»,;:!?€]+$|(?<=\d)\.$/g, '')).filter(Boolean) });
      if (faute) return { reussi: false, message: avec + faute };
    }
    if (exercice.exige && !resultats[0].structures.includes(exercice.exige[0])) {
      return { reussi: false, message: `L’affichage est bon, mais l’exercice demande ${exercice.exige[1]}.` };
    }
    return { reussi: true, message: 'Exercice réussi.' };
  }

  return { EXERCICES, juger };
});
