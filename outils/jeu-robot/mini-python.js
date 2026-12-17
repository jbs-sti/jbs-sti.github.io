/* Mini-interpréteur Python pour le jeu du robot.
 *
 * Il couvre les notions des TP « Bases de Python » et « Conditions et
 * boucles » : variables, calculs, chaînes, listes simples, if / elif / else,
 * for, while, break, continue, fonctions (def). Les messages d'erreur sont en
 * français et gardent le nom de l'erreur Python (NameError, SyntaxError…).
 *
 * Représentation : int = BigInt, float = number, bool, str = string,
 * None = null, list = Array, range = {debut, fin, pas}.
 */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.MiniPython = fabrique();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  class ErreurPython extends Error {
    constructor(type, message, ligne) {
      super(message);
      this.type = type;
      this.ligne = ligne;
    }
  }

  const MOTS = new Set(['if', 'elif', 'else', 'while', 'for', 'in', 'def', 'return', 'break',
    'continue', 'pass', 'and', 'or', 'not', 'True', 'False', 'None']);
  const MOTS_ABSENTS = new Set(['import', 'from', 'class', 'try', 'except', 'finally', 'with',
    'lambda', 'global', 'nonlocal', 'del', 'assert', 'raise', 'yield', 'is', 'async', 'await', 'as']);
  const TAILLE_MAX = 10000;

  // ---------------------------------------------------------------- Lexique

  function decouper(code) {
    const jetons = [];
    const indentations = [0];
    const lignes = code.replace(/\r\n?/g, '\n').split('\n');
    const ouvertes = [];
    let derniere = 1;
    lignes.forEach((texte, index) => {
      const ligne = index + 1;
      let i = 0;
      if (!ouvertes.length) {
        let largeur = 0;
        while (texte[i] === ' ' || texte[i] === '\t' || texte[i] === '\u00a0') {
          largeur = texte[i] === '\t' ? (Math.floor(largeur / 8) + 1) * 8 : largeur + 1;
          i++;
        }
        if (i >= texte.length || texte[i] === '#') return;
        if (largeur > indentations[indentations.length - 1]) {
          indentations.push(largeur);
          jetons.push({ t: 'INDENT', ligne });
        } else {
          while (largeur < indentations[indentations.length - 1]) {
            indentations.pop();
            jetons.push({ t: 'DEDENT', ligne });
          }
          if (largeur !== indentations[indentations.length - 1]) {
            throw new ErreurPython('IndentationError',
              'Le décalage de cette ligne ne correspond à aucun bloc. Aligner la ligne avec celles du même bloc.', ligne);
          }
        }
      }
      derniere = ligne;
      while (i < texte.length) {
        const c = texte[i];
        if (/\s/.test(c)) { i++; continue; }
        if (c === '#') break;
        if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(texte[i + 1] || ''))) {
          const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(texte.slice(i))[0];
          if (/[\p{L}_]/u.test(texte[i + m.length] || '')) {
            throw new ErreurPython('SyntaxError', 'Un nom ne peut pas commencer par un chiffre.', ligne);
          }
          if (/^0\d/.test(m) && /^\d+$/.test(m) && /[1-9]/.test(m)) {
            throw new ErreurPython('SyntaxError', 'Un nombre entier ne commence pas par 0.', ligne);
          }
          jetons.push({ t: 'NOMBRE', v: /^\d+$/.test(m) ? BigInt(m) : Number(m), ligne });
          i += m.length;
          continue;
        }
        if (/[\p{L}_]/u.test(c)) {
          const m = /^[\p{L}\p{N}_]+/u.exec(texte.slice(i))[0];
          const suite = texte[i + m.length];
          if (/^[fFrRbBuU]{1,2}$/.test(m) && (suite === '"' || suite === "'")) {
            throw new ErreurPython('SyntaxError',
              `Les chaînes précédées de « ${m} » ne sont pas disponibles dans le jeu. Écrire par exemple print("Total :", total).`, ligne);
          }
          jetons.push({ t: MOTS.has(m) ? 'MOT' : 'NOM', v: m, ligne });
          i += m.length;
          continue;
        }
        if (c === '"' || c === "'") {
          let j = i + 1;
          let valeur = '';
          while (j < texte.length && texte[j] !== c) {
            if (texte[j] === '\\' && j + 1 < texte.length) {
              const e = texte[j + 1];
              valeur += { n: '\n', t: '\t', '\\': '\\', '"': '"', "'": "'" }[e] || '\\' + e;
              j += 2;
            } else valeur += texte[j++];
          }
          if (j >= texte.length) {
            throw new ErreurPython('SyntaxError', 'Il manque le guillemet de fin de la chaîne de caractères.', ligne);
          }
          jetons.push({ t: 'CHAINE', v: valeur, ligne });
          i = j + 1;
          continue;
        }
        if ('“”«»‘’'.includes(c)) {
          throw new ErreurPython('SyntaxError', 'Les guillemets doivent être droits : "texte".', ligne);
        }
        const op = /^(?:\*\*=|\/\/=|==|!=|<=|>=|\+=|-=|\*=|\/=|%=|\*\*|\/\/|[-+*/%<>=()[\],:.;!{}])/.exec(texte.slice(i));
        if (!op) {
          throw new ErreurPython('SyntaxError', `Le caractère « ${c} » n’a pas de sens ici.`, ligne);
        }
        const o = op[0];
        if (o === '{' || o === '}') {
          throw new ErreurPython('SyntaxError', 'Les accolades ne servent pas à délimiter un bloc en Python : utiliser « : » puis un décalage de 4 espaces.', ligne);
        }
        if (o === ';') {
          throw new ErreurPython('SyntaxError', 'Écrire une seule instruction par ligne, sans point-virgule.', ligne);
        }
        if (o === '!') {
          throw new ErreurPython('SyntaxError', 'En Python, la négation s’écrit « not », et « différent de » s’écrit « != ».', ligne);
        }
        if (o === '(' || o === '[') ouvertes.push({ o, ligne });
        if (o === ')' || o === ']') {
          const ouvrante = ouvertes.pop();
          if (!ouvrante || ouvrante.o !== (o === ')' ? '(' : '[')) {
            throw new ErreurPython('SyntaxError', `Il y a un « ${o} » de trop, ou il manque le signe qui l’ouvre.`, ligne);
          }
        }
        jetons.push({ t: 'OP', v: o, ligne });
        i += o.length;
      }
      if (!ouvertes.length) jetons.push({ t: 'FINLIGNE', ligne });
    });
    if (ouvertes.length) {
      const { o, ligne } = ouvertes[ouvertes.length - 1];
      throw new ErreurPython('SyntaxError', `La parenthèse ou le crochet « ${o} » n’est jamais refermé.`, ligne);
    }
    while (indentations.length > 1) {
      indentations.pop();
      jetons.push({ t: 'DEDENT', ligne: derniere });
    }
    jetons.push({ t: 'FIN', ligne: derniere });
    return jetons;
  }

  // ---------------------------------------------------------------- Syntaxe

  function analyser(code) {
    const jetons = decouper(code);
    let p = 0;
    let dansFonction = 0;
    let dansBoucle = 0;

    const jeton = () => jetons[p];
    const est = (t, v) => jetons[p].t === t && (v === undefined || jetons[p].v === v);
    const op = v => est('OP', v);
    const mot = v => est('MOT', v);
    const syntaxe = (message, ligne) => { throw new ErreurPython('SyntaxError', message, ligne || jeton().ligne); };
    const affiche = j => (j.t === 'FINLIGNE' || j.t === 'FIN' ? 'la fin de la ligne'
      : j.t === 'CHAINE' ? `"${j.v}"` : j.v === undefined ? 'ce décalage' : `« ${j.v} »`);

    function attendre(v, message) {
      if (!op(v)) syntaxe(message || `Il manque « ${v} » avant ${affiche(jeton())}.`);
      return jetons[p++];
    }

    function finDeLigne() {
      if (est('FINLIGNE')) { p++; return; }
      const avant = jetons[p - 1];
      if (avant && avant.t === 'NOM' && avant.v !== avant.v.toLowerCase() && MOTS.has(avant.v.toLowerCase())) {
        syntaxe(`« ${avant.v} » s’écrit en minuscules : « ${avant.v.toLowerCase()} ».`);
      }
      if (op(':')) syntaxe('Les deux-points ne s’utilisent qu’après if, elif, else, while, for et def.');
      if (op('=')) syntaxe('À gauche du signe =, il faut un nom de variable.');
      syntaxe(`Python n’attendait pas ${affiche(jeton())} ici : il manque peut-être un signe, ou un retour à la ligne.`);
    }

    function programme() {
      const corps = [];
      while (!est('FIN')) {
        if (est('INDENT')) {
          throw new ErreurPython('IndentationError', 'Cette ligne est décalée sans raison. Supprimer les espaces au début.', jeton().ligne);
        }
        corps.push(instruction());
      }
      return corps;
    }

    function bloc(apres) {
      const ligne = jetons[p - 1].ligne;
      if (op('=')) syntaxe('Pour comparer deux valeurs, utiliser == (deux signes égal).');
      if (!op(':')) {
        if (est('FINLIGNE')) syntaxe(`Il manque les deux-points « : » à la fin de la ligne « ${apres} ».`, ligne);
        syntaxe(`Python n’attendait pas ${affiche(jeton())} dans la ligne « ${apres} ». Vérifier les signes et les deux-points.`);
      }
      p++;
      if (!est('FINLIGNE')) return [simple()];
      p++;
      if (!est('INDENT')) {
        throw new ErreurPython('IndentationError',
          `Après la ligne « ${apres} », le bloc doit être décalé de 4 espaces vers la droite.`, est('FIN') ? ligne : jeton().ligne);
      }
      p++;
      const corps = [];
      while (!est('DEDENT') && !est('FIN')) {
        if (est('INDENT')) {
          throw new ErreurPython('IndentationError', 'Cette ligne est trop décalée par rapport à la ligne du dessus.', jeton().ligne);
        }
        corps.push(instruction());
      }
      if (est('DEDENT')) p++;
      return corps;
    }

    function instruction() {
      const ligne = jeton().ligne;
      if (mot('if')) {
        p++;
        const cas = [{ ligne, condition: expression(), corps: bloc('if') }];
        let sinon = null;
        while (mot('elif')) {
          const l = jetons[p++].ligne;
          cas.push({ ligne: l, condition: expression(), corps: bloc('elif') });
        }
        if (mot('else')) {
          p++;
          if (!op(':') && !est('FINLIGNE')) syntaxe('« else » ne prend pas de condition. Pour tester un autre cas, utiliser « elif ».');
          sinon = bloc('else');
        }
        return { n: 'si', ligne, cas, sinon };
      }
      if (mot('while')) {
        p++;
        const condition = expression();
        dansBoucle++;
        const corps = bloc('while');
        dansBoucle--;
        return { n: 'tantque', ligne, condition, corps };
      }
      if (mot('for')) {
        p++;
        if (!est('NOM')) syntaxe('Après « for », il faut un nom de variable : for i in range(5):');
        const cible = jetons[p++].v;
        if (!mot('in')) syntaxe('Il manque « in » : for i in range(5):');
        p++;
        const suite = expression();
        dansBoucle++;
        const corps = bloc('for');
        dansBoucle--;
        return { n: 'pour', ligne, cible, suite, corps };
      }
      if (mot('def')) {
        p++;
        if (!est('NOM')) syntaxe('Après « def », il faut le nom de la fonction.');
        const nom = jetons[p++].v;
        attendre('(', 'Il manque les parenthèses après le nom de la fonction : def nom():');
        const parametres = [];
        while (!op(')')) {
          if (!est('NOM')) syntaxe('Entre les parenthèses de def, il faut des noms de paramètres.');
          parametres.push(jetons[p++].v);
          if (op(',')) p++;
          else if (!op(')')) syntaxe('Séparer les paramètres par des virgules.');
        }
        p++;
        const boucles = dansBoucle;
        dansBoucle = 0;
        dansFonction++;
        const corps = bloc('def');
        dansFonction--;
        dansBoucle = boucles;
        return { n: 'def', ligne, nom, parametres, corps, locales: nomsLocaux(corps, parametres) };
      }
      if (mot('elif') || mot('else')) {
        syntaxe(`« ${jeton().v} » doit suivre un bloc « if », au même niveau de décalage.`);
      }
      return simple();
    }

    function simple() {
      const ligne = jeton().ligne;
      const j = jeton();
      let noeud;
      if (j.t === 'NOM' && MOTS_ABSENTS.has(j.v)) {
        syntaxe(`« ${j.v} » existe en Python, mais n’est pas disponible dans le jeu.`);
      }
      if (mot('pass')) { p++; noeud = { n: 'passe', ligne }; }
      else if (mot('break') || mot('continue')) {
        p++;
        if (!dansBoucle) syntaxe(`« ${j.v} » ne s’utilise que dans une boucle.`);
        noeud = { n: j.v, ligne };
      } else if (mot('return')) {
        p++;
        if (!dansFonction) syntaxe('« return » ne s’utilise que dans une fonction (def).');
        noeud = { n: 'retour', ligne, valeur: est('FINLIGNE') ? null : expression() };
      } else if (['if', 'while', 'for', 'def'].some(v => mot(v))) {
        syntaxe(`« ${j.v} » doit commencer une nouvelle ligne.`);
      } else {
        const gauche = expression();
        if (op('=')) {
          const cibles = [gauche];
          let valeur;
          while (op('=')) {
            p++;
            valeur = expression();
            cibles.push(valeur);
          }
          cibles.pop();
          cibles.forEach(verifierCible);
          noeud = { n: 'affecter', ligne, cibles, valeur };
        } else if (est('OP') && /^(?:\+|-|\*|\/|%|\*\*|\/\/)=$/.test(jeton().v)) {
          const o = jetons[p++].v.slice(0, -1);
          verifierCible(gauche);
          noeud = { n: 'affecter', ligne, cibles: [gauche], valeur: { n: 'calcul', op: o, g: gauche, d: expression(), ligne } };
        } else noeud = { n: 'expression', ligne, valeur: gauche };
      }
      finDeLigne();
      return noeud;
    }

    function verifierCible(c) {
      if (c.n !== 'nom' && c.n !== 'indice') syntaxe('À gauche du signe =, il faut un nom de variable. Pour comparer, utiliser ==.');
    }

    function expression() {
      const valeur = ou();
      if (mot('if')) {
        const ligne = jetons[p++].ligne;
        const condition = ou();
        if (!mot('else')) syntaxe('Il manque « else » dans cette expression.');
        p++;
        return { n: 'ternaire', condition, oui: valeur, non: expression(), ligne };
      }
      return valeur;
    }
    function ou() {
      let g = et();
      while (mot('or')) { const l = jetons[p++].ligne; g = { n: 'ou', g, d: et(), ligne: l }; }
      return g;
    }
    function et() {
      let g = non();
      while (mot('and')) { const l = jetons[p++].ligne; g = { n: 'et', g, d: non(), ligne: l }; }
      return g;
    }
    function non() {
      if (mot('not')) { const l = jetons[p++].ligne; return { n: 'non', v: non(), ligne: l }; }
      return comparaison();
    }
    function comparaison() {
      const premier = somme();
      const suite = [];
      const ligne = jeton().ligne;
      for (;;) {
        let o = null;
        if (est('OP') && ['==', '!=', '<', '>', '<=', '>='].includes(jeton().v)) o = jetons[p++].v;
        else if (mot('in')) { p++; o = 'in'; }
        else if (mot('not') && jetons[p + 1].t === 'MOT' && jetons[p + 1].v === 'in') { p += 2; o = 'not in'; }
        if (!o) break;
        if (op('=')) syntaxe(`« ${o}= » n’existe pas. Les comparaisons sont ==, !=, <, >, <= et >=.`);
        suite.push({ o, v: somme() });
      }
      return suite.length ? { n: 'comparer', premier, suite, ligne } : premier;
    }
    function somme() {
      let g = produit();
      while (op('+') || op('-')) { const j = jetons[p++]; g = { n: 'calcul', op: j.v, g, d: produit(), ligne: j.ligne }; }
      return g;
    }
    function produit() {
      let g = signe();
      while (op('*') || op('/') || op('//') || op('%')) { const j = jetons[p++]; g = { n: 'calcul', op: j.v, g, d: signe(), ligne: j.ligne }; }
      return g;
    }
    function signe() {
      if (op('-') || op('+')) { const j = jetons[p++]; return { n: 'signe', op: j.v, v: signe(), ligne: j.ligne }; }
      return puissance();
    }
    function puissance() {
      const g = suffixe();
      if (op('**')) { const j = jetons[p++]; return { n: 'calcul', op: '**', g, d: signe(), ligne: j.ligne }; }
      return g;
    }
    function suffixe() {
      let v = atome();
      for (;;) {
        const ligne = jeton().ligne;
        if (op('(')) {
          p++;
          const args = [];
          while (!op(')')) {
            if (est('NOM') && jetons[p + 1].t === 'OP' && jetons[p + 1].v === '=') {
              syntaxe(`L’option « ${jeton().v}= » n’est pas disponible dans le jeu. Pour comparer, utiliser ==.`);
            }
            args.push(expression());
            if (op(',')) p++;
            else if (!op(')')) syntaxe(`Il manque une virgule ou une parenthèse fermante avant ${affiche(jeton())}.`);
          }
          p++;
          v = { n: 'appel', f: v, args, ligne };
        } else if (op('[')) {
          p++;
          let debut = null;
          if (!op(':')) debut = expression();
          if (op(':')) {
            p++;
            const fin = op(']') ? null : expression();
            attendre(']');
            v = { n: 'tranche', v, debut, fin, ligne };
          } else {
            attendre(']');
            v = { n: 'indice', v, i: debut, ligne };
          }
        } else if (op('.')) {
          p++;
          if (!est('NOM')) syntaxe('Après le point, il faut un nom de méthode.');
          v = { n: 'methode', v, nom: jetons[p++].v, ligne };
        } else return v;
      }
    }
    function atome() {
      const j = jeton();
      if (j.t === 'NOMBRE' || j.t === 'CHAINE') {
        p++;
        let valeur = j.v;
        if (j.t === 'CHAINE') while (est('CHAINE')) valeur += jetons[p++].v;
        return { n: 'valeur', v: valeur, ligne: j.ligne };
      }
      if (j.t === 'NOM') {
        if (MOTS_ABSENTS.has(j.v)) syntaxe(`« ${j.v} » existe en Python, mais n’est pas disponible dans le jeu.`);
        p++;
        return { n: 'nom', v: j.v, ligne: j.ligne };
      }
      if (mot('True') || mot('False') || mot('None')) {
        p++;
        return { n: 'valeur', v: { True: true, False: false, None: null }[j.v], ligne: j.ligne };
      }
      if (op('(')) {
        p++;
        if (op(')')) syntaxe('Les parenthèses sont vides.');
        const v = expression();
        if (op(',')) syntaxe('Les tuples (valeurs entre parenthèses séparées par des virgules) ne sont pas disponibles dans le jeu.');
        attendre(')');
        return v;
      }
      if (op('[')) {
        p++;
        const elements = [];
        while (!op(']')) {
          elements.push(expression());
          if (op(',')) p++;
          else if (!op(']')) syntaxe('Séparer les éléments de la liste par des virgules.');
        }
        p++;
        return { n: 'liste', elements, ligne: j.ligne };
      }
      if (j.t === 'MOT') return syntaxe(`« ${j.v} » ne peut pas se trouver ici.`);
      return syntaxe(`Il manque une valeur avant ${affiche(j)}.`);
    }

    return programme();
  }

  function nomsLocaux(corps, parametres) {
    const noms = new Set(parametres);
    (function parcourir(liste) {
      for (const s of liste) {
        if (s.n === 'affecter') s.cibles.forEach(c => c.n === 'nom' && noms.add(c.v));
        if (s.n === 'pour') noms.add(s.cible);
        if (s.n === 'def') noms.add(s.nom);
        if (s.n === 'si') { s.cas.forEach(c => parcourir(c.corps)); if (s.sinon) parcourir(s.sinon); }
        if (s.n === 'tantque' || s.n === 'pour') parcourir(s.corps);
      }
    })(corps);
    return noms;
  }

  // ---------------------------------------------------------------- Valeurs

  const estSuite = v => v && typeof v === 'object' && v.genre === 'range';
  const estFonction = v => v && typeof v === 'object' && (v.genre === 'native' || v.genre === 'def');

  function typeDe(v) {
    if (v === null) return 'NoneType';
    if (typeof v === 'bigint') return 'int';
    if (typeof v === 'number') return 'float';
    if (typeof v === 'boolean') return 'bool';
    if (typeof v === 'string') return 'str';
    if (Array.isArray(v)) return 'list';
    return estSuite(v) ? 'range' : 'function';
  }

  const NOMS_TYPES = { int: 'un entier (int)', float: 'un décimal (float)', bool: 'un booléen (bool)',
    str: 'une chaîne (str)', list: 'une liste (list)', NoneType: 'None (aucune valeur)', range: 'un range',
    function: 'une fonction' };
  const nomType = v => NOMS_TYPES[typeDe(v)];

  function texteDecimal(x) {
    if (Number.isNaN(x)) return 'nan';
    if (!Number.isFinite(x)) return x > 0 ? 'inf' : '-inf';
    if (x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
    const [mantisse, exposant] = Math.abs(x).toExponential().split('e');
    const chiffres = mantisse.replace('.', '');
    const e = Number(exposant);
    const s = x < 0 ? '-' : '';
    if (e < -4 || e >= 16) {
      const m = chiffres.length > 1 ? chiffres[0] + '.' + chiffres.slice(1) : chiffres;
      return `${s}${m}e${e < 0 ? '-' : '+'}${String(Math.abs(e)).padStart(2, '0')}`;
    }
    if (e < 0) return s + '0.' + '0'.repeat(-e - 1) + chiffres;
    if (chiffres.length <= e + 1) return s + chiffres.padEnd(e + 1, '0') + '.0';
    return s + chiffres.slice(0, e + 1) + '.' + chiffres.slice(e + 1);
  }

  function texte(v, dansListe) {
    if (v === null) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'bigint') return v.toString();
    if (typeof v === 'number') return texteDecimal(v);
    if (typeof v === 'string') {
      if (!dansListe) return v;
      const q = v.includes("'") && !v.includes('"') ? '"' : "'";
      return q + v.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t').split(q).join('\\' + q) + q;
    }
    if (Array.isArray(v)) return '[' + v.map(e => (e === v ? '[...]' : texte(e, true))).join(', ') + ']';
    if (estSuite(v)) return v.pas === 1n ? `range(${v.debut}, ${v.fin})` : `range(${v.debut}, ${v.fin}, ${v.pas})`;
    return `<fonction ${v.nom}>`;
  }

  function vrai(v) {
    if (v === null || v === false || v === '' || v === 0n || v === 0) return false;
    if (Array.isArray(v)) return v.length > 0;
    if (estSuite(v)) return longueurSuite(v) > 0n;
    return true;
  }

  const estNombre = v => typeof v === 'bigint' || typeof v === 'number' || typeof v === 'boolean';
  const enNombre = v => (typeof v === 'boolean' ? (v ? 1n : 0n) : v);

  function longueurSuite(s) {
    const ecart = s.pas > 0n ? s.fin - s.debut : s.debut - s.fin;
    const pas = s.pas > 0n ? s.pas : -s.pas;
    return ecart <= 0n ? 0n : (ecart + pas - 1n) / pas;
  }

  function egal(a, b) {
    if (estNombre(a) && estNombre(b)) return enNombre(a) == enNombre(b); // int et float : 1 == 1.0
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => egal(x, b[i]));
    return a === b;
  }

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

  function nomProche(nom, noms) {
    const simple = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let meilleur = null;
    let score = Infinity;
    for (const n of noms) {
      const d = distance(simple(nom), simple(n));
      if (d < score) { score = d; meilleur = n; }
    }
    return score <= Math.max(1, Math.floor(nom.length / 4)) ? meilleur : null;
  }

  // ---------------------------------------------------------------- Exécution

  /* executer(code, options)
   *   options.fonctions : { nom: fn(ligne) } fonctions du jeu, sans argument
   *   options.etape(ligne, note) : appelée après chaque instruction
   *   options.afficher(texte, ligne) : appelée par print()
   *   options.limite : nombre maximal d'instructions
   * Lève une ErreurPython ; type « BoucleInfinie » si la limite est atteinte.
   */
  function executer(code, options) {
    const programme = analyser(code);
    const etape = options.etape || (() => {});
    const afficher = options.afficher || (() => {});
    const limite = options.limite || 5000;
    const globales = new Map();
    const natives = new Map();
    let compteur = 0;
    let profondeur = 0;

    const erreur = (type, message, ligne) => { throw new ErreurPython(type, message, ligne); };

    function nombreArgs(nom, args, min, max, ligne) {
      if (args.length < min || args.length > max) {
        const attendu = min === max ? String(min) : `${min} à ${max}`;
        erreur('TypeError', `${nom}() attend ${attendu} valeur${max > 1 ? 's' : ''} entre parenthèses, et en reçoit ${args.length}.`, ligne);
      }
    }
    const ajouter = (nom, appel) => natives.set(nom, { genre: 'native', nom, appel });

    for (const [nom, f] of Object.entries(options.fonctions || {})) {
      ajouter(nom, (args, ligne) => {
        if (args.length) {
          erreur('TypeError', `${nom}() ne prend rien entre ses parenthèses. Pour répéter une action, utiliser une boucle.`, ligne);
        }
        const r = f(ligne);
        return r === undefined ? null : r;
      });
    }
    ajouter('print', (args, ligne) => { afficher(args.map(a => texte(a)).join(' '), ligne); return null; });
    ajouter('range', (args, ligne) => {
      nombreArgs('range', args, 1, 3, ligne);
      const n = args.map(a => {
        if (typeof a !== 'bigint' && typeof a !== 'boolean') erreur('TypeError', `range() attend un nombre entier, pas ${nomType(a)}.`, ligne);
        return enNombre(a);
      });
      const s = { genre: 'range', debut: n.length > 1 ? n[0] : 0n, fin: n.length > 1 ? n[1] : n[0], pas: n.length > 2 ? n[2] : 1n };
      if (s.pas === 0n) erreur('ValueError', 'Le pas de range() ne peut pas valoir 0.', ligne);
      return s;
    });
    ajouter('len', (args, ligne) => {
      nombreArgs('len', args, 1, 1, ligne);
      const v = args[0];
      if (typeof v === 'string') return BigInt([...v].length);
      if (Array.isArray(v)) return BigInt(v.length);
      if (estSuite(v)) return longueurSuite(v);
      return erreur('TypeError', `len() ne s’applique pas à ${nomType(v)}.`, ligne);
    });
    ajouter('int', (args, ligne) => {
      nombreArgs('int', args, 1, 1, ligne);
      const v = args[0];
      if (typeof v === 'string') {
        if (!/^\s*[+-]?\d+\s*$/.test(v)) erreur('ValueError', `int() ne peut pas convertir "${v}" en nombre entier.`, ligne);
        return BigInt(v.trim().replace(/^\+/, ''));
      }
      if (typeof v === 'number') {
        if (!Number.isFinite(v)) erreur('ValueError', 'Ce nombre ne peut pas devenir un entier.', ligne);
        return BigInt(Math.trunc(v));
      }
      if (estNombre(v)) return enNombre(v);
      return erreur('TypeError', `int() ne s’applique pas à ${nomType(v)}.`, ligne);
    });
    ajouter('float', (args, ligne) => {
      nombreArgs('float', args, 1, 1, ligne);
      const v = args[0];
      if (typeof v === 'string') {
        if (!/^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?\s*$/.test(v)) erreur('ValueError', `float() ne peut pas convertir "${v}" en nombre décimal.`, ligne);
        return Number(v);
      }
      if (estNombre(v)) return Number(enNombre(v));
      return erreur('TypeError', `float() ne s’applique pas à ${nomType(v)}.`, ligne);
    });
    ajouter('str', (args, ligne) => { nombreArgs('str', args, 1, 1, ligne); return texte(args[0]); });
    ajouter('bool', (args, ligne) => { nombreArgs('bool', args, 1, 1, ligne); return vrai(args[0]); });
    ajouter('abs', (args, ligne) => {
      nombreArgs('abs', args, 1, 1, ligne);
      if (!estNombre(args[0])) erreur('TypeError', `abs() ne s’applique pas à ${nomType(args[0])}.`, ligne);
      const v = enNombre(args[0]);
      return typeof v === 'number' ? Math.abs(v) : v < 0n ? -v : v;
    });
    for (const [nom, garde] of [['min', '<'], ['max', '>']]) {
      ajouter(nom, (args, ligne) => {
        const liste = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        if (!liste.length || (args.length === 1 && !Array.isArray(args[0]))) erreur('TypeError', `${nom}() attend plusieurs valeurs, ou une liste.`, ligne);
        return liste.reduce((a, b) => (comparer(garde, b, a, ligne) ? b : a));
      });
    }
    ajouter('input', (args, ligne) => erreur('NameError', 'input() n’est pas disponible dans le jeu : le robot se débrouille seul.', ligne));

    function comparer(o, a, b, ligne) {
      if (o === '==') return egal(a, b);
      if (o === '!=') return !egal(a, b);
      if (o === 'in' || o === 'not in') {
        let r;
        if (typeof b === 'string') {
          if (typeof a !== 'string') erreur('TypeError', `Impossible de chercher ${nomType(a)} dans une chaîne.`, ligne);
          r = b.includes(a);
        } else if (Array.isArray(b)) r = b.some(x => egal(x, a));
        else if (estSuite(b)) {
          const v = estNombre(a) ? enNombre(a) : null;
          const n = typeof v === 'number' && Number.isInteger(v) ? BigInt(v) : v;
          r = typeof n === 'bigint' && (b.pas > 0n ? n >= b.debut && n < b.fin : n <= b.debut && n > b.fin) && (n - b.debut) % b.pas === 0n;
        } else erreur('TypeError', `« in » ne s’applique pas à ${nomType(b)}.`, ligne);
        return o === 'in' ? r : !r;
      }
      let x = a;
      let y = b;
      if (estNombre(a) && estNombre(b)) { x = enNombre(a); y = enNombre(b); }
      else if (!(typeof a === 'string' && typeof b === 'string')) {
        erreur('TypeError', `Impossible de comparer ${nomType(a)} et ${nomType(b)} avec « ${o} ».`, ligne);
      }
      return o === '<' ? x < y : o === '>' ? x > y : o === '<=' ? x <= y : x >= y;
    }

    function tropGrand(ligne) { erreur('OverflowError', 'Le résultat est trop grand pour le jeu.', ligne); }
    const taille = n => n.toString(16).length;

    function repeter(v, n, ligne) {
      const fois = n > 0n ? n : 0n;
      if (BigInt(v.length) * fois > BigInt(TAILLE_MAX)) tropGrand(ligne);
      if (typeof v === 'string') return v.repeat(Number(fois));
      let r = [];
      for (let i = 0n; i < fois; i++) r = r.concat(v);
      return r;
    }

    function calculer(o, a, b, ligne) {
      if (estNombre(a) && estNombre(b)) {
        const x = enNombre(a);
        const y = enNombre(b);
        if ((o === '/' || o === '//' || o === '%') && y == 0) erreur('ZeroDivisionError', 'Division par zéro impossible.', ligne);
        if (typeof x === 'bigint' && typeof y === 'bigint') {
          switch (o) {
            case '+': return x + y;
            case '-': return x - y;
            case '*': if (taille(x) + taille(y) > TAILLE_MAX) tropGrand(ligne); return x * y;
            case '/': return Number(x) / Number(y);
            case '%': { const r = x % y; return r !== 0n && (r < 0n) !== (y < 0n) ? r + y : r; }
            case '//': { const r = x % y; return r !== 0n && (r < 0n) !== (y < 0n) ? x / y - 1n : x / y; }
            default:
              if (y < 0n) {
                if (x === 0n) erreur('ZeroDivisionError', '0 ne peut pas être élevé à une puissance négative.', ligne);
                return Number(x) ** Number(y);
              }
              if (BigInt(taille(x)) * y > BigInt(TAILLE_MAX)) {
                if (x === 0n || x === 1n) return x;
                if (x === -1n) return y % 2n ? -1n : 1n;
                tropGrand(ligne);
              }
              return x ** y;
          }
        }
        const f = Number(x);
        const g = Number(y);
        if (o === '+') return f + g;
        if (o === '-') return f - g;
        if (o === '*') return f * g;
        if (o === '/') return f / g;
        if (o === '**') {
          if (f === 0 && g < 0) erreur('ZeroDivisionError', '0 ne peut pas être élevé à une puissance négative.', ligne);
          if (f < 0 && !Number.isInteger(g)) erreur('ValueError', 'Ce calcul donne un nombre complexe, absent du jeu.', ligne);
          return f ** g;
        }
        let reste = f % g;
        let quotient = (f - reste) / g;
        if (reste !== 0) { if ((g < 0) !== (reste < 0)) { reste += g; quotient -= 1; } } else reste = g < 0 ? -0 : 0;
        if (o === '%') return reste;
        const bas = Math.floor(quotient);
        return quotient - bas > 0.5 ? bas + 1 : bas;
      }
      if (o === '+') {
        if (typeof a === 'string' && typeof b === 'string') {
          if (a.length + b.length > TAILLE_MAX) tropGrand(ligne);
          return a + b;
        }
        if (Array.isArray(a) && Array.isArray(b)) {
          if (a.length + b.length > TAILLE_MAX) tropGrand(ligne);
          return a.concat(b);
        }
        if (typeof a === 'string' || typeof b === 'string') {
          erreur('TypeError', `Impossible d’ajouter ${nomType(a)} et ${nomType(b)}. Convertir avec str() ou int(), ou séparer par une virgule dans print().`, ligne);
        }
      }
      if (o === '*') {
        const entier = v => typeof v === 'bigint' || typeof v === 'boolean';
        if ((typeof a === 'string' || Array.isArray(a)) && entier(b)) return repeter(a, enNombre(b), ligne);
        if ((typeof b === 'string' || Array.isArray(b)) && entier(a)) return repeter(b, enNombre(a), ligne);
      }
      return erreur('TypeError', `Le calcul « ${o} » est impossible entre ${nomType(a)} et ${nomType(b)}.`, ligne);
    }

    function position(v, i, ligne) {
      if (typeof i !== 'bigint' && typeof i !== 'boolean') erreur('TypeError', `Un indice doit être un entier, pas ${nomType(i)}.`, ligne);
      let n = enNombre(i);
      if (n < 0n) n += BigInt(v.length);
      if (n < 0n || n >= BigInt(v.length)) erreur('IndexError', `L’indice ${texte(i)} n’existe pas : il y a ${v.length} élément(s), numérotés à partir de 0.`, ligne);
      return Number(n);
    }

    const METHODES = {
      str: { upper: s => s.toUpperCase(), lower: s => s.toLowerCase(), strip: s => s.trim() },
      list: { append: (l, v) => { if (l.length >= TAILLE_MAX) tropGrand(); l.push(v); return null; } }
    };

    function lire(nom, portee, ligne) {
      if (portee && portee.fonction.locales.has(nom)) {
        if (portee.valeurs.has(nom)) return portee.valeurs.get(nom);
        erreur('UnboundLocalError', `Dans la fonction, la variable « ${nom} » est utilisée avant d’avoir reçu une valeur.`, ligne);
      }
      for (let q = portee && portee.parent; q; q = q.parent) if (q.valeurs.has(nom)) return q.valeurs.get(nom);
      if (globales.has(nom)) return globales.get(nom);
      if (natives.has(nom)) return natives.get(nom);
      const connus = [...(portee ? portee.valeurs.keys() : []), ...globales.keys(), ...natives.keys(), 'True', 'False', 'while', 'for', 'if', 'else', 'not'];
      const proche = nomProche(nom, connus);
      return erreur('NameError', `« ${nom} » n’existe pas.` + (proche ? ` Le bon nom est peut-être « ${proche} ».` : ' Vérifier l’orthographe, ou créer la variable avant de l’utiliser.'), ligne);
    }

    function appeler(f, args, ligne) {
      if (!estFonction(f)) erreur('TypeError', `${nomType(f)[0].toUpperCase()}${nomType(f).slice(1)} ne s’appelle pas avec des parenthèses.`, ligne);
      if (f.genre === 'native') return f.appel(args, ligne);
      const { noeud } = f;
      if (args.length !== noeud.parametres.length) nombreArgs(f.nom, args, noeud.parametres.length, noeud.parametres.length, ligne);
      if (++profondeur > 100) erreur('RecursionError', `La fonction ${f.nom}() s’appelle elle-même sans fin.`, ligne);
      const portee = { fonction: noeud, valeurs: new Map(), parent: f.parent };
      noeud.parametres.forEach((nom, i) => portee.valeurs.set(nom, args[i]));
      const r = bloc(noeud.corps, portee);
      profondeur--;
      return r && typeof r === 'object' ? r.retour : null;
    }

    function evaluer(e, portee) {
      switch (e.n) {
        case 'valeur': return e.v;
        case 'nom': {
          const v = lire(e.v, portee, e.ligne);
          if (estFonction(v)) erreur('Parenthèses', `Il manque les parenthèses : écrire ${e.v}(). Sans elles, Python ne lance pas la fonction.`, e.ligne);
          return v;
        }
        case 'liste': return e.elements.map(x => evaluer(x, portee));
        case 'ou': { const g = evaluer(e.g, portee); return vrai(g) ? g : evaluer(e.d, portee); }
        case 'et': { const g = evaluer(e.g, portee); return vrai(g) ? evaluer(e.d, portee) : g; }
        case 'non': return !vrai(evaluer(e.v, portee));
        case 'ternaire': return evaluer(vrai(evaluer(e.condition, portee)) ? e.oui : e.non, portee);
        case 'signe': {
          const v = evaluer(e.v, portee);
          if (!estNombre(v)) erreur('TypeError', `Le signe « ${e.op} » ne s’applique pas à ${nomType(v)}.`, e.ligne);
          return e.op === '-' ? -enNombre(v) : enNombre(v);
        }
        case 'calcul': { const g = evaluer(e.g, portee); return calculer(e.op, g, evaluer(e.d, portee), e.ligne); }
        case 'comparer': {
          let g = evaluer(e.premier, portee);
          for (const { o, v } of e.suite) {
            const d = evaluer(v, portee);
            if (!comparer(o, g, d, e.ligne)) return false;
            g = d;
          }
          return true;
        }
        case 'appel': {
          if (e.f.n === 'methode') {
            const objet = evaluer(e.f.v, portee);
            const type = typeDe(objet);
            const methode = METHODES[type] && Object.hasOwn(METHODES[type], e.f.nom) && METHODES[type][e.f.nom];
            if (!methode) erreur('AttributeError', `La méthode « ${e.f.nom} » n’est pas disponible pour ${nomType(objet)}.`, e.ligne);
            const args = e.args.map(a => evaluer(a, portee));
            nombreArgs(e.f.nom, args, methode.length - 1, methode.length - 1, e.ligne);
            return methode(objet, ...args);
          }
          const f = e.f.n === 'nom' ? lire(e.f.v, portee, e.f.ligne) : evaluer(e.f, portee);
          return appeler(f, e.args.map(a => evaluer(a, portee)), e.ligne);
        }
        case 'methode': return erreur('Parenthèses', `Il manque les parenthèses après « ${e.nom} ».`, e.ligne);
        case 'indice': {
          const v = evaluer(e.v, portee);
          if (typeof v !== 'string' && !Array.isArray(v)) erreur('TypeError', `Les crochets ne s’appliquent pas à ${nomType(v)}.`, e.ligne);
          const s = typeof v === 'string' ? [...v] : v;
          return s[position(s, evaluer(e.i, portee), e.ligne)];
        }
        case 'tranche': {
          const v = evaluer(e.v, portee);
          if (typeof v !== 'string' && !Array.isArray(v)) erreur('TypeError', `Les crochets ne s’appliquent pas à ${nomType(v)}.`, e.ligne);
          const s = typeof v === 'string' ? [...v] : v;
          const borne = (x, defaut) => {
            if (!x) return defaut;
            const n = evaluer(x, portee);
            if (n === null) return defaut;
            if (typeof n !== 'bigint' && typeof n !== 'boolean') erreur('TypeError', `Un indice doit être un entier, pas ${nomType(n)}.`, e.ligne);
            return Number(enNombre(n));
          };
          const r = s.slice(borne(e.debut, 0), borne(e.fin, s.length));
          return typeof v === 'string' ? r.join('') : r;
        }
        default: return erreur('SyntaxError', 'Expression inconnue.', e.ligne);
      }
    }

    function affecter(cible, valeur, portee) {
      if (cible.n === 'nom') (portee ? portee.valeurs : globales).set(cible.v, valeur);
      else {
        const v = evaluer(cible.v, portee);
        if (!Array.isArray(v)) erreur('TypeError', `Impossible de modifier un élément de ${nomType(v)}.`, cible.ligne);
        v[position(v, evaluer(cible.i, portee), cible.ligne)] = valeur;
      }
    }

    function compter(ligne) {
      if (++compteur > limite) {
        erreur('BoucleInfinie', 'Le programme ne s’arrête pas : une boucle tourne sans fin. Vérifier que sa condition finit par changer.', ligne);
      }
    }

    function variables(portee) {
      const r = {};
      for (const m of portee ? [globales, portee.valeurs] : [globales]) {
        for (const [nom, v] of m) if (!estFonction(v)) r[nom] = texte(v, true);
      }
      return r;
    }
    const signaler = (ligne, note, portee) => etape(ligne, note, variables(portee));

    function condition(e, ligne, motCle, portee) {
      compter(ligne);
      const r = vrai(evaluer(e, portee));
      signaler(ligne, `La condition du « ${motCle} » est ${r ? 'vraie (True)' : 'fausse (False)'}.`, portee);
      return r;
    }

    function bloc(corps, portee) {
      for (const s of corps) {
        const r = instruction(s, portee);
        if (r) return r;
      }
      return null;
    }

    // Renvoie null, 'break', 'continue' ou { retour }.
    function instruction(s, portee) {
      switch (s.n) {
        case 'si': {
          for (let i = 0; i < s.cas.length; i++) {
            const c = s.cas[i];
            if (condition(c.condition, c.ligne, i ? 'elif' : 'if', portee)) return bloc(c.corps, portee);
          }
          return s.sinon ? bloc(s.sinon, portee) : null;
        }
        case 'tantque':
          while (condition(s.condition, s.ligne, 'while', portee)) {
            const r = bloc(s.corps, portee);
            if (r === 'break') break;
            if (r && r !== 'continue') return r;
          }
          return null;
        case 'pour': {
          const suite = evaluer(s.suite, portee);
          let suivant;
          if (estSuite(suite)) {
            const n = longueurSuite(suite);
            suivant = i => (BigInt(i) < n ? { v: suite.debut + BigInt(i) * suite.pas } : null);
          } else if (typeof suite === 'string') {
            const lettres = [...suite];
            suivant = i => (i < lettres.length ? { v: lettres[i] } : null);
          } else if (Array.isArray(suite)) suivant = i => (i < suite.length ? { v: suite[i] } : null);
          else erreur('TypeError', `« for » ne peut pas parcourir ${nomType(suite)}. Écrire for ${s.cible} in range(${typeof suite === 'bigint' ? suite : 5}):`, s.ligne);
          for (let i = 0; ; i++) {
            const e = suivant(i);
            if (!e) break;
            compter(s.ligne);
            affecter({ n: 'nom', v: s.cible }, e.v, portee);
            signaler(s.ligne, `Tour n° ${i + 1} de la boucle : ${s.cible} vaut ${texte(e.v, true)}.`, portee);
            const r = bloc(s.corps, portee);
            if (r === 'break') break;
            if (r && r !== 'continue') return r;
          }
          return null;
        }
        case 'def':
          compter(s.ligne);
          affecter({ n: 'nom', v: s.nom }, { genre: 'def', nom: s.nom, noeud: s, parent: portee }, portee);
          signaler(s.ligne, `La fonction ${s.nom}() est mémorisée.`, portee);
          return null;
        case 'affecter': {
          compter(s.ligne);
          const v = evaluer(s.valeur, portee);
          s.cibles.forEach(c => affecter(c, v, portee));
          signaler(s.ligne, s.cibles.map(c => (c.n === 'nom' ? `${c.v} vaut maintenant ${texte(v, true)}.` : 'La liste est modifiée.')).join(' '), portee);
          return null;
        }
        case 'expression':
          compter(s.ligne);
          evaluer(s.valeur, portee);
          return null;
        case 'retour':
          compter(s.ligne);
          return { retour: s.valeur ? evaluer(s.valeur, portee) : null };
        case 'passe': compter(s.ligne); return null;
        default: compter(s.ligne); return s.n;
      }
    }

    bloc(programme, null);
  }

  // Lignes de code réelles : ni vides, ni commentaires.
  const compterLignes = code => code.split('\n').filter(l => /^\s*[^\s#]/.test(l)).length;

  return { executer, analyser, compterLignes, ErreurPython };
});
