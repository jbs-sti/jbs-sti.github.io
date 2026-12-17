/* Zone de saisie de code Python, commune aux outils du site.
 *
 * ZoneCode(conteneur, { etiquette, surModif, surLancer }) crée l'éditeur dans
 * le conteneur : numéros de ligne, couleurs, indentation automatique.
 * Clavier : Tab et Maj+Tab décalent, Ctrl+Entrée lance, Échap puis Tab sort.
 */
(function () {
  'use strict';
  const HAUTEUR = 24; // hauteur d'une ligne, comme dans zone-code.css
  const MARGE = 8;

  const creer = (nom, classe, ...enfants) => {
    const e = document.createElement(nom);
    if (classe) e.className = classe;
    e.append(...enfants);
    return e;
  };

  const MOTIF = new RegExp([
    '(#[^\\n]*)',
    '("""[\\s\\S]*?(?:"""|$)|\'\'\'[\\s\\S]*?(?:\'\'\'|$)|"(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?)',
    '(?<![\\p{L}\\p{N}_])(if|elif|else|while|for|in|def|return|break|continue|pass|and|or|not|True|False|None'
      + '|import|from|as|class|try|except|finally|raise|with|lambda|is|global|nonlocal|del|assert|yield)(?![\\p{L}\\p{N}_])'
  ].join('|'), 'gu');

  function colorer(code) {
    const morceaux = [];
    let fin = 0;
    for (const m of code.matchAll(MOTIF)) {
      morceaux.push(code.slice(fin, m.index),
        creer('span', m[1] ? 'zc-commentaire' : m[2] ? 'zc-chaine' : 'zc-mot', m[0]));
      fin = m.index + m[0].length;
    }
    morceaux.push(code.slice(fin) + '\n');
    return morceaux;
  }

  window.ZoneCode = function (conteneur, options) {
    const numeros = creer('div', 'zc-numeros');
    const bande = creer('div', 'zc-bande');
    const texte = creer('div', 'zc-texte');
    const fond = creer('div', 'zc-fond', bande, texte);
    const zone = creer('textarea', 'zc-code');
    numeros.setAttribute('aria-hidden', 'true');
    fond.setAttribute('aria-hidden', 'true');
    zone.setAttribute('aria-label', `${options.etiquette || 'Programme Python'}. Échap puis Tab pour quitter l’éditeur.`);
    zone.wrap = 'off';
    zone.spellcheck = false;
    for (const a of ['autocapitalize', 'autocomplete', 'autocorrect']) zone.setAttribute(a, 'off');
    conteneur.classList.add('zc');
    conteneur.replaceChildren(numeros, creer('div', 'zc-zone', fond, zone));

    let active = { ligne: 0, erreur: false };

    function defiler() {
      numeros.scrollTop = zone.scrollTop;
      texte.style.transform = `translate(${-zone.scrollLeft}px, ${-zone.scrollTop}px)`;
      bande.style.top = `${MARGE + (active.ligne - 1) * HAUTEUR - zone.scrollTop}px`;
    }
    function peindre() {
      const n = zone.value.split('\n').length;
      texte.replaceChildren(...colorer(zone.value));
      numeros.replaceChildren(...Array.from({ length: n }, (_, i) =>
        creer('span', i + 1 !== active.ligne ? '' : active.erreur ? 'zc-ligne-erreur' : 'zc-ligne-active', String(i + 1))));
      bande.hidden = !active.ligne;
      bande.classList.toggle('zc-bande-erreur', active.erreur);
      defiler();
    }
    function surligner(ligne, erreur) {
      active = { ligne: ligne || 0, erreur: Boolean(erreur) };
      if (ligne) {
        const haut = (ligne - 1) * HAUTEUR;
        if (haut < zone.scrollTop) zone.scrollTop = haut;
        else if (haut + 40 > zone.scrollTop + zone.clientHeight) zone.scrollTop = haut + 40 - zone.clientHeight;
      }
      peindre();
    }

    // Passe par l'édition native quand c'est possible, pour garder Ctrl+Z.
    function inserer(t) {
      zone.focus();
      if (!document.execCommand || !document.execCommand(t ? 'insertText' : 'delete', false, t)) {
        zone.setRangeText(t, zone.selectionStart, zone.selectionEnd, 'end');
        zone.dispatchEvent(new Event('input'));
      }
    }

    zone.addEventListener('input', () => {
      active = { ligne: 0, erreur: false };
      if (options.surModif) options.surModif(zone.value);
      peindre();
    });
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
        if (options.surLancer) options.surLancer();
      } else if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        const retrait = /^ */.exec(avant)[0];
        inserer('\n' + retrait + (/:\s*(#.*)?$/.test(avant) ? '    ' : ''));
      } else if (e.key === 'Backspace' && a === b && avant && /^ +$/.test(avant)) {
        e.preventDefault();
        zone.setSelectionRange(a - (avant.length % 4 || 4), a);
        inserer('');
      }
      sortieTab = false;
    });
    zone.addEventListener('paste', e => {
      const t = e.clipboardData && e.clipboardData.getData('text/plain');
      if (!t) return;
      e.preventDefault();
      inserer(t.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/\u00a0/g, ' '));
    });

    peindre();
    return {
      zone,
      inserer,
      surligner,
      lire: () => zone.value,
      // Remplace tout le texte sans déclencher surModif.
      ecrire(t) {
        zone.value = t;
        zone.setSelectionRange(t.length, t.length);
        zone.scrollTop = 0;
        surligner(0);
      }
    };
  };
})();
