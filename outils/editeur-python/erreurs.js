/* Explique en français les erreurs de Python les plus fréquentes.
 * expliquer(erreur, code) renvoie une phrase, ou null si le message de
 * Python n'est pas reconnu : il est alors affiché seul, sans explication. */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.ErreursPython = fabrique();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TYPES = {
    int: 'un entier (int)', float: 'un décimal (float)', str: 'une chaîne (str)', bool: 'un booléen (bool)',
    list: 'une liste (list)', dict: 'un dictionnaire (dict)', tuple: 'un tuple', set: 'un ensemble (set)',
    NoneType: 'None (aucune valeur)', function: 'une fonction', method: 'une méthode',
    builtin_function_or_method: 'une fonction', type: 'un type', range: 'un range'
  };
  const type = t => TYPES[t] || `une valeur de type ${t}`;
  const FONCTIONS = new Set(['function', 'method', 'builtin_function_or_method']);
  const oubli = (a, b) => (FONCTIONS.has(a) || FONCTIONS.has(b) ? ' Il manque peut-être des parenthèses après le nom d’une fonction.' : '');

  // Noms courants, pour proposer une correction.
  const CONNUS = ['print', 'input', 'int', 'float', 'str', 'len', 'range', 'type', 'True', 'False', 'None', 'sum', 'min',
    'max', 'abs', 'round', 'sorted', 'list', 'open', 'while', 'for', 'if', 'elif', 'else', 'def', 'return', 'import', 'not', 'and', 'or'];

  function distance(a, b) {
    let avant = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const ligne = [i];
      for (let j = 1; j <= b.length; j++) {
        ligne[j] = Math.min(avant[j] + 1, ligne[j - 1] + 1, avant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      avant = ligne;
    }
    return avant[b.length];
  }
  const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  function proche(nom, code) {
    const affectes = [...code.matchAll(/(?:^|\n)\s*(?:def\s+|for\s+)?([\p{L}_][\p{L}\p{N}_]*)\s*(?:=(?!=)|\(|in\b)/gu)].map(m => m[1]);
    let meilleur = null;
    let score = Infinity;
    for (const n of new Set([...affectes, ...CONNUS])) {
      if (n === nom) continue;
      const d = distance(sansAccent(nom), sansAccent(n));
      if (d < score) { score = d; meilleur = n; }
    }
    return score <= (nom.length < 3 ? 0 : Math.max(1, Math.floor(nom.length / 4))) ? meilleur : null;
  }

  // Fautes que Python signale seulement par « invalid syntax ».
  function syntaxeInvalide(ligne) {
    const l = ligne.trim();
    let m = /^(If|Elif|Else|While|For|Def|Return|Import|From)\b/.exec(l) || /^(IF|ELIF|ELSE|WHILE|FOR|DEF)\b/.exec(l);
    if (m) return `Les mots de Python s’écrivent en minuscules : « ${m[1].toLowerCase()} ».`;
    if (/^(elif|else)\b/.test(l)) return `« ${/^\w+/.exec(l)[0]} » doit suivre un bloc « if », au même niveau de décalage.`;
    if (/^for\b(?!.*\bin\b)/.test(l)) return 'Dans une boucle for, il manque le mot « in » : for i in range(5):';
    if (/^else\s+[^:\s]/.test(l)) return '« else » ne prend pas de condition. Pour tester un autre cas, utiliser « elif ».';
    if (/\.\.\./.test(l)) return 'Il reste un trou « ... » à compléter sur cette ligne.';
    if (/=>|=<|(?:^|[^=!<>])=!/.test(l)) return 'Le signe = se place toujours en second : >=, <= ou !=.';
    if (/(\+\+|--)\s*$/.test(l)) return 'Python n’a pas de « ++ » : écrire x = x + 1.';
    return 'Python ne comprend pas cette ligne. Vérifier les signes, les guillemets, les virgules et les deux-points.';
  }

  const REGLES = [
    ['NameError', /^name '(.+?)' is not defined/, (m, code) => {
      const p = proche(m[1], code);
      return `« ${m[1]} » n’existe pas. ` + (p ? `Le bon nom est peut-être « ${p} ».`
        : 'Vérifier l’orthographe, créer la variable avant de l’utiliser, ou mettre des guillemets si c’est un texte.');
    }],
    ['UnboundLocalError', /^cannot access local variable '(.+?)'/, m => `Dans la fonction, la variable « ${m[1]} » est utilisée avant d’avoir reçu une valeur.`],
    ['TypeError', /^can only concatenate str \(not "(.+?)"\) to str/, m => `Impossible d’ajouter une chaîne (str) et ${type(m[1])}. Convertir avec int() ou str(), ou séparer par une virgule dans print().${oubli(m[1])}`],
    ['TypeError', /^unsupported operand type\(s\) for (.+?): '(.+?)' and '(.+?)'/, m => {
      const saisie = m[2] === 'str' || m[3] === 'str' ? ' Une valeur donnée par input() est une chaîne : la convertir avec int() ou float().' : '';
      return `Le calcul « ${m[1].replace(/ or pow\(\)$/, '')} » est impossible entre ${type(m[2])} et ${type(m[3])}.${oubli(m[2], m[3]) || saisie}`;
    }],
    ['TypeError', /^can't multiply sequence by non-int of type '(.+?)'/, m => `Une chaîne ou une liste se multiplie seulement par un entier, pas par ${type(m[1])}. Pour un calcul, convertir d’abord avec int() ou float().`],
    ['TypeError', /^'(.+?)' not supported between instances of '(.+?)' and '(.+?)'/, m => `Impossible de comparer ${type(m[2])} et ${type(m[3])} avec « ${m[1]} ».${m[2] === 'str' || m[3] === 'str' ? ' Convertir d’abord la chaîne avec int() ou float().' : oubli(m[2], m[3])}`],
    ['TypeError', /^'(.+?)' object is not iterable/, m => `« for » ne peut pas parcourir ${type(m[1])}.${m[1] === 'int' ? ' Pour répéter n fois, écrire range(n).' : ''}`],
    ['TypeError', /^cannot unpack non-iterable (.+?) object/, m => `Il faut plusieurs valeurs à droite du signe =, pas ${type(m[1])}.`],
    ['TypeError', /^'(.+?)' object is not callable/, m => `${type(m[1])[0].toUpperCase()}${type(m[1]).slice(1)} ne s’appelle pas avec des parenthèses. Il manque peut-être un signe *, ou une variable porte le nom d’une fonction.`],
    ['TypeError', /^'(.+?)' object cannot be interpreted as an integer/, m => `Il faut un entier ici, pas ${type(m[1])}. Convertir avec int().`],
    ['TypeError', /^'(.+?)' object does not support item assignment/, m => `Impossible de modifier un élément : c’est ${type(m[1])}, qui ne se modifie pas.`],
    ['TypeError', /^'(.+?)' object is not subscriptable/, m => `Les crochets ne s’appliquent pas à ${type(m[1])}.${oubli(m[1])}`],
    ['TypeError', /^object of type '(.+?)' has no len\(\)/, m => `len() ne s’applique pas à ${type(m[1])}.`],
    ['TypeError', /^(.+?)\(\) missing (\d+) required positional arguments?: (.+)$/, m => `Il manque une valeur entre les parenthèses de ${m[1]}() : ${m[3].replace(/ and /g, ' et ')}.`],
    ['TypeError', /^(.+?)\(\) takes .*?(\d+|one|no).*? (?:argument|arguments).*?(\d+) (?:were |was )?given/, m => `${m[1]}() ne reçoit pas le bon nombre de valeurs entre parenthèses : ${m[3]} reçue(s).`],
    ['TypeError', /^(.+?)\(\) got an unexpected keyword argument '(.+?)'/, m => `${m[1]}() ne connaît pas l’option « ${m[2]} ».`],
    ['TypeError', /^int\(\) argument must be/, () => 'int() ne peut convertir qu’une chaîne ou un nombre.'],
    ['ValueError', /^invalid literal for int\(\) with base 10: (.+)$/, m => `int() ne peut pas convertir ${m[1]} en nombre entier.${/^'\s*[+-]?\d*\.\d*\s*'$/.test(m[1]) ? ' Pour un nombre à virgule, utiliser float().' : ''}`],
    ['ValueError', /^could not convert string to float: (.+)$/, m => `float() ne peut pas convertir ${m[1]} en nombre.${/^'\s*[+-]?\d+,\d+\s*'$/.test(m[1]) ? ' En Python, la virgule s’écrit avec un point : 12.5.' : ''}`],
    ['ZeroDivisionError', /./, () => 'Division par zéro impossible. Vérifier la valeur du diviseur.'],
    ['IndexError', /index out of range/, () => 'Cet indice n’existe pas. Le premier élément porte l’indice 0 et le dernier, la longueur moins 1.'],
    ['KeyError', /^(.+)$/, m => `La clé ${m[1]} n’existe pas dans le dictionnaire.`],
    ['AttributeError', /^'(.+?)' object has no attribute '(.+?)'/, m => `« .${m[2]} » n’existe pas pour ${type(m[1])}. Vérifier l’orthographe de la méthode.`],
    ['AttributeError', /^module '(.+?)' has no attribute '(.+?)'/, m => `Le module ${m[1]} ne contient pas « ${m[2]} ».`],
    ['ModuleNotFoundError', /^No module named '(.+?)'/, m => `Le module « ${m[1]} » n’est pas disponible dans cet éditeur. Vérifier aussi l’orthographe.`],
    ['ImportError', /^cannot import name '(.+?)' from '(.+?)'/, m => `Le module ${m[2]} ne contient pas « ${m[1]} ».`],
    ['FileNotFoundError', /'(.+?)'$/, m => `Le fichier « ${m[1]} » n’existe pas. Chaque lancement démarre dans un dossier vide.`],
    ['RecursionError', /./, () => 'Une fonction s’appelle elle-même sans fin. Vérifier la condition d’arrêt.'],
    ['IndentationError', /^expected an indented block after (.+?)(?: on line (\d+))?$/, m => `Le bloc qui suit la ligne ${m[2] || 'du dessus'} doit être décalé de 4 espaces vers la droite.`],
    ['IndentationError', /^unexpected indent/, () => 'Cette ligne est décalée sans raison. Supprimer les espaces en trop au début.'],
    ['IndentationError', /^unindent does not match/, () => 'Le décalage de cette ligne ne correspond à aucun bloc. L’aligner avec les lignes du même bloc.'],
    ['TabError', /./, () => 'Le décalage mélange tabulations et espaces. Utiliser seulement des espaces, 4 par niveau.'],
    ['SyntaxError', /^expected ':'/, () => 'Il manque les deux-points « : » à la fin de la ligne.'],
    ['SyntaxError', /^'(.)' was never closed/, m => `« ${m[1]} » est ouvert mais jamais refermé.`],
    ['SyntaxError', /^unmatched '(.)'/, m => `Il y a un « ${m[1]} » de trop.`],
    ['SyntaxError', /^closing parenthesis '(.)' does not match opening parenthesis '(.)'/, m => `« ${m[2]} » est refermé par « ${m[1]} ».`],
    ['SyntaxError', /^unterminated (?:triple-quoted )?(?:f-)?string literal/, () => 'Il manque le guillemet de fin.'],
    ['SyntaxError', /Maybe you meant '==' or ':='/, () => 'Pour comparer deux valeurs, utiliser == (deux signes égal).'],
    ['SyntaxError', /^cannot assign to/, () => 'À gauche du signe =, il faut un nom de variable, sans calcul ni tiret. Pour comparer, utiliser ==.'],
    ['SyntaxError', /^Missing parentheses in call to '(.+?)'/, m => `Il manque les parenthèses : ${m[1]}(…).`],
    ['SyntaxError', /Perhaps you forgot a comma/, () => 'Il manque peut-être une virgule entre deux valeurs.'],
    ['SyntaxError', /^invalid character '([“”«»‘’])'/, () => 'Les guillemets doivent être droits : "texte".'],
    ['SyntaxError', /^invalid character '(.)'/, m => `Le caractère « ${m[1]} » n’est pas accepté par Python.`],
    ['SyntaxError', /^invalid decimal literal/, () => 'Un nom de variable ne peut pas commencer par un chiffre.'],
    ['SyntaxError', /^leading zeros/, () => 'Un nombre entier ne commence pas par 0.'],
    ['SyntaxError', /^'(break|continue)' .*outside loop|^'(break|continue)' not properly in loop/, m => `« ${m[1] || m[2]} » ne s’utilise que dans une boucle.`],
    ['SyntaxError', /^'return' outside function/, () => '« return » ne s’utilise que dans une fonction (def).'],
    ['SyntaxError', /^invalid syntax$/, (m, code, ligne) => syntaxeInvalide(ligne)]
  ];

  function expliquer(erreur, code) {
    const ligne = (code.split('\n')[(erreur.ligne || 0) - 1] || '');
    for (const [nom, motif, phrase] of REGLES) {
      const m = nom === erreur.type && motif.exec(erreur.message || ' ');
      if (m) return phrase(m, code, ligne);
    }
    return null;
  }
  return { expliquer };
});
