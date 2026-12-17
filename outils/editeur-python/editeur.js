/* Interface de l'éditeur Python : feuilles, console, vérification. */
(function () {
  'use strict';
  const racine = document.getElementById('editeur-python');
  if (!racine) return;
  const { EXERCICES, juger } = window.ExercicesPython;
  const { expliquer } = window.ErreursPython;
  const CLE = 'editeur-python-v1';
  const $ = s => racine.querySelector(s);
  const DEPART_LIBRE = 'prenom = input("Prénom : ")\nprint("Bonjour", prenom)\n';

  const creer = (nom, classe, ...enfants) => {
    const e = document.createElement(nom);
    if (classe) e.className = classe;
    e.append(...enfants);
    return e;
  };
  // Espaces insécables devant les signes doubles et dans les guillemets.
  const typo = t => t.replace(/« /g, '«\u00a0').replace(/ ([»:;?!])/g, '\u00a0$1');

  // --- Sauvegarde : dans ce navigateur seulement ---------------------------
  let sauvegarde = { faits: [], codes: {} };
  try {
    const lu = JSON.parse(localStorage.getItem(CLE));
    if (lu && Array.isArray(lu.faits) && lu.codes && typeof lu.codes === 'object') sauvegarde = lu;
  } catch (e) { /* stockage indisponible : le travail n'est pas conservé */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(sauvegarde)); } catch (e) { /* idem */ } };

  // --- Feuilles : libre, exercices des TP, programme reçu par un lien --------
  const LIBRE = { id: 'libre', titre: 'Feuille libre', consigne: 'Écrire un programme, puis le lancer.', depart: DEPART_LIBRE };
  let feuille = LIBRE;
  let recue = null;

  const versLien = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const depuisLien = t => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  function empreinte(t) {
    let h = 5381;
    for (const c of t) h = (h * 33 + c.codePointAt(0)) >>> 0;
    return h.toString(36);
  }

  function depuisAdresse() {
    const m = /^#code=([\w-]+)$/.exec(location.hash);
    if (m) {
      try {
        const depart = depuisLien(m[1]);
        // Une feuille par lien : le travail fait sur un autre lien est gardé.
        recue = { id: `lien-${empreinte(depart)}`, titre: 'Programme du lien', consigne: 'Programme ouvert depuis un lien. Le lire avant de le lancer.', depart };
        return recue;
      } catch (e) { return LIBRE; }
    }
    return EXERCICES.find(x => `#${x.id}` === location.hash) || LIBRE;
  }

  function menu() {
    const option = (f, texte) => {
      const o = creer('option', '', texte + (sauvegarde.faits.includes(f.id) ? ' ✓' : ''));
      o.value = f.id;
      return o;
    };
    const groupe = (nom, prefixe) => {
      const g = creer('optgroup', '', ...EXERCICES.filter(x => x.id.startsWith(prefixe))
        .map(x => option(x, `Exercice ${x.id.split('ex')[1]} : ${x.titre}`)));
      g.label = nom;
      return g;
    };
    const choix = $('.ep-choix select');
    choix.replaceChildren(option(LIBRE, LIBRE.titre), ...(recue ? [option(recue, recue.titre)] : []),
      groupe('TP 1 : les bases de Python', 'tp1'), groupe('TP 2 : conditions et boucles', 'tp2'));
    choix.value = feuille.id;
  }

  function ouvrir(f, adresse) {
    if (course) arreter(true);
    feuille = f;
    if (adresse) history.replaceState(null, '', f === LIBRE ? location.pathname : f === recue ? `#code=${versLien(f.depart)}` : `#${f.id}`);
    const code = sauvegarde.codes[f.id];
    editeur.ecrire(typeof code === 'string' ? code : f.depart);
    $('.ep-consigne').textContent = typo(f.consigne);
    $('.ep-verifier').hidden = !f.tests;
    vider();
    message();
    menu();
    boutons();
  }

  // --- Éditeur ---------------------------------------------------------------
  const editeur = window.ZoneCode($('.ep-editeur'), {
    surModif(code) {
      sauvegarde.codes[feuille.id] = code;
      sauver();
      message();
    },
    surLancer: () => { if (!course) lancer(); }
  });

  // --- Console ---------------------------------------------------------------
  const ecran = $('.ep-console');
  function ecrire(texte, classe) {
    const colle = ecran.scrollHeight - ecran.scrollTop - ecran.clientHeight < 40;
    const dernier = ecran.lastChild;
    if (dernier && dernier.nodeName === 'SPAN' && dernier.className === (classe || '')) dernier.append(texte);
    else ecran.append(creer('span', classe, texte));
    if (colle) ecran.scrollTop = ecran.scrollHeight;
  }
  const vider = () => ecran.replaceChildren();
  function finirLigne() {
    if (ecran.textContent && !ecran.textContent.endsWith('\n')) ecrire('\n');
  }

  function demander(invite) {
    const champ = creer('input');
    champ.type = 'text';
    champ.autocomplete = 'off';
    champ.spellcheck = false;
    champ.setAttribute('autocapitalize', 'off');
    champ.setAttribute('aria-label', invite.trim() || 'Réponse attendue par le programme');
    const form = creer('form', '', champ);
    form.addEventListener('submit', e => {
      e.preventDefault();
      form.remove();
      ecrire(champ.value + '\n', 'ep-saisie');
      course.reponses.push(champ.value);
      continuer();
      ecran.focus({ preventScroll: true });
    });
    ecran.append(form);
    ecran.scrollTop = ecran.scrollHeight;
    champ.focus();
  }
  ecran.addEventListener('click', () => {
    const champ = ecran.querySelector('input');
    if (champ && !String(window.getSelection())) champ.focus();
  });

  function message(classe, texte, bouton) {
    const m = $('.ep-message');
    m.className = `ep-message ${classe || ''}`;
    m.hidden = !texte;
    m.replaceChildren(...(texte ? [creer('p', '', typo(texte))] : []), ...(bouton ? [bouton] : []));
    if (texte) m.scrollIntoView({ block: 'nearest' });
  }
  const etat = t => { $('.ep-etat').textContent = t || ''; };

  // --- Python ------------------------------------------------------------------
  let python = null;   // le Worker
  let pret = false;
  let panne = false;
  let course = null;   // { id, mode: 'lancer' | 'tester', code, reponses, graine }
  let numero = 0;
  let alerte = null;

  function demarrer() {
    pret = false;
    panne = false;
    const w = new Worker('executeur.js', { type: 'module' });
    python = w;
    const enPanne = () => {
      if (w !== python) return;
      panne = true;
      course = null;
      w.terminate();
      etat('Python n’a pas pu se charger. Vérifier la connexion, puis recharger la page.');
      boutons();
    };
    w.onerror = enPanne;
    w.onmessage = ({ data }) => {
      if (w !== python) return;
      if (data.type === 'panne') { console.error(data.message); enPanne(); return; }
      if (data.type === 'pret') {
        pret = true;
        etat(course ? '' : 'Python est prêt.');
        if (course) surveiller();
        return;
      }
      if (!course || data.id !== course.id) return;
      if (data.type === 'sortie') {
        for (const [texte, flux] of data.morceaux) ecrire(texte, flux === 'erreur' ? 'ep-erreur' : '');
      } else if (data.type === 'tests') verdict(data.resultats);
      else if (data.type === 'fin') terminer(data);
    };
    if (!course) etat('Python se charge…');
    boutons();
  }

  function boutons() {
    $('.ep-lancer').disabled = Boolean(course) || panne;
    $('.ep-verifier').disabled = Boolean(course) || panne;
    $('.ep-arreter').disabled = !course;
  }

  // Prévient si le programme dure ; une vérification, elle, est arrêtée.
  function surveiller() {
    clearTimeout(alerte);
    alerte = setTimeout(() => {
      if (!course) return;
      if (course.mode === 'tester') {
        arreter(true);
        message('ep-non', 'Le programme ne s’arrête pas. Vérifier la condition de la boucle.');
      } else etat('Le programme tourne toujours. Si c’est une boucle sans fin, cliquer sur « Arrêter ».');
    }, 6000);
  }

  function envoyer(type, suite) {
    course.id = ++numero;
    python.postMessage({ type, id: course.id, code: course.code, ...suite });
    if (pret) { etat(''); surveiller(); } else etat('Python se charge…');
    boutons();
  }
  const continuer = () => envoyer('lancer', { reponses: course.reponses, graine: course.graine });

  function lancer() {
    if (panne) return;
    vider();
    message();
    editeur.surligner(0);
    ecran.scrollIntoView({ block: 'nearest' }); // sous le code, sur téléphone
    course = { mode: 'lancer', code: editeur.lire(), reponses: [], graine: Math.floor(Math.random() * 2 ** 31) };
    continuer();
  }

  function verifier() {
    vider();
    message();
    editeur.surligner(0);
    course = { mode: 'tester', code: editeur.lire() };
    envoyer('tester', { tests: feuille.tests.map(t => t.saisies) });
  }

  // Seule façon d'interrompre Python : supprimer son processus, puis en
  // préparer un autre.
  function arreter(silence) {
    clearTimeout(alerte);
    const champ = ecran.querySelector('form');
    const attend = Boolean(champ);
    if (champ) champ.remove();
    course = null;
    if (!silence) { finirLigne(); ecrire('Programme arrêté.\n', 'ep-info'); }
    if (attend) { etat(''); boutons(); return; } // Python ne tourne pas : il attend une saisie
    python.terminate();
    demarrer();
  }

  const phrase = erreur => {
    const aide = expliquer(erreur, course.code);
    return `${erreur.ligne ? `ligne ${erreur.ligne} : ` : ''}${aide || erreur.message || erreur.type}`;
  };
  const majuscule = t => t[0].toUpperCase() + t.slice(1);

  function terminer(r) {
    clearTimeout(alerte);
    if (r.etat === 'saisie') { etat('Le programme attend une réponse.'); demander(r.invite); return; }
    if (r.etat === 'erreur') {
      finirLigne();
      ecrire(r.erreur.trace, 'ep-erreur');
      if (r.erreur.ligne) editeur.surligner(r.erreur.ligne, true);
      message('ep-non', `${majuscule(phrase(r.erreur))} (${r.erreur.type})`);
    } else if (r.etat === 'affichage') {
      finirLigne();
      ecrire('Affichage interrompu.\n', 'ep-info');
      message('ep-non', 'Le programme affiche sans fin : il a été arrêté. Vérifier la condition de la boucle.');
    }
    course = null;
    etat(r.etat === 'fin' ? 'Programme terminé.' : '');
    boutons();
  }

  function verdict(resultats) {
    clearTimeout(alerte);
    const v = juger(feuille, resultats, phrase);
    course = null;
    etat('');
    boutons();
    if (!v.reussi) {
      if (v.ligne) editeur.surligner(v.ligne, true);
      message('ep-non', majuscule(v.message));
      return;
    }
    if (!sauvegarde.faits.includes(feuille.id)) sauvegarde.faits.push(feuille.id);
    sauver();
    menu();
    const suivant = EXERCICES[EXERCICES.indexOf(feuille) + 1];
    const b = suivant && creer('button', 'bouton', 'Exercice suivant');
    if (b) { b.type = 'button'; b.addEventListener('click', () => { ouvrir(suivant, true); $('.ep-choix select').focus(); }); }
    message('ep-ok', v.message, b);
  }

  // --- Fichiers et liens -----------------------------------------------------
  function remplacer(code) {
    editeur.ecrire(code);
    sauvegarde.codes[feuille.id] = code;
    sauver();
    message();
  }
  $('.ep-telecharger').addEventListener('click', () => {
    const a = creer('a');
    a.href = URL.createObjectURL(new Blob([editeur.lire()], { type: 'text/x-python' }));
    a.download = feuille.id.startsWith('tp') ? `${feuille.id.replace('-', '_')}.py` : 'programme.py';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('.ep-ouvrir').addEventListener('click', () => $('.ep-fichier').click());
  $('.ep-fichier').addEventListener('change', async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (f.size > 200000) { message('ep-non', 'Ce fichier est trop gros pour l’éditeur.'); return; }
    const code = (await f.text()).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').replace(/\t/g, '    ');
    if (editeur.lire().trim() && editeur.lire() !== feuille.depart && !window.confirm('Remplacer le programme affiché ?')) return;
    remplacer(code);
  });
  $('.ep-partager').addEventListener('click', async () => {
    const lien = `${location.origin}${location.pathname}#code=${versLien(editeur.lire())}`;
    if (lien.length > 8000) { message('ep-non', 'Ce programme est trop long pour un lien : le télécharger.'); return; }
    try {
      await navigator.clipboard.writeText(lien);
      message('ep-ok', 'Lien copié. Il contient le programme entier.');
    } catch (err) { window.prompt('Copier ce lien :', lien); }
  });
  $('.ep-reprendre').addEventListener('click', () => {
    if (editeur.lire() !== feuille.depart && !window.confirm('Remplacer le programme par celui du départ ?')) return;
    remplacer(feuille.depart);
  });

  $('.ep-lancer').addEventListener('click', lancer);
  $('.ep-arreter').addEventListener('click', () => arreter(false));
  $('.ep-verifier').addEventListener('click', verifier);
  $('.ep-choix select').addEventListener('change', e => {
    ouvrir([LIBRE, recue, ...EXERCICES].find(f => f && f.id === e.target.value), true);
  });
  window.addEventListener('hashchange', () => { const f = depuisAdresse(); if (f.id !== feuille.id) ouvrir(f); });

  racine.hidden = false;
  ouvrir(depuisAdresse());
  demarrer();
})();
