/* Moteurs du laboratoire de cybersécurité : calculs, attaque par dictionnaire,
 * base SQL simulée, messages et journal. Tout est fictif et reste dans la
 * page : aucun serveur n'est contacté. Les domaines en .example et les
 * adresses 203.0.113.x et 198.51.100.x sont réservés aux exemples. */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.MoteursLabo = fabrique();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ------------------------------------------------- Mission 1 : mots de passe

  const TYPES = { minuscules: 26, majuscules: 26, chiffres: 10, signes: 33 }; // 95 caractères affichables ASCII
  const VITESSE = 10n ** 10n; // essais par seconde : hypothèse affichée aux élèves

  const combinaisons = (longueur, taille) => (taille ? BigInt(taille) ** BigInt(longueur) : 0n);

  function grandNombre(n) {
    const t = n.toString();
    if (t.length <= 12) return t.replace(/\B(?=(\d{3})+$)/g, '\u202f');
    // Arrondi à deux chiffres significatifs.
    let m = Math.round(Number(t.slice(0, 4)) / 100);
    let e = t.length - 1;
    if (m === 100) { m = 10; e++; }
    const exposant = [...String(e)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
    return `${String(m / 10).replace('.', ',')} × 10${exposant}`;
  }

  function duree(n) {
    const dixiemes = (n * 10n) / VITESSE;
    if (dixiemes < 10n) return 'moins d’une seconde';
    const s = dixiemes / 10n;
    for (const [unite, pluriel, taille] of [['an', 'ans', 31557600n], ['jour', 'jours', 86400n], ['heure', 'heures', 3600n], ['minute', 'minutes', 60n], ['seconde', 'secondes', 1n]]) {
      if (s >= taille) {
        const q = (s + taille / 2n) / taille;
        if (unite === 'an' && q >= 1000000000n) return 'des milliards d’années';
        if (unite === 'an' && q >= 1000000n) {
          const millions = (q + 500000n) / 1000000n;
          return `environ ${grandNombre(millions)} million${millions > 1n ? 's' : ''} d’années`;
        }
        if (unite === 'an' && q >= 1000n) return `environ ${grandNombre(((q + 50n) / 100n) * 100n)} ans`;
        return `environ ${grandNombre(q)} ${q > 1n ? pluriel : unite}`;
      }
    }
    return '';
  }

  // Empreintes SHA-256 de mots de passe fictifs ; salée = SHA-256(sel + mot de passe).
  const COMPTES = [
    { compte: 'admin', sel: 'k7Qz',
      empreinte: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
      empreinteSalee: 'b52ff5561b067b1b1000f5ce88280e5a91a2559657c4b11ffb41ea5971e1f937' },
    { compte: 'lina', sel: 'p2Xv',
      empreinte: 'e93e24c1b877a15df5e4a8cbb20f351b891b750779cf5e8fb99119a7142d89cf',
      empreinteSalee: '702e865921e05603c6af0807b3b8d6c1234d27997cb2823b08e7310e51307efe' },
    { compte: 'hugo', sel: 'w9Rt',
      empreinte: 'f3029a66c61b61b41b428963a2fc134154a5383096c776f3b4064733c5463d90',
      empreinteSalee: 'f88ee59e9ff5f7a49bb0037e09e495bd5dea9dc73fedbef75db4c2d41812bbf2' },
    { compte: 'mehdi', sel: 'd4Lm',
      empreinte: 'e93e24c1b877a15df5e4a8cbb20f351b891b750779cf5e8fb99119a7142d89cf',
      empreinteSalee: 'e1676d6a9576ce28da39d93d0e9e19f99ddcd4ba9fa3363be00f7097eca49d65' },
    { compte: 'sarah', sel: 's8Bn',
      empreinte: 'd914337a7920933ac72ec0da3317b83a96748f72862eb8a40a62ab212842f8b8',
      empreinteSalee: '5b2195ea79e15eed76a2658983b0407a4e635340bd3b26d77c452a0469bd1d2a' }
  ];
  const DICTIONNAIRE = ['123456', 'password', 'azerty', 'azerty123', 'qwerty', 'soleil', 'doudou', 'loulou', 'marseille',
    'motdepasse', 'admin', 'bonjour', 'chocolat', 'football', 'jetaime', 'iloveyou', '000000', '111111', 'nicolas', 'coucou'];

  /* Essaie chaque mot du dictionnaire. hacher(texte) renvoie une promesse
   * d'empreinte. Sans sel, un seul calcul par mot sert pour tous les comptes. */
  async function attaquer(hacher, avecSel) {
    const trouves = {};
    let calculs = 0;
    const groupes = avecSel ? COMPTES.map(c => [c]) : [COMPTES];
    for (const comptes of groupes) {
      for (const mot of DICTIONNAIRE) {
        const h = await hacher((avecSel ? comptes[0].sel : '') + mot);
        calculs++;
        for (const c of comptes) if ((avecSel ? c.empreinteSalee : c.empreinte) === h) trouves[c.compte] = mot;
      }
    }
    return { trouves, calculs };
  }

  // ------------------------------------------------- Mission 3 : base SQL simulée

  const TABLE = [
    { id: 1, identifiant: 'admin', motdepasse: 'Vx9#Lune&Pont', role: 'administrateur' },
    { id: 2, identifiant: 'lina', motdepasse: 'Tulipe-42', role: 'élève' },
    { id: 3, identifiant: 'hugo', motdepasse: 'Skate&2011', role: 'élève' }
  ];
  const AFFINITES = { id: 'INTEGER', identifiant: 'TEXT', motdepasse: 'TEXT', role: 'TEXT' };
  const NON_GERES = new Set(['UNION', 'ORDER', 'GROUP', 'LIMIT', 'IN', 'IS', 'BETWEEN', 'EXISTS', 'CASE', 'SELECT',
    'GLOB', 'REGEXP', 'MATCH', 'COLLATE', 'HAVING', 'INTERSECT', 'EXCEPT', 'NULL', 'ESCAPE']);

  class ErreurSQL extends Error {}
  const erreur = t => { throw new ErreurSQL(t); };

  function decouper(sql) {
    const jetons = [];
    let i = 0;
    while (i < sql.length) {
      const reste = sql.slice(i);
      let m;
      if ((m = /^\s+/.exec(reste)) || (m = /^--[^\n]*/.exec(reste)) || (m = /^\/\*[\s\S]*?(?:\*\/|$)/.exec(reste))) { i += m[0].length; continue; }
      if (reste[0] === "'" || reste[0] === '"') {
        const q = reste[0];
        m = (q === "'" ? /^'((?:[^']|'')*)'/ : /^"((?:[^"]|"")*)"/).exec(reste);
        if (!m) erreur('Erreur de syntaxe SQL : un guillemet est ouvert et jamais refermé.');
        const v = m[1].split(q + q).join(q);
        jetons.push(q === '"' && Object.hasOwn(AFFINITES, v.toLowerCase()) ? { t: 'nom', v } : { t: 'texte', v });
      } else if ((m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(reste))) {
        if (/^[\p{L}_]/u.test(reste.slice(m[0].length))) erreur(`Erreur de syntaxe SQL près de « ${/^[\p{L}\p{N}_.]+/u.exec(reste)[0]} ».`);
        jetons.push({ t: 'nombre', v: Number(m[0]) });
      } else if ((m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(reste))) jetons.push({ t: 'nom', v: m[0] });
      else if ((m = /^(?:<>|!=|<=|>=|==|\|\||[=<>();*,+\-/%])/.exec(reste))) jetons.push({ t: 'op', v: m[0] });
      else erreur(`Erreur de syntaxe SQL près de « ${reste[0]} ».`);
      i += m[0].length;
    }
    return jetons;
  }

  const enNombre = v => {
    if (typeof v === 'number') return v;
    const m = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/.exec(v);
    return m ? Number(m[1]) : 0;
  };
  const vrai = x => enNombre(x.v) !== 0;
  const bool = b => ({ v: b ? 1 : 0 });

  // Comparaison à la manière de SQLite : affinité des colonnes, puis nombre < texte.
  function comparer(o, a, b) {
    let x = a.v;
    let y = b.v;
    const numerique = v => (typeof v === 'string' && /^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?\s*$/.test(v) ? Number(v) : v);
    if (a.aff === 'INTEGER' && b.aff !== 'INTEGER') y = numerique(y);
    else if (b.aff === 'INTEGER' && a.aff !== 'INTEGER') x = numerique(x);
    else if (a.aff === 'TEXT' && !b.aff) y = String(y);
    else if (b.aff === 'TEXT' && !a.aff) x = String(x);
    const ordre = typeof x === typeof y ? (x < y ? -1 : x > y ? 1 : 0) : typeof x === 'number' ? -1 : 1;
    return bool({ '=': ordre === 0, '==': ordre === 0, '<>': ordre !== 0, '!=': ordre !== 0, '<': ordre < 0, '>': ordre > 0, '<=': ordre <= 0, '>=': ordre >= 0 }[o]);
  }

  function comme(a, b) {
    const motif = String(b.v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[\\s\\S]*').replace(/_/g, '[\\s\\S]');
    return bool(new RegExp(`^${motif}$`, 'i').test(String(a.v)));
  }

  /* Exécute « SELECT * FROM comptes WHERE … » sur TABLE. */
  function executer(sql) {
    const jetons = decouper(sql);
    let p = 0;
    const est = v => jetons[p] && jetons[p].t !== 'texte' && String(jetons[p].v).toUpperCase() === v;
    const prendre = v => { if (est(v)) { p++; return true; } return false; };
    const ici = () => {
      const j = jetons[p];
      if (!j) return erreur('Erreur de syntaxe SQL : la requête s’arrête trop tôt.');
      if ((j.t === 'nom' && NON_GERES.has(j.v.toUpperCase())) || (j.t === 'op' && ['+', '-', '*', '/', '%', '||'].includes(j.v))) {
        return erreur(`« ${j.v} » existe en SQL, mais cette base simulée ne le gère pas.`);
      }
      return erreur(`Erreur de syntaxe SQL près de « ${j.t === 'texte' ? `'${j.v}'` : j.v} ».`);
    };
    for (const mot of ['SELECT', '*', 'FROM', 'COMPTES', 'WHERE']) if (!prendre(mot)) ici();

    const ou = () => { let g = et(); while (prendre('OR')) { const a = g; const b = et(); g = l => bool(vrai(a(l)) || vrai(b(l))); } return g; };
    const et = () => { let g = non(); while (prendre('AND')) { const a = g; const b = non(); g = l => bool(vrai(a(l)) && vrai(b(l))); } return g; };
    const non = () => { if (prendre('NOT')) { const v = non(); return l => bool(!vrai(v(l))); } return egalite(); };
    function egalite() {
      let g = ordre();
      for (;;) {
        const a = g;
        const o = ['=', '==', '<>', '!='].find(est);
        if (o) { p++; const b = ordre(); g = l => comparer(o, a(l), b(l)); } else if (prendre('LIKE')) { const b = ordre(); g = l => comme(a(l), b(l)); } else if (est('NOT') && jetons[p + 1] && String(jetons[p + 1].v).toUpperCase() === 'LIKE') {
          p += 2; const b = ordre(); g = l => bool(!vrai(comme(a(l), b(l))));
        } else return g;
      }
    }
    function ordre() {
      let g = atome();
      for (;;) {
        const a = g;
        const o = ['<', '>', '<=', '>='].find(est);
        if (!o) return g;
        p++;
        const b = atome();
        g = l => comparer(o, a(l), b(l));
      }
    }
    function atome() {
      const j = jetons[p];
      if (!j) ici();
      if (j.t === 'texte' || j.t === 'nombre') { p++; return () => ({ v: j.v }); }
      if (prendre('(')) { const v = ou(); if (!prendre(')')) ici(); return v; }
      if (j.t === 'nom') {
        const nom = j.v.toLowerCase();
        if (Object.hasOwn(AFFINITES, nom)) { p++; return l => ({ v: l[nom], aff: AFFINITES[nom] }); }
        if (nom === 'true' || nom === 'false') { p++; return () => bool(nom === 'true'); }
        if (['and', 'or', 'not', 'like', 'where', 'from'].includes(nom) || NON_GERES.has(nom.toUpperCase())) ici();
        if (jetons[p + 1] && jetons[p + 1].v === '(') erreur(`La fonction « ${j.v} » n’est pas gérée par cette base simulée.`);
        erreur(`Colonne inconnue : « ${j.v} ».`);
      }
      return ici();
    }

    const condition = ou();
    if (prendre(';')) {
      while (prendre(';')) { /* points-virgules vides */ }
      if (p < jetons.length) erreur('Cette base n’accepte qu’une instruction à la fois.');
    }
    if (p < jetons.length) ici();
    return TABLE.filter(l => vrai(condition(l)));
  }

  // Position du commentaire « -- » ou « /* » hors des textes, sinon la fin.
  function debutCommentaire(sql) {
    let q = null;
    for (let i = 0; i < sql.length; i++) {
      if (q) { if (sql[i] === q) q = null; } else if (sql[i] === "'" || sql[i] === '"') q = sql[i];
      else if (sql.startsWith('--', i) || sql.startsWith('/*', i)) return i;
    }
    return sql.length;
  }

  const requeteFragile = (identifiant, motdepasse) =>
    `SELECT * FROM comptes WHERE identifiant = '${identifiant}' AND motdepasse = '${motdepasse}'`;
  const REQUETE_SURE = 'SELECT * FROM comptes WHERE identifiant = ? AND motdepasse = ?';

  /* Tentative de connexion. Renvoie { sql, compte, lignes, erreur, injection } ;
   * injection : la version fragile accepte ce que la version sûre refuse. */
  function connecter(identifiant, motdepasse, protege) {
    const exact = TABLE.filter(l => l.identifiant === identifiant && l.motdepasse === motdepasse);
    let lignes = [];
    let faute = null;
    const sql = requeteFragile(identifiant, motdepasse);
    try { lignes = executer(sql); } catch (e) {
      if (!(e instanceof ErreurSQL)) throw e;
      faute = e.message;
    }
    const injection = lignes.length > 0 && !exact.length;
    if (protege) return { sql: REQUETE_SURE, valeurs: [identifiant, motdepasse], lignes: exact, compte: exact[0] || null, erreur: null, injection };
    return { sql, lignes, compte: lignes[0] || null, erreur: faute, injection };
  }

  // ------------------------------------------------- Mission 4 : journal

  function fabriquerJournal() {
    const L = [];
    let pid = 2101;
    const ligne = (heure, texte, jour = 14) => L.push(`Dec ${jour} ${heure} srv-acacias ${texte}`);
    const ssh = (heure, texte) => ligne(heure, `sshd[${pid}]: ${texte}`);
    const echec = (heure, compte, ip, port, inconnu) => {
      if (inconnu) ssh(heure, `Invalid user ${compte} from ${ip} port ${port}`);
      ssh(heure, `Failed password for ${inconnu ? 'invalid user ' : ''}${compte} from ${ip} port ${port} ssh2`);
      pid += 2;
    };
    const cron = (heure, n) => {
      ligne(heure, `CRON[${n}]: pam_unix(cron:session): session opened for user root(uid=0) by (uid=0)`);
      ligne(heure, `CRON[${n}]: pam_unix(cron:session): session closed for user root`);
    };
    cron('00:17:01', 2088);
    echec('00:41:52', 'root', '198.51.100.7', 50212);
    echec('00:41:58', 'root', '198.51.100.7', 50218);
    cron('01:17:01', 2099);
    const attaquant = '203.0.113.45';
    const essais = [['root', 5], ['admin', 4, true], ['test', 3, true], ['stage', 6]];
    let s = 2 * 3600 + 13 * 60 + 5;
    let port = 40122;
    const heure = t => [t / 3600, (t / 60) % 60, t % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':');
    for (const [compte, n, inconnu] of essais) {
      for (let i = 0; i < n; i++) { echec(heure(s), compte, attaquant, port, inconnu); s += 4; port += 6; }
    }
    ssh(heure(s), `Accepted password for stage from ${attaquant} port ${port} ssh2`);
    ssh(heure(s), 'pam_unix(sshd:session): session opened for user stage(uid=1004) by (uid=0)');
    ligne(heure(s + 48), 'sudo:    stage : user NOT in sudoers ; TTY=pts/0 ; PWD=/home/stage ; USER=root ; COMMAND=/usr/bin/cat /etc/shadow');
    ssh(heure(s + 95), `Disconnected from user stage ${attaquant} port ${port}`);
    ssh(heure(s + 95), 'pam_unix(sshd:session): session closed for user stage');
    pid += 2;
    cron('02:17:01', 2160);
    echec('05:30:12', 'root', '198.51.100.7', 50990);
    cron('06:17:01', 2171);
    ssh('07:58:20', 'Accepted publickey for mehdi from 192.168.10.31 port 52210 ssh2: ED25519 SHA256:Zk3vQ0exempleFictif');
    ssh('07:58:20', 'pam_unix(sshd:session): session opened for user mehdi(uid=1002) by (uid=0)');
    pid += 2;
    echec('08:01:44', 'lina', '192.168.10.23', 51744);
    echec('08:01:51', 'lina', '192.168.10.23', 51744);
    pid -= 2;
    ssh('08:02:03', 'Accepted password for lina from 192.168.10.23 port 51744 ssh2');
    ssh('08:02:03', 'pam_unix(sshd:session): session opened for user lina(uid=1001) by (uid=0)');
    return L;
  }
  const JOURNAL = fabriquerJournal();
  const filtrer = (...termes) => JOURNAL.filter(l => termes.every(t => l.includes(t)));
  const citer = t => `'${t.replace(/'/g, "'\\''")}'`;
  function commande(...termes) {
    const utiles = termes.filter(Boolean);
    if (!utiles.length) return 'cat auth.log';
    return utiles.map((t, i) => `grep -F -- ${citer(t)}${i ? '' : ' auth.log'}`).join(' | ');
  }

  return { TYPES, VITESSE, combinaisons, grandNombre, duree, COMPTES, DICTIONNAIRE, attaquer,
    TABLE, executer, connecter, requeteFragile, debutCommentaire, ErreurSQL, REQUETE_SURE, JOURNAL, filtrer, commande };
});
