/* Interface du laboratoire de cybersécurité : missions, étapes, vues. */
(function () {
  'use strict';
  const racine = document.getElementById('labo-cyber');
  if (!racine) return;
  const M = window.MoteursLabo;
  const { MISSIONS } = window.MissionsLabo;
  const CLE = 'labo-cyber-v1';
  const $ = s => racine.querySelector(s);

  const creer = (nom, classe, ...enfants) => {
    const e = document.createElement(nom);
    if (classe) e.className = classe;
    e.append(...enfants);
    return e;
  };
  const bouton = (texte, classe, action) => {
    const b = creer('button', classe, texte);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  };
  const typo = t => t.replace(/« /g, '«\u00a0').replace(/ ([»:;?!€])/g, '\u00a0$1').replace(/(\d) (?=(?:h|heures|minutes|jours|chiffres|caractères|mots)\b)/g, '$1\u00a0');
  // `code` et **gras** ; le reste est du texte simple, jamais du HTML.
  const riche = t => t.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map(m => (m[0] === '`' ? creer('code', '', m.slice(1, -1))
    : m.startsWith('**') ? creer('strong', '', typo(m.slice(2, -2))) : typo(m)));
  const para = (t, classe) => creer('p', classe, ...riche(t));

  // --- Sauvegarde : dans ce navigateur seulement ---------------------------
  let avance = {};
  try {
    const lu = JSON.parse(localStorage.getItem(CLE));
    if (lu && typeof lu === 'object') {
      for (const m of MISSIONS) if (Number.isInteger(lu[m.id])) avance[m.id] = Math.min(Math.max(lu[m.id], 0), m.etapes.length);
    }
  } catch (e) { /* stockage indisponible : la progression n'est pas conservée */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(avance)); } catch (e) { /* idem */ } };
  const faites = m => avance[m.id] || 0;

  let mission = MISSIONS[0];
  let surEvenement = null; // objectif en cours, prévenu par la vue SQL
  let vueActive = null;    // { nom, noeud, ... }

  // --- Vues -------------------------------------------------------------------
  const VUES = {
    calcul() {
      const longueur = creer('input');
      longueur.type = 'range'; longueur.min = 1; longueur.max = 20; longueur.value = 8;
      const sortie = creer('output', '', '8');
      const cases = Object.entries({ minuscules: 'minuscules (26)', majuscules: 'majuscules (26)', chiffres: 'chiffres (10)', signes: 'signes (33)' }).map(([cle, nom]) => {
        const c = creer('input');
        c.type = 'checkbox'; c.value = cle; c.checked = cle === 'minuscules';
        return [c, creer('label', '', c, nom)];
      });
      const total = creer('p', 'lc-resultat');
      const temps = creer('p', 'lc-resultat');
      const maj = () => {
        const taille = cases.reduce((s, [c]) => s + (c.checked ? M.TYPES[c.value] : 0), 0);
        const n = M.combinaisons(Number(longueur.value), taille);
        sortie.textContent = longueur.value;
        total.replaceChildren('Combinaisons\u00a0: ', creer('b', '', taille ? M.grandNombre(n) : 'choisir au moins un type'));
        temps.replaceChildren('Temps pour tout essayer\u00a0: ', creer('b', '', taille ? M.duree(n) : '–'));
      };
      longueur.addEventListener('input', maj);
      cases.forEach(([c]) => c.addEventListener('change', maj));
      maj();
      return { noeud: creer('div', '', creer('h3', '', 'Calculateur'),
        creer('div', 'lc-ligne', creer('label', '', 'Longueur', longueur, sortie)),
        creer('div', 'lc-ligne', ...cases.map(c => c[1])), total, temps,
        para('Hypothèse : 10 milliards d’essais par seconde, l’ordre de grandeur d’une carte graphique récente sur une empreinte rapide comme SHA-256. Ne jamais taper un vrai mot de passe sur un site de test.', 'lc-note')) };
    },

    attaque() {
      const sel = creer('input');
      sel.type = 'checkbox';
      const choixSel = creer('label', 'lc-ligne', sel, 'Empreintes salées');
      const tableau = creer('div', 'lc-defile');
      tableau.tabIndex = 0;
      tableau.setAttribute('role', 'region');
      tableau.setAttribute('aria-label', 'Comptes fictifs');
      const bilan = creer('p', 'lc-resultat');
      bilan.setAttribute('role', 'status');
      let resultat = null;
      const dessiner = () => {
        const entetes = ['Compte', ...(sel.checked ? ['Sel'] : []), 'Empreinte (début)', 'Trouvé'];
        tableau.replaceChildren(creer('table', '', creer('thead', '', creer('tr', '', ...entetes.map(t => creer('th', '', t)))),
          creer('tbody', '', ...M.COMPTES.map(c => {
            const mot = resultat && resultat.trouves[c.compte];
            return creer('tr', '', creer('td', '', c.compte), ...(sel.checked ? [creer('td', '', creer('code', '', c.sel))] : []),
              creer('td', '', creer('code', '', (sel.checked ? c.empreinteSalee : c.empreinte).slice(0, 16) + '…')),
              creer('td', mot ? 'lc-trouve' : '', resultat ? mot || 'non trouvé' : '–'));
          }))));
      };
      const hacher = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(o => o.toString(16).padStart(2, '0')).join('');
      const lancer = bouton('Lancer l’attaque', 'bouton', async () => {
        lancer.disabled = true;
        const avecSel = sel.checked;
        try {
          const r = await M.attaquer(hacher, avecSel);
          if (sel.checked === avecSel) {
            resultat = r;
            dessiner();
            bilan.textContent = `${r.calculs} empreintes calculées, ${Object.keys(r.trouves).length} mots de passe trouvés.`;
          }
        } catch (e) { bilan.textContent = 'Ce navigateur ne permet pas le calcul d’empreintes (page ouverte sans HTTPS ?).'; }
        lancer.disabled = false;
      });
      sel.addEventListener('change', () => { resultat = null; bilan.textContent = ''; dessiner(); });
      const dico = creer('details', 'lc-indice', creer('summary', '', `Dictionnaire (${M.DICTIONNAIRE.length} mots)`), creer('p', '', creer('code', '', M.DICTIONNAIRE.join(', '))));
      dessiner();
      return {
        etape(e) { choixSel.hidden = !e.sel; if (!e.sel && sel.checked) { sel.checked = false; sel.dispatchEvent(new Event('change')); } },
        noeud: creer('div', '', creer('h3', '', 'Comptes fictifs d’une fuite'), choixSel, tableau, lancer, bilan, dico)
      };
    },

    message(etape) {
      const { message } = etape;
      const NATURES = { expediteur: 'De', objet: 'Objet', lien: 'Lien', piece: 'Pièce jointe' };
      const marques = new Set();
      const lignes = message.zones.map(([nature, texte, suspect, destination], i) => {
        const contenu = creer('div', '', ...(NATURES[nature] ? [creer('span', 'lc-nature', NATURES[nature])] : []),
          creer('span', nature === 'lien' ? 'lc-faux-lien' : '', typoAdresse(nature, texte)));
        if (destination) {
          const cible = creer('p', 'lc-note', 'Destination\u00a0: ', creer('code', '', destination));
          cible.hidden = true;
          const voir = bouton('Voir la destination', 'lc-lien', () => { cible.hidden = !cible.hidden; voir.textContent = cible.hidden ? 'Voir la destination' : 'Masquer la destination'; });
          contenu.append(creer('div', '', voir), cible);
        }
        const marque = bouton('Signaler', 'lc-marque', () => {
          const oui = !marques.has(i);
          if (oui) marques.add(i); else marques.delete(i);
          marque.setAttribute('aria-pressed', String(oui));
          marque.textContent = oui ? '⚑ Suspect' : 'Signaler';
          ligne.classList.toggle('lc-suspect', oui);
        });
        marque.setAttribute('aria-pressed', 'false');
        marque.setAttribute('aria-label', `Signaler comme suspect : ${texte}`);
        const ligne = creer('div', 'lc-zone', contenu, marque);
        return { ligne, marque, suspect };
      });
      return { marques, noeud: creer('div', '', creer('h3', '', 'Boîte de réception de Lina'), ...lignes.map(l => l.ligne)),
        corriger() {
          for (const [i, { ligne, marque, suspect }] of lignes.entries()) {
            marque.disabled = true;
            ligne.classList.toggle('lc-suspect', Boolean(suspect));
            if (suspect) { marque.textContent = marques.has(i) ? '✓ Trouvé' : 'Oublié'; marque.removeAttribute('aria-label'); ligne.append(para(suspect, 'lc-explique')); } else marque.hidden = true;
          }
        } };
    },

    sql() {
      const ident = creer('input');
      const mdp = creer('input');
      for (const c of [ident, mdp]) { c.type = 'text'; c.autocomplete = 'off'; c.spellcheck = false; c.setAttribute('autocapitalize', 'off'); c.maxLength = 200; }
      const requete = creer('div', 'lc-sql');
      const reponse = creer('div', 'lc-retour');
      reponse.setAttribute('role', 'status');
      reponse.hidden = true;
      const mode = creer('p', 'lc-note');
      let protege = false;
      // Montre la requête pendant la frappe ; ce qui est saisi est surligné.
      const apercu = () => {
        if (protege) {
          requete.replaceChildren(M.REQUETE_SURE, '\n\nvaleur 1 : ', creer('mark', '', ident.value || '(vide)'), '\nvaleur 2 : ', creer('mark', '', mdp.value || '(vide)'));
          return;
        }
        // Saisie surlignée, partie mise en commentaire barrée.
        const sql = M.requeteFragile(ident.value, mdp.value);
        const coupe = M.debutCommentaire(sql);
        const a = sql.indexOf("'") + 1;
        const b = a + ident.value.length;
        const c = sql.length - 1 - mdp.value.length;
        const bornes = [...new Set([0, a, b, c, sql.length - 1, sql.length, coupe])].sort((x, y) => x - y);
        requete.replaceChildren(...bornes.slice(1).map((fin, i) => {
          const debut = bornes[i];
          const saisi = (debut >= a && fin <= b) || (debut >= c && fin <= sql.length - 1);
          const texte = sql.slice(debut, fin).split(/(--)/).map(t => (t === '--' ? creer('span', 'lc-bloc', t) : t));
          const partie = saisi ? creer('mark', '', ...texte) : creer('span', '', ...texte);
          partie.classList.toggle('lc-ignore', debut >= coupe);
          return partie;
        }));
      };
      for (const c of [ident, mdp]) c.addEventListener('input', () => { reponse.hidden = true; apercu(); });
      const form = creer('form', '', creer('div', 'lc-champs', creer('label', '', 'Identifiant', ident), creer('label', '', 'Mot de passe', mdp)), creer('button', 'bouton', 'Se connecter'));
      form.addEventListener('submit', e => {
        e.preventDefault();
        const r = { ...M.connecter(ident.value, mdp.value, protege), protege };
        reponse.hidden = false;
        reponse.className = `lc-retour ${r.compte ? 'lc-ok' : 'lc-non'}`;
        reponse.replaceChildren(para(r.erreur ? r.erreur : r.compte ? `Connexion acceptée : compte **${r.compte.identifiant}** (${r.compte.role}).` : 'Connexion refusée : aucune ligne ne correspond.'));
        if (!r.erreur) reponse.append(creer('p', 'lc-note', r.lignes.length > 1 ? `${r.lignes.length} lignes renvoyées par la base : le serveur prend la première.` : `${r.lignes.length} ligne renvoyée par la base.`));
        if (surEvenement) surEvenement(r);
      });
      apercu();
      return {
        etape(e) {
          const avant = protege;
          protege = Boolean(e.protege) || faites(mission) >= mission.etapes.findIndex(x => x.protege);
          mode.textContent = protege ? 'Version corrigée : requête paramétrée.' : 'Version fragile : le texte saisi est collé dans la requête.';
          if (avant !== protege) { reponse.hidden = true; apercu(); }
        },
        noeud: creer('div', '', creer('h3', '', 'Intranet du lycée des Acacias (fictif)'), mode, form, creer('h4', 'mt-3', 'Requête envoyée à la base'), requete, reponse)
      };
    },

    journal() {
      const filtres = [0, 1].map(() => {
        const c = creer('input');
        c.type = 'text'; c.autocomplete = 'off'; c.spellcheck = false; c.setAttribute('autocapitalize', 'off');
        return c;
      });
      const compte = creer('p', 'lc-resultat');
      compte.setAttribute('role', 'status');
      const commande = creer('div', 'lc-commande');
      const liste = creer('div', 'lc-journal');
      liste.tabIndex = 0;
      liste.setAttribute('role', 'region');
      liste.setAttribute('aria-label', 'Journal auth.log');
      const surligner = (ligne, termes) => {
        const bornes = [];
        for (const t of termes) for (let i = ligne.indexOf(t); i >= 0; i = ligne.indexOf(t, i + t.length)) bornes.push([i, i + t.length]);
        bornes.sort((a, b) => a[0] - b[0]);
        const morceaux = [];
        let fin = 0;
        for (const [a, b] of bornes) {
          if (b <= fin) continue;
          morceaux.push(ligne.slice(fin, Math.max(a, fin)), creer('mark', '', ligne.slice(Math.max(a, fin), b)));
          fin = b;
        }
        return [...morceaux, ligne.slice(fin) + '\n'];
      };
      const maj = () => {
        const termes = filtres.map(f => f.value).filter(Boolean);
        const lignes = M.filtrer(...termes);
        compte.replaceChildren(creer('b', '', String(lignes.length)), ` ligne${lignes.length > 1 ? 's' : ''} sur ${M.JOURNAL.length}`);
        commande.textContent = `$ ${M.commande(...termes)}`;
        liste.replaceChildren(...lignes.flatMap(l => surligner(l, termes)));
      };
      filtres.forEach(f => f.addEventListener('input', maj));
      maj();
      return { noeud: creer('div', '', creer('h3', '', 'Journal auth.log (serveur Linux fictif)'),
        creer('div', 'lc-champs', creer('label', '', 'La ligne contient', filtres[0]), creer('label', '', 'et contient aussi', filtres[1])),
        compte, commande, liste, para('Le filtre distingue les majuscules, comme `grep`.', 'lc-note')) };
    }
  };
  const typoAdresse = (nature, t) => (nature === 'texte' || nature === 'objet' ? typo(t) : t);

  function montrerVue(etape) {
    const nom = etape.vue || mission.vue || null;
    const garder = vueActive && nom && vueActive.nom === nom && vueActive.mission === mission && nom !== 'message';
    if (!garder) {
      vueActive = nom ? { nom, mission, ...VUES[nom](etape) } : null;
      $('.lc-vue').replaceChildren(...(vueActive ? [vueActive.noeud] : []));
    }
    $('.lc-vue').hidden = !vueActive;
    $('.lc-plateau').classList.toggle('lc-deux', Boolean(vueActive));
    if (vueActive && vueActive.etape) vueActive.etape(etape);
  }

  // --- Questions --------------------------------------------------------------
  const normaliser = t => t.replace(/[\s\u202f\u00a0]/g, '').toLowerCase();

  /* Construit la question et appelle reussir(explications) quand elle est juste. */
  function question(q, reussir) {
    const retour = creer('div', 'lc-retour');
    retour.setAttribute('role', 'status');
    retour.hidden = true;
    const dire = (juste, ...textes) => {
      retour.className = `lc-retour ${juste ? 'lc-ok' : 'lc-non'}`;
      retour.replaceChildren(...textes.filter(Boolean).map(t => para(t)));
      retour.hidden = false;
      retour.scrollIntoView({ block: 'nearest' });
    };
    const noeuds = [];
    const numero = `q-${mission.id}-${faites(mission)}`;

    if (q.type === 'choix') {
      const champs = q.options.map(([texte], i) => {
        const c = creer('input');
        c.type = q.plusieurs ? 'checkbox' : 'radio';
        c.name = numero;
        c.value = i;
        return [c, creer('label', 'lc-option', c, creer('span', '', ...riche(texte)))];
      });
      const form = creer('form', '', creer('fieldset', '', creer('legend', '', typo(q.enonce)), ...champs.map(c => c[1])), creer('div', 'lc-boutons', creer('button', 'bouton', 'Valider')));
      form.addEventListener('submit', e => {
        e.preventDefault();
        const coches = champs.map(([c]) => c.checked);
        if (!coches.includes(true)) { dire(false, 'Choisir une réponse.'); return; }
        const faux = q.options.filter(([, juste], i) => coches[i] && !juste);
        const oublis = q.options.filter(([, juste], i) => !coches[i] && juste).length;
        if (faux.length) dire(false, ...faux.map(o => o[2]));
        else if (oublis) dire(false, `Ces réponses sont justes, mais il en manque ${oublis}.`);
        else { champs.forEach(([c]) => { c.disabled = true; }); reussir(q.options.filter(o => o[1]).map(o => o[2])); }
      });
      noeuds.push(form);
    } else if (q.type === 'nombre' || q.type === 'texte') {
      const c = creer('input');
      c.type = 'text';
      c.autocomplete = 'off';
      c.spellcheck = false;
      if (q.type === 'nombre') c.inputMode = 'numeric';
      const form = creer('form', '', creer('label', '', typo(q.enonce), c), creer('div', 'lc-boutons', creer('button', 'bouton', 'Valider')));
      form.addEventListener('submit', e => {
        e.preventDefault();
        if (!normaliser(c.value)) { dire(false, 'Écrire une réponse.'); return; }
        if (normaliser(c.value) === String(q.reponse).toLowerCase()) { c.disabled = true; reussir([q.succes]); } else dire(false, 'Ce n’est pas la bonne réponse. L’indice peut aider.');
      });
      noeuds.push(form);
    } else if (q.type === 'message') {
      const { message } = q;
      const juger = hameconnage => {
        const marques = [...vueActive.marques];
        const normaux = marques.filter(i => !message.zones[i][2]);
        if (hameconnage !== message.hameconnage) {
          dire(false, message.hameconnage ? 'Ce message est un piège. Regarder l’adresse de l’expéditeur, la destination du lien et ce qui est demandé.'
            : 'Ce message est normal. Vérifier le domaine de l’adresse et la destination du lien : ils correspondent au vrai site.');
        } else if (!hameconnage && marques.length) dire(false, 'Le verdict est bon, mais un élément est signalé comme suspect alors qu’il est normal.');
        else if (hameconnage && normaux.length) dire(false, `Le verdict est bon, mais ${normaux.length === 1 ? 'un élément signalé est normal' : `${normaux.length} éléments signalés sont normaux`}.`);
        else if (hameconnage && marques.length < 2) dire(false, 'Le verdict est bon. Signaler au moins deux éléments suspects dans le message pour le justifier.');
        else {
          vueActive.corriger();
          const total = message.zones.filter(z => z[2]).length;
          reussir([hameconnage ? `Exact : c’est un hameçonnage. ${marques.length} indices trouvés sur ${total}. Les explications sont dans le message.` : `Exact : ce message est normal. ${message.bilan}`]);
        }
      };
      noeuds.push(creer('p', '', creer('strong', '', 'Quel est le verdict ?')), creer('div', 'lc-boutons',
        bouton('Message normal', 'bouton lc-secondaire', () => juger(false)), bouton('Hameçonnage', 'bouton lc-secondaire', () => juger(true))));
    } else if (q.type === 'objectif') {
      noeuds.push(creer('p', '', creer('strong', '', 'Objectif\u00a0: '), ...riche(q.enonce)));
      surEvenement = e => { if (q.atteint(e)) { surEvenement = null; reussir([q.succes]); } };
    }
    if (q.indice) noeuds.push(creer('details', 'lc-indice', creer('summary', '', 'Indice'), para(q.indice)));
    noeuds.push(retour);
    return { noeuds, dire };
  }

  // --- Missions ---------------------------------------------------------------
  function listeMissions() {
    $('.lc-missions').replaceChildren(...MISSIONS.map((m, i) => {
      const n = faites(m);
      const b = bouton(`Mission ${i + 1}`, '', () => ouvrir(m, true));
      b.append(creer('small', '', m.titre), creer('small', '', n === m.etapes.length ? '✓ terminée' : `${n} étape${n > 1 ? 's' : ''} sur ${m.etapes.length}`));
      if (m === mission) b.setAttribute('aria-current', 'true');
      return creer('li', '', b);
    }));
  }

  const resume = e => {
    const q = e.question;
    if (q.type === 'choix') return q.options.filter(o => o[1]).flatMap(o => [para(o[0]), para(o[2], 'lc-note')]);
    if (q.type === 'message') return [para(q.message.hameconnage ? 'Hameçonnage.' : `Message normal. ${q.message.bilan}`), ...q.message.zones.filter(z => z[2]).map(z => para(z[2], 'lc-note'))];
    return [para(`${q.enonce}${q.reponse === undefined ? '' : ` **${q.reponse}**`}`), para(q.succes, 'lc-note')];
  };

  function etapes() {
    const n = faites(mission);
    surEvenement = null;
    $('.lc-faites').replaceChildren(...mission.etapes.slice(0, n).map((e, i) =>
      creer('details', 'lc-fait', creer('summary', '', `✓ ${i + 1}. ${typo(e.titre)}`), ...resume(e))));
    const zone = $('.lc-etape');
    if (n === mission.etapes.length) {
      const suivante = MISSIONS[MISSIONS.indexOf(mission) + 1];
      zone.replaceChildren(creer('h3', '', 'Mission terminée'), creer('p', '', creer('strong', '', 'À retenir')), creer('ul', '', ...mission.retenir.map(t => creer('li', '', ...riche(t)))),
        creer('div', 'lc-boutons', ...(suivante ? [bouton('Mission suivante', 'bouton', () => ouvrir(suivante, true))] : []),
          bouton('Recommencer cette mission', 'bouton lc-secondaire', () => { avance[mission.id] = 0; sauver(); ouvrir(mission); })));
      montrerVue({ vue: null, ...(mission.vue ? { vue: mission.vue } : {}) });
      return;
    }
    const e = mission.etapes[n];
    montrerVue(e);
    const { noeuds, dire } = question(e.question, textes => {
      avance[mission.id] = n + 1;
      sauver();
      listeMissions();
      dire(true, ...textes);
      zone.querySelectorAll('form button, .lc-boutons button').forEach(b => { b.disabled = true; });
      const suite = bouton(n + 1 === mission.etapes.length ? 'Voir le bilan' : 'Étape suivante', 'bouton', () => { etapes(); zone.querySelector('h3').focus(); });
      zone.append(creer('div', 'lc-boutons', suite));
      zone.scrollIntoView({ block: 'nearest' });
    });
    zone.replaceChildren(creer('h3', '', `Étape ${n + 1} sur ${mission.etapes.length}\u00a0: ${typo(e.titre)}`), para(e.texte), ...noeuds);
    zone.querySelector('h3').tabIndex = -1;
  }

  function ouvrir(m, adresse) {
    mission = m;
    vueActive = null;
    if (adresse) history.replaceState(null, '', `#${m.id}`);
    $('.lc-titre').textContent = `Mission ${MISSIONS.indexOf(m) + 1} : ${m.titre}`;
    $('.lc-intro').replaceChildren(...riche(m.intro));
    listeMissions();
    etapes();
  }

  const depuisAdresse = () => MISSIONS.find(m => `#${m.id}` === location.hash);
  window.addEventListener('hashchange', () => { const m = depuisAdresse(); if (m && m !== mission) ouvrir(m); });
  racine.hidden = false;
  ouvrir(depuisAdresse() || MISSIONS.find(m => faites(m) < m.etapes.length) || MISSIONS[0]);
})();
