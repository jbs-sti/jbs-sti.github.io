/* Interface du jeu du robot : éditeur, carte, lecture pas à pas. */
(function () {
  'use strict';
  const racine = document.getElementById('jeu-robot');
  if (!racine) return;
  const { NIVEAUX, DIRECTIONS, lireCarte, simuler } = window.MoteurRobot;
  const { compterLignes } = window.MiniPython;
  const CLE = 'jeu-robot-v1';
  const CASE = 60;
  const $ = s => racine.querySelector(s);

  // Modèles insérés par les boutons de commande ; le reste s'écrit nom().
  const MODELES = {
    for: ['for', 'for i in range(3):\n    '], while: ['while', 'while not arrive():\n    '],
    if: ['if', 'if :\n    '], elif: ['elif', 'elif :\n    '], else: ['else', 'else:\n    '],
    print: ['print()', 'print()']
  };
  const TESTS = new Set(['sur_paquet', 'arrive', 'mur_devant', 'mur_droite', 'mur_gauche']);

  // --- Sauvegarde : dans ce navigateur seulement -------------------------
  let sauvegarde = { faits: [], codes: {} };
  try {
    const lu = JSON.parse(localStorage.getItem(CLE));
    if (lu && Array.isArray(lu.faits) && lu.codes && typeof lu.codes === 'object') sauvegarde = lu;
  } catch (e) { /* stockage indisponible : la partie n'est pas conservée */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(sauvegarde)); } catch (e) { /* idem */ } };

  // --- État ---------------------------------------------------------------
  let numero = 0;
  let carte = 0;
  let course = null; // { resultats, carte, etape }
  let minuterie = null;
  let angle = 0;
  const niveau = () => NIVEAUX[numero];

  const el = (nom, attributs, ...enfants) => {
    const svg = ['svg', 'g', 'rect', 'path', 'circle', 'line', 'title', 'text'].includes(nom);
    const e = svg ? document.createElementNS('http://www.w3.org/2000/svg', nom) : document.createElement(nom);
    for (const [k, v] of Object.entries(attributs || {})) e.setAttribute(k, v);
    e.append(...enfants);
    return e;
  };

  // Espaces insécables devant les signes doubles et dans les guillemets.
  const typo = t => t.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1');

  // --- Carte --------------------------------------------------------------
  let vue = null;
  function dessiner() {
    const c = lireCarte(niveau().cartes[carte]);
    // Une rangée de murs autour de la carte : le bord bloque le robot.
    const svg = el('svg', { viewBox: `${-CASE / 2} ${-CASE / 2} ${(c.largeur + 1) * CASE} ${(c.hauteur + 1) * CASE}`, role: 'img' });
    svg.append(el('rect', { class: 'jr-mur', x: -CASE / 2, y: -CASE / 2, width: (c.largeur + 1) * CASE, height: (c.hauteur + 1) * CASE }));
    for (let y = 0; y < c.hauteur; y++) {
      for (let x = 0; x < c.largeur; x++) {
        if (!c.murs.has(`${x},${y}`)) svg.append(el('rect', { class: 'jr-sol', x: x * CASE, y: y * CASE, width: CASE, height: CASE }));
      }
    }
    const placer = (cle, classe, ...formes) => {
      const [x, y] = cle.split(',').map(Number);
      const g = el('g', { class: classe, transform: `translate(${x * CASE} ${y * CASE})` }, ...formes);
      svg.append(g);
      return g;
    };
    placer(c.arrivee, 'jr-serveur',
      ...[8, 23, 38].flatMap(y => [
        el('rect', { class: 'jr-trait', x: 10, y, width: 40, height: 13, rx: 2 }),
        el('circle', { class: 'jr-plein', cx: 18, cy: y + 6.5, r: 2.2 }),
        el('line', { class: 'jr-trait', x1: 28, y1: y + 6.5, x2: 43, y2: y + 6.5 })
      ]));
    const paquets = new Map();
    for (const cle of c.paquets) {
      paquets.set(cle, placer(cle, 'jr-paquet',
        el('rect', { class: 'jr-trait', x: 11, y: 17, width: 38, height: 27, rx: 2 }),
        el('path', { class: 'jr-trait', d: 'M11 18 L30 33 L49 18', style: 'fill:none' })));
    }
    const tour = el('g', { class: 'jr-robot-tour' },
      el('rect', { class: 'jr-robot-corps', x: -18, y: -18, width: 36, height: 36, rx: 9 }),
      el('path', { class: 'jr-plein', d: 'M-9 -9 L13 0 L-9 9 Z' }));
    const robot = el('g', { class: 'jr-robot' }, tour);
    svg.append(robot);
    angle = c.depart.d * 90;
    vue = { c, svg, robot, tour, paquets };
    $('.jr-carte').replaceChildren(svg);
    $('.jr-cartes').hidden = niveau().cartes.length < 2;
    $('.jr-cartes').replaceChildren(...niveau().cartes.map((_, i) => {
      const r = course && course.resultats[i];
      const vu = r && (i < course.carte || (i === course.carte && course.etape >= r.etapes.length - 1));
      const b = el('button', { type: 'button', 'aria-pressed': String(i === carte) }, `Carte ${i + 1}${vu ? (r.reussi ? ' ✓' : ' ✗') : ''}`);
      b.addEventListener('click', () => { arreter(); course = null; carte = i; dessiner(); montrerDepart(); message(); boutons(); });
      return b;
    }));
  }

  function montrer(e, anime) {
    vue.svg.classList.toggle('jr-fige', !anime);
    // Toujours pivoter par le chemin le plus court.
    let ecart = (e.d * 90 - angle) % 360;
    if (ecart > 180) ecart -= 360;
    if (ecart < -180) ecart += 360;
    angle += ecart;
    vue.robot.style.transform = `translate(${(e.x + 0.5) * CASE}px, ${(e.y + 0.5) * CASE}px)`;
    vue.tour.style.transform = `rotate(${angle}deg)`;
    vue.svg.classList.remove('jr-choc');
    const restants = new Set(e.restants);
    for (const [cle, g] of vue.paquets) g.style.display = restants.has(cle) ? '' : 'none';
    const n = restants.size;
    const position = `ligne ${e.y + 1}, colonne ${e.x + 1}, tourné ${DIRECTIONS[e.d]}`;
    vue.svg.setAttribute('aria-label', `Carte de ${vue.c.hauteur} lignes et ${vue.c.largeur} colonnes. Robot : ${position}. Paquets restants : ${n}.`);
    $('.jr-position').textContent = position + (vue.paquets.size ? `. Paquets restants : ${n}` : '') + '.';
    $('.jr-note').textContent = typo(e.note);
    const variables = Object.entries(e.variables);
    $('.jr-variables').hidden = !variables.length;
    $('.jr-variables code').textContent = variables.map(([k, v]) => `${k} = ${v}`).join('   ');
    $('.jr-sortie').hidden = !e.sortie.length;
    $('.jr-sortie').textContent = e.sortie.join('\n');
    surligner(e.ligne, false);
  }

  function montrerDepart() {
    const d = vue.c.depart;
    montrer({ ...d, ligne: 0, note: 'Le robot attend le programme.', restants: [...vue.c.paquets], sortie: [], variables: {} }, false);
  }

  // --- Éditeur --------------------------------------------------------------
  const zone = $('.jr-code');
  let bande = { ligne: 0, erreur: false };

  function colorer(code) {
    const morceaux = [];
    const re = /(#[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|\b(if|elif|else|while|for|in|def|return|break|continue|pass|and|or|not|True|False|None)\b/g;
    let fin = 0;
    for (const m of code.matchAll(re)) {
      morceaux.push(code.slice(fin, m.index),
        el('span', { class: m[1] ? 'jr-commentaire' : m[2] ? 'jr-chaine' : 'jr-mot' }, m[0]));
      fin = m.index + m[0].length;
    }
    morceaux.push(code.slice(fin) + '\n');
    return morceaux;
  }

  function peindre() {
    const n = zone.value.split('\n').length;
    $('.jr-texte').replaceChildren(...colorer(zone.value));
    $('.jr-numeros').replaceChildren(...Array.from({ length: n }, (_, i) => {
      const active = i + 1 === bande.ligne;
      return el('span', active ? { class: bande.erreur ? 'jr-ligne-erreur' : 'jr-ligne-active' } : {}, String(i + 1));
    }));
    const b = $('.jr-bande');
    b.hidden = !bande.ligne;
    b.classList.toggle('jr-bande-erreur', bande.erreur);
    defiler();
  }
  function defiler() {
    $('.jr-numeros').scrollTop = zone.scrollTop;
    $('.jr-texte').style.transform = `translate(${-zone.scrollLeft}px, ${-zone.scrollTop}px)`;
    $('.jr-bande').style.top = `${8 + (bande.ligne - 1) * 24 - zone.scrollTop}px`;
  }
  function surligner(ligne, erreur) {
    bande = { ligne, erreur };
    if (ligne) {
      const haut = (ligne - 1) * 24;
      if (haut < zone.scrollTop) zone.scrollTop = haut;
      else if (haut + 40 > zone.scrollTop + zone.clientHeight) zone.scrollTop = haut + 40 - zone.clientHeight;
    }
    peindre();
  }

  // Passe par l'édition native quand c'est possible, pour garder Ctrl+Z.
  function inserer(texte) {
    zone.focus();
    if (!document.execCommand || !document.execCommand('insertText', false, texte)) {
      zone.setRangeText(texte, zone.selectionStart, zone.selectionEnd, 'end');
      zone.dispatchEvent(new Event('input'));
    }
  }

  function modifie() {
    sauvegarde.codes[numero] = zone.value;
    sauver();
    if (course) { arreter(); course = null; dessiner(); montrerDepart(); }
    bande = { ligne: 0, erreur: false };
    message();
    boutons();
    peindre();
  }

  zone.addEventListener('input', modifie);
  zone.addEventListener('scroll', defiler);
  let sortieTab = false; // Échap puis Tab : quitter l'éditeur au clavier
  zone.addEventListener('keydown', e => {
    const { selectionStart: a, selectionEnd: b, value } = zone;
    const debut = value.lastIndexOf('\n', a - 1) + 1;
    const avant = value.slice(debut, a);
    if (e.key === 'Escape') { sortieTab = true; return; }
    if (e.key === 'Tab' && !sortieTab && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      if (a === b && !e.shiftKey) inserer(' '.repeat(4 - (avant.length % 4)));
      else {
        // Décaler toutes les lignes sélectionnées.
        const suite = value.indexOf('\n', Math.max(a, b - (b > a && value[b - 1] === '\n' ? 1 : 0)));
        const fin = suite < 0 ? value.length : suite;
        const bloc = value.slice(debut, fin);
        const neuf = bloc.split('\n').map(l => (e.shiftKey ? l.replace(/^ {1,4}/, '') : l ? '    ' + l : l)).join('\n');
        if (neuf !== bloc) {
          zone.setSelectionRange(debut, fin);
          inserer(neuf);
          if (a === b) {
            const c = Math.max(debut, a + neuf.length - bloc.length);
            zone.setSelectionRange(c, c);
          } else zone.setSelectionRange(debut, debut + neuf.length);
        }
      }
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      lancer();
    } else if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      const retrait = /^ */.exec(avant)[0];
      inserer('\n' + retrait + (/:\s*(#.*)?$/.test(avant) ? '    ' : ''));
    } else if (e.key === 'Backspace' && a === b && avant && /^ +$/.test(avant)) {
      e.preventDefault();
      zone.setSelectionRange(a - (avant.length % 4 || 4), a);
      if (!document.execCommand || !document.execCommand('delete')) {
        zone.setRangeText('');
        zone.dispatchEvent(new Event('input'));
      }
    }
    sortieTab = false;
  });
  zone.addEventListener('paste', e => {
    const t = e.clipboardData && e.clipboardData.getData('text/plain');
    if (!t) return;
    e.preventDefault();
    inserer(t.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/\u00a0/g, ' '));
  });

  function ajouterCommande(nom) {
    if (TESTS.has(nom)) { inserer(nom + '()'); return; }
    const modele = MODELES[nom] ? MODELES[nom][1] : nom + '()';
    // Une ligne vide attend déjà sous le curseur (bloc d'un if) : l'utiliser.
    const bout = zone.value.slice(zone.selectionEnd);
    const vide = /^\n[ ]*(?=\n|$)/.exec(bout);
    if (vide && /:\s*$/.test(zone.value.slice(0, zone.selectionEnd).split('\n').pop())) {
      const c = zone.selectionEnd + vide[0].length;
      zone.setSelectionRange(c, c);
    }
    const { selectionStart: a, value } = zone;
    const avant = value.slice(value.lastIndexOf('\n', a - 1) + 1, a);
    const retrait = /^ */.exec(avant)[0];
    const nouvelle = avant.trim() ? '\n' + retrait + (/:\s*$/.test(avant) ? '    ' : '') : '';
    const decalage = nouvelle ? nouvelle.slice(1) : retrait;
    inserer(nouvelle + modele.replace(/\n/g, '\n' + decalage));
    // Placer le curseur là où il reste quelque chose à écrire.
    const recul = nom === 'if' || nom === 'elif' ? modele.length + decalage.length - modele.indexOf(':') : nom === 'print' ? 1 : 0;
    if (recul) zone.setSelectionRange(zone.selectionStart - recul, zone.selectionStart - recul);
  }

  // --- Exécution -----------------------------------------------------------
  function message(classe, texte, bouton) {
    const m = $('.jr-message');
    m.className = 'jr-message' + (classe ? ' ' + classe : '');
    m.replaceChildren();
    m.hidden = !texte;
    if (!texte) return;
    m.append(el('p', {}, typo(texte)));
    if (bouton) m.append(bouton);
  }

  function boutons() {
    const fini = course && course.fini;
    $('.jr-lancer').textContent = minuterie ? 'Pause' : course && !fini ? 'Continuer' : 'Lancer';
    $('.jr-pas').disabled = Boolean(minuterie) || Boolean(fini);
    $('.jr-retour').disabled = Boolean(minuterie) || !course || course.etape === 0;
    $('.jr-raz').disabled = !course;
  }

  function arreter() { clearTimeout(minuterie); minuterie = null; }

  function preparer() {
    const resultats = [];
    for (const dessin of niveau().cartes) {
      const r = simuler(zone.value, niveau(), dessin);
      resultats.push(r);
      if (!r.reussi) break;
    }
    course = { resultats, carte: 0, etape: 0, fini: false };
    carte = 0;
    message();
    dessiner();
    montrer(resultats[0].etapes[0], false);
  }

  function avancerEtape(anime) {
    const r = course.resultats[course.carte];
    if (course.etape < r.etapes.length - 1) {
      course.etape++;
      montrer(r.etapes[course.etape], anime);
      // La dernière étape et le verdict arrivent ensemble.
      if (course.etape < r.etapes.length - 1 || (r.reussi && course.carte < course.resultats.length - 1)) return;
    } else if (r.reussi && course.carte < course.resultats.length - 1) {
      course.carte++;
      course.etape = 0;
      carte = course.carte;
      dessiner();
      const suivante = course.resultats[course.carte];
      montrer(suivante.etapes[0], false);
      if (suivante.etapes.length > 1) return;
    }
    conclure();
  }

  function conclure() {
    arreter();
    course.fini = true;
    const r = course.resultats[course.carte];
    const n = niveau();
    const position = $('.jr-carte').firstChild;
    $('.jr-cartes').querySelectorAll('button').forEach((b, i) => {
      if (i <= course.carte) b.textContent = `Carte ${i + 1} ${course.resultats[i].reussi ? '✓' : '✗'}`;
    });
    if (!r.reussi) {
      if (r.ligne) surligner(r.ligne, true);
      if (r.type === 'Mur') position.classList.add('jr-choc');
      const ou = n.cartes.length > 1 && r.type !== 'SyntaxError' && r.type !== 'IndentationError' ? `Carte ${course.carte + 1}. ` : '';
      const python = /Error$/.test(r.type) ? ` (${r.type})` : '';
      message('jr-non', `${ou}${r.ligne ? `Ligne ${r.ligne} : ` : ''}${r.message}${python}`);
      return;
    }
    const lignes = compterLignes(zone.value);
    if (n.maxLignes && lignes > n.maxLignes) {
      message('jr-non', `Le trajet est bon, mais le programme fait ${lignes} lignes. Il en faut ${n.maxLignes} au plus : utiliser une boucle for.`);
      return;
    }
    if (!sauvegarde.faits.includes(numero)) sauvegarde.faits.push(numero);
    sauver();
    listeNiveaux();
    const s = lignes > 1 ? 's' : '';
    const bravo = `Niveau ${numero + 1} réussi en ${lignes} ligne${s} de code.`;
    if (numero < NIVEAUX.length - 1) {
      const b = el('button', { type: 'button', class: 'bouton' }, 'Niveau suivant');
      b.addEventListener('click', () => { ouvrir(numero + 1); $('.jr-entete h2').focus(); });
      message('jr-ok', bravo, b);
    } else {
      const reste = NIVEAUX.length - sauvegarde.faits.length;
      message('jr-ok', bravo + (reste ? ` Niveaux restants : ${reste}.` : ' Tous les niveaux sont terminés.'));
    }
  }

  function tic() {
    const duree = Number($('.jr-vitesse select').value);
    racine.style.setProperty('--jr-duree', `${Math.round(duree * 0.7)}ms`);
    avancerEtape(true);
    minuterie = course.fini ? null : setTimeout(tic, duree);
    boutons();
  }

  function lancer() {
    if (minuterie) { arreter(); boutons(); return; }
    if (!course || course.fini) preparer();
    // Un programme refusé dès la lecture n'a qu'une étape : verdict immédiat.
    minuterie = setTimeout(tic, 150);
    boutons();
  }

  $('.jr-lancer').addEventListener('click', lancer);
  $('.jr-pas').addEventListener('click', () => {
    if (!course) preparer();
    racine.style.setProperty('--jr-duree', '250ms');
    avancerEtape(true);
    boutons();
  });
  $('.jr-retour').addEventListener('click', () => {
    course.etape--;
    course.fini = false;
    message();
    montrer(course.resultats[course.carte].etapes[course.etape], true);
    boutons();
  });
  $('.jr-raz').addEventListener('click', () => {
    arreter();
    course = null;
    carte = 0;
    dessiner();
    montrerDepart();
    message();
    boutons();
  });

  // --- Niveaux ---------------------------------------------------------------
  function listeNiveaux() {
    $('.jr-niveaux').replaceChildren(...NIVEAUX.map((n, i) => {
      const fait = sauvegarde.faits.includes(i);
      const b = el('button', { type: 'button', title: n.titre, 'aria-label': `Niveau ${i + 1} : ${n.titre}${fait ? ', réussi' : ''}` }, String(i + 1));
      if (i === numero) b.setAttribute('aria-current', 'true');
      if (fait) b.classList.add('jr-fait');
      b.addEventListener('click', () => ouvrir(i));
      return el('li', {}, b);
    }));
  }

  function ouvrir(i, sansAdresse) {
    arreter();
    numero = i;
    carte = 0;
    course = null;
    const n = niveau();
    if (!sansAdresse) history.replaceState(null, '', `#niveau-${i + 1}`);
    $('.jr-entete h2').textContent = `Niveau ${i + 1} : ${n.titre}`;
    $('.jr-notion').textContent = n.notion;
    $('.jr-consigne').textContent = typo(n.consigne);
    $('.jr-indice').open = false;
    $('.jr-indice p').textContent = typo(n.indice);
    $('.jr-commandes').replaceChildren(...n.commandes.map(nom => {
      const b = el('button', { type: 'button', title: 'Insérer dans le programme' }, MODELES[nom] ? MODELES[nom][0] : nom + '()');
      b.addEventListener('click', () => ajouterCommande(nom));
      return b;
    }));
    const code = sauvegarde.codes[i];
    zone.value = typeof code === 'string' ? code : n.depart;
    zone.setSelectionRange(zone.value.length, zone.value.length);
    zone.scrollTop = 0;
    listeNiveaux();
    dessiner();
    montrerDepart();
    message();
    boutons();
  }

  $('.jr-reprendre').addEventListener('click', () => {
    if (zone.value !== niveau().depart && !window.confirm('Remplacer le programme par celui du départ ?')) return;
    zone.value = niveau().depart;
    modifie();
  });
  $('.jr-effacer').addEventListener('click', () => {
    if (!window.confirm('Effacer tous les programmes et la progression de ce navigateur ?')) return;
    sauvegarde = { faits: [], codes: {} };
    sauver();
    ouvrir(0);
  });

  const depuisAdresse = () => {
    const m = /^#niveau-(\d+)$/.exec(location.hash);
    return m && NIVEAUX[m[1] - 1] ? Number(m[1]) - 1 : null;
  };
  window.addEventListener('hashchange', () => { const i = depuisAdresse(); if (i !== null && i !== numero) ouvrir(i); });

  racine.hidden = false;
  const demande = depuisAdresse();
  const premier = NIVEAUX.findIndex((_, i) => !sauvegarde.faits.includes(i));
  ouvrir(demande !== null ? demande : Math.max(premier, 0), demande === null);
})();
