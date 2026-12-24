# Journal d'orchestration

Une entrée par tâche, la plus récente en haut. Voir le protocole dans
`CLAUDE.md`.

## État actuel

À tenir à jour à la fin de chaque tâche. Relu au début de chaque session.

**Décisions durables**

- Protocole du 2026-11-29 : Codex n'écrit que les **cours** ; TP, fiches et
  exercices sont écrits par Claude (sous-agent `redacteur`). Claude Code lit
  lui-même la ressource, signale les erreurs **une seule fois**, et l'auteur
  rectifie. Plus de relecteur ni de vérificateur.
- Rédaction d'un livret SNT (méthode du thème Internet, 2026-12-02, à
  reprendre pour les thèmes suivants) :
  - **Livrable** : un livret élève LaTeX (`fichiers/<livret>.tex` + PDF
    élève, XeLaTeX en deux passes, sans fichiers auxiliaires), une page
    `index.qmd` (sections « Document » et « Présentation animée » : iframe,
    lien « Ouvrir en grand », équivalent PDF, `resources:`) et une
    animation `/animation-cours` (plus de beamer). Le corrigé professeur
    (`\def\PROF{1}`) se compile dans `.review/`, jamais dans le dépôt.
  - **Modèle** : `snt/03-internet/cours-livret-2-routage-tcp/` (préambule
    et macros `\trou`, `\rep`, `\reponse`, `\ensei`, `\voir`, `docbox`,
    `\activite`, `\aretenir`, `\motsproposes`, `\seance`, `\sect`,
    `\entete`, `\hd`, `\case`).
  - **Format imposé par l'enseignant** : tutoiement ; ni « Vérifie que tu
    as compris », ni bilan, ni test d'entrée, ni tableau des problèmes ; un
    « À retenir » à la fin de chaque section ; des « Mots proposés » suivis
    d'une phrase à trous ; le moins de livrets possible, 1 h 30 chacun,
    4 pages (5 au plus ; livret 1 : 4) ; pas de masque de sous-réseau comme
    notion (absent du programme) ; aucune commande à taper sur les postes Linux
    (simulateur en ligne ou papier).
  - **Mise en page** : `\Needspace` modéré (jamais de `\newpage`), lignes de
    réponse de 7 mm (ne pas les resserrer pour gagner une page : passer
    plutôt à 5 pages), espaces insécables dans les nombres, méthodes en
    liste numérotée, tout terme expliqué avant d'être demandé.
  - **Codex** : le lancer depuis Claude Code avec `< /dev/null`, sinon il
    attend sur « Reading additional input from stdin... ».
  - **Déroulé** : Claude Code écrit `.review/consigne.md` (numérotation des
    sections, documents et activités à la suite du livret précédent ;
    valeurs et exemples imposés, calculs déjà vérifiés ; extraits du
    programme ; « aucun chiffre inventé ») → Codex rédige → commit du
    premier jet → constats une fois → Codex corrige → Claude Code fait
    l'animation avec les mêmes noms et valeurs (moteur commun, police
    Nunito locale, test Playwright de toutes les étapes, de la pause et du
    retour) → `verifier_sources.py`, rendu avec `-M draft:false` → PR.
  - **Branches** : une par livret, créée depuis `main` **après** la fusion
    du livret précédent (`git merge` est interdit : sinon conflit dans ce
    journal, à résoudre par l'enseignant sur GitHub). Mise en ligne dans
    une branche `…-publier` sur demande de l'enseignant.

**En cours**

- BTS CIEL 2, chapitre 10 pare-feu et DMZ (demande du 2026-12-23 : « On passe
  au chapitre suivant, pare-feu et DMZ ») : cours animé en brouillon (PR #190),
  fiche en brouillon (branche `cours/bts2-pare-feu-dmz-fiche`, PR ouverte, à
  fusionner après la #190). À faire, une PR chacun : TP 8 Lumitech, exercices
  corrigés.
  **À essayer dans Packet Tracer** : la configuration ASA du cours (commandes
  relevées dans l'aide de Packet Tracer 9.0.1, pas encore exécutées).

- BTS CIEL 2, chapitre 09 NAT/PAT (demande du 2026-12-22 : « On passe au
  NAT/PAT ») : cours animé et fiche (PR #188), TP 7 Lumitech et exercices
  (PR #189), publiés.
  **À trancher** : sort des anciens brouillons `cours-nat-pat` et
  `tp-nat-pat`, conservés ; PDF et fichiers des brouillons accessibles en ligne
  à qui connaît leur adresse (seule la page HTML est vidée).

- BTS CIEL 1 et 2, TP « Analyse de trames » (demande du 2026-12-17) : lien
  HTTP remplacé par `http://testasp.vulnweb.com/Login.asp` dans les deux TP
  (BTS2 : PR #170, fusionnée ; BTS1 : branche `cours/bts1-trames-lien-http`).
  **À trancher** : refaire les trois captures HTTP (ancien serveur).

- BTS CIEL 1 et 2, cours TCP et UDP (demande du 2026-12-09) : animation
  « TCP et UDP animés » ajoutée au cours BTS1 (copie de celle du cours
  BTS2, police intégrée) et QCM « TCP ou UDP ? » (PDF fourni par
  l'enseignant) lié dans les deux cours ; branche
  `cours/bts-tcp-udp-animation-qcm`.
  **À trancher** : le QCM porte « BTS CIEL 1 » et tutoie, y compris en BTS2.

- Rubrique « Outils » (demande du 2026-12-17) : quatre projets web, un par un.
  Faits et fusionnés (PR #172 et #173) : (1) **jeu de programmation**,
  `outils/jeu-robot/`, 10 niveaux, mini-interpréteur Python intégré ;
  (2) **éditeur Python**, `outils/editeur-python/`, vrai Python 3.14 par
  Pyodide hébergé sur le site (accord de l'enseignant pour dépasser 5 Mo), les
  16 exercices des TP 1 et 2, dont 12 vérifiés automatiquement. Mise en ligne
  (`draft: false`) : PR #174 fusionnée. (3) **laboratoire de cybersécurité**,
  `outils/labo-cyber/`, 4 missions simulées : PR #175 fusionnée, mise en ligne
  (`draft: false`) dans la branche `infra/outils-labo-cyber-publier`, PR
  ouverte : en ligne à la fusion.
  **À faire** : essai de l'éditeur sur un poste élève (temps du premier
  chargement) ; mini Packet Tracer.
  **À trancher** : toutes les pages du site chargent la police Source Sans Pro
  depuis Google Fonts (thème `cosmo`), contraire à la règle « aucun service
  tiers ». La limite de `publier.yml` a été portée à 40 minutes par
  l'enseignant le 2026-12-17.

- BTS CIEL 2, UML (demande du 2026-12-02) : l'enseignant a choisi le
  2026-12-03 de ranger l'UML dans le domaine **`programmation`** (pas de
  domaine `uml` dans le schéma). Chapitres `01-diagramme-cas-utilisation`,
  `02-diagramme-classe`, `03-diagramme-sequence` ; seul le 02 a une
  ressource : `cours-diagramme-classe-anime` (animation 37 étapes + page
  Codex), PR #146 fusionnée ; mise en ligne (`draft: false`) faite
  (PR #147 fusionnée).
  **À faire** : cours des chapitres 01 et 03 ; dans le PDF, pas de
  caractères `─ ◇ ▶` en code (absents de la police à chasse fixe).

- SNT Internet, livret 1 (demande du 2026-12-04, branche
  `cours/snt-internet-livret1-4pages`, PR ouverte) : **4 pages**, « L'adresse
  IP » (section 2, activité 1.2 au simulateur) avant « Découper en paquets »
  (section 3, activité 1.3), masque retiré ; titre « des adresses et des
  paquets » ; animation alignée ; renvoi du livret 2 corrigé. Les PR #148 et
  #149 sont fusionnées. Déjà publié : en ligne dès la fusion.

- SNT, thème Internet (`snt/03-internet/`, demande du 2026-12-02, plan validé
  pas à pas avec l'enseignant) : **3 livrets** de 1 h 30 — (1) paquets,
  adresses IP, DNS ; (2) routage, TTL, TCP ; (3) supports physiques,
  pair-à-pair, trafic, enjeux. Format imposé pour les livrets SNT : ni
  « Vérifie que tu as compris », ni bilan, ni test d'entrée, ni tableau des
  problèmes ; une présentation `/animation-cours` par livret (plus de beamer).
  Postes sous Linux mais **aucune commande à taper** : manipulations dans le
  simulateur en ligne de l'académie de Bordeaux (v4.1,
  `app-techno-bordeaux.vercel.app/simulation_reseaux_academie_bordeaux.html`),
  Filius n'étant pas installé. Codex écrit le livret LaTeX
  (`fichiers/*.tex` + PDF élève ; corrigé dans `.review/`), Claude Code
  l'animation ; une branche et une PR par livret. Livrets 1 (#141), 2
  (#142) et 3 (#143) fusionnés ; mise en ligne des trois (`draft: false`)
  (PR #144) fusionnée. Le simulateur ne fait pas de reroutage
  automatique (un routeur = ses réseaux directs + une passerelle) : routage
  de proche en proche et pannes travaillés sur papier. `git merge` est
  interdit par `.claude/settings.json` : une branche créée avant la fusion
  d'une autre se met à jour sur GitHub (« Resolve conflicts ») par
  l'enseignant. **À faire** (si l'enseignant le demande) : livret 3 sur
  5 pages (lignes de réponse de 4,5 mm en 3.1, titre 12 seul en bas de la
  page 3).
  `fiche-adressage-ip` reste en brouillon, telle quelle (demande de
  l'enseignant).

- BTS CIEL 1, réseaux (demande du 2026-12-02) : PR #138 (HTTP en 05, TCP et
  UDP en 06, DHCP en 07) et #139 (`cours-http-anime`) fusionnées. `cours-http-anime`
  publié (PR #180 fusionnée, qui remplace la #140, fermée). Ce cours copie le cours
  animé HTTP de BTS2 : corriger aux deux endroits si besoin.
  **À trancher** : les PR #105 à #109, en conflit, utilisent les anciens
  numéros (le FTP, #105, n'est pas sur le site).

- SNT « 02 — Le Web » : quatre animations (`cours-anime-*`), fusionnées et
  publiées le 2026-12-01 (PR #134 et #135).
- SNT, nouvelle section « 04 — Révision » : `fiche-revision-livrets-2-3`
  fusionnée (PR #136), publication en cours (branche
  `cours/snt-web-revision-publier`, PR ouverte). En ligne à la fusion.

- SNT, rubrique « Évaluation » (`snt/evaluation/`, branche
  `infra/snt-evaluation`, PR #119) : chaque élève voit ses notes en tapant
  son prénom et un **code personnel** de 8 caractères (`XXXX-XXXX`). Le
  2026-11-23, l'enseignant a d'abord demandé la date de naissance, puis a
  préféré le code. `scripts/notes_snt.py` chiffre le classeur (AES-GCM,
  PBKDF2 600 000 itérations) dans `snt/evaluation/notes.json`, sans aucun
  nom en clair. Les 127 élèves des quatre classes y sont. Codes et coupons
  sont dans `~/bulletins-notes/` (`codes_snt.csv`, `coupons_snt.html`) :
  ils sont privés, jamais dans le dépôt, et les codes restent les mêmes
  d'une mise à jour à l'autre. Le classeur
  `Notes_SNT_Secondes(2).xlsx` a été sorti du dépôt et git ignore les
  fichiers `Notes_*.xlsx`. **À faire** : après fusion, imprimer et
  distribuer les coupons. À chaque nouvelle note, relancer le script et
  faire une PR qui ne change que `notes.json`.

- BTS CIEL 2, chapitre 01 « VLAN et routage inter-VLAN » : PR #116 (VLAN)
  et #118 (routage inter-VLAN) fusionnées, ressources en brouillon.
  2026-12-01 (branche `cours/bts2-vlan-animation`, PR ouverte) : page du
  chapitre scindée en « VLAN », « Routage inter-VLAN » et « Pour les deux
  parties » (listes par nom de dossier : `cours-vlan*`, `tp-vlan*`,
  `cours-routage*`, `tp-routage*`, `exercices-…`, `fiche-*`), et nouveau
  `cours-vlan-anime`. PR #131 et #132 (reprise « premier principe », tous
  les ports des 2960, 26 écrans) fusionnées. `cours-vlan-anime` passé en
  `draft: false` à la demande de l'enseignant (branche
  `cours/bts2-vlan-anime-publier`, PR ouverte) ; le reste du chapitre reste
  en brouillon. **À faire** : vérifier dans Packet
  Tracer la valeur « Vlans allowed on trunk » (1-4094 ou 1-1005) ; les
  étiquettes Fa0/1 et Fa0/11 sont barrées dans `cours-vlan/img/vlan-lycee.svg`.

- BTS CIEL 2, refonte conceptuelle de `cours-ospf` (demande de
  l'enseignant du 2026-11-21, plan validé) : branche
  `cours/bts2-ospf-conceptuel`, copie de travail `../jbs-sti-ospf`. Cours
  sans commande IOS, 8 sections, une animation par section via un moteur
  commun `cours-ospf/fichiers/etapes.js`. Sections 1 et 2 faites. À faire :
  sections 3 à 8, puis annexe `fiche-ospf-commandes` (commandes retirées).
  Codex doit être lancé avec `< /dev/null`, sinon il attend l'entrée
  standard en arrière-plan.

- BTS CIEL 1, chapitre 01 : TP2 « Création de LAN » en trois parties
  (`tp-creation-lan-1`, `-2`, `-3`), PR #110 fusionnée ; publication en
  cours (branche `cours/bts1-reseaux-tp-creation-lan-publier`, PR ouverte).
  Le TP2 revient en ligne à la fusion de cette PR.

- BTS CIEL 1, réseaux, chapitres 04 à 09 (demande du 2026-11-18 : « pour
  les cours fait juste un beamer first principle pour chaque protocole »,
  « tout au même format », anciens cours supprimés) : un diaporama beamer
  « premier principe » par protocole, écrit par Codex (préambule commun de
  `diaporama-http.tex`, règles dans `.review/beamer-commun.md`, non
  versionné), plus les TP DNS et FTP (sous-agent redacteur, d'après
  `TP_DHCP_HTTP_DNS_FTP.pdf`, parties D et E). Une branche et une PR par
  protocole, **empilées** : réorganisation (#102) ← DNS ← puis ARP, FTP,
  DHCP, TCP/UDP, HTTP. **DNS** (`cours/bts1-dns`) : PR ouverte. **En
  cours** (worktrees `/home/admin/jbs-<protocole>`) : ARP (cours-arp
  supprimé), FTP (diaporama + TP), DHCP (réécrit en place, cours-dhcp
  supprimé, aliases), TCP/UDP (cours-tcp-udp publié à supprimer, aliases
  à ajouter), HTTP (réécrit en place). Exemples des diaporamas :
  192.168.10.0/24, example.com, 203.0.113.0/24, 198.51.100.0/24, jamais
  ceux du TP (192.168.1.0/24, DHCP .250, HTTP .251, FTP .252, DNS .253,
  passerelle .254). Lancer Codex en tâche de fond avec `< /dev/null` : sans
  cela, il peut attendre sur stdin indéfiniment.

- Charte graphique « encre sur papier » (`DESIGN.md`), branche
  `infra/charte-encre-papier` : HTML migré (tokens dans `_brand.yml` et
  `:root` de `theme.scss`, Nunito variable locale, composants `.carte`,
  `.tag`, `.bouton`, `.bandeau`, `.section-finale`, thème sombre supprimé).
  **PDF** : migré dans la branche `infra/charte-pdf` (encre sur papier,
  Nunito variable via fontspec, repli si le fichier manque) ; **non
  compilé en local** (TeX Live sans `luaotfload`, pas de `sudo`) : la CI de
  la PR fait foi.

- BTS CIEL 1, nouveau chapitre « Systèmes › 01 — Excel » (branche
  `cours/bts1-excel`) : TP Excel partie 1 (facture) et partie 2 (relevé de
  notes), repris du PDF de l'enseignant (export Notion « Cours 5 »,
  `tp_Excel.pdf`, non versionné). PR #92 fusionnée ; passés en
  `draft: false` le 2026-11-05 à la demande expresse de l'enseignant
  (branche `cours/bts1-excel-publier`). Domaine `systemes` choisi faute
  de domaine « bureautique ». PDF vérifiés en local (4 et 5 pages A4)
  après installation de `texlive-luatex`, `texlive-fonts-extra` et
  `librsvg2-bin` par l'enseignant. Reste : fichier
  `.xlsx` de la partie 2 (lien Google Drive pour l'instant), figure du
  commentaire de K18 absente de la source.
- BTS CIEL 1, chapitre 01 : cours « Un salut sur Snapchat » (PDF de
  l'enseignant tel quel) et TP « Voir l'encapsulation avec Packet Tracer »
  (branches `cours/bts1-reseaux-osi-snapchat` puis `…-publie` : passés en
  `draft: false` à la demande expresse de l'enseignant le 2026-11-01). Le `.tex` fourni
  n'avait pas de préambule : le PDF de l'énoncé a été compilé avec un préambule
  reconstitué (mise en page à vérifier). Corrigé non publié, à la demande de
  l'enseignant ; PDF du corrigé gardé dans `OSI/` (non versionné).
- BTS CIEL 1, publication (branche `cours/bts1-reseaux-publication`) : TP0 à TP4
  et cours « Adresse IPv4 et masque » passés en `draft: false` à la demande
  expresse de l'enseignant ; correctif du TP2 (image dans un encadré, échec du
  PDF en CI). Cours 1, 2 et ARP restent en brouillon. Rappel : le corrigé des
  questions 11 et 17 du TP4 est dans le texte élève.
- BTS CIEL 1, cours « Adresse IPv4 et masque de sous-réseau » (diaporama
  `.pptx` de l'enseignant réduit de 101 à 29 diapositives (étapes intermédiaires de construction supprimées ; original conservé à la racine, non versionné), branche
  `cours/bts1-reseaux-masque-ipv4`, empilée sur la PR #79). Pas de PDF : à
  fournir par l'enseignant si on veut le même format que les cours 1 et 2.
- BTS CIEL 1, TP3 (Wireshark, 9 images) et TP4 (ARP bis, 21 images) repris de
  Notion (branche `cours/bts1-reseaux-tp-3-4`, empilée sur la PR #78). Textes
  alternatifs écrits après examen de chaque image. Reste : la page « Adressage
  logique et physique » (fichiers à déposer par l'enseignant).
- BTS CIEL 1, TP0, TP1 et TP2 repris de Notion (branche
  `cours/bts1-reseaux-tp-0-4`, PR #78, empilée sur la PR #77).
  Vérificateur : À REPRENDRE, textes alternatifs corrigés après examen des
  images ; défauts du texte source (WPA2, numérotation, tutoiement) laissés
  tels quels, listés dans la PR.
- BTS CIEL 1, reprise des ressources Notion « Plateforme BTS CIEL 1 » sans
  réécriture (branche `cours/bts1-reseaux-intro-osi`) : cours 1 (introduction)
  et 2 (OSI/TCP-IP) en page + PDF, cours ARP remplacé par la page Notion. À
  faire : page Notion « Adressage logique et physique » (cours, feuilles
  d'exercices) et TP0 à TP4 (pages Notion non encore lues), dès que
  l'enseignant dépose les fichiers ; tout va dans `bts1/`.
- Chapitre SNT « 02 — Le Web » : **le 2026-10-29, cinq ressources retirées à la demande de l'enseignant ; restent les livrets 1 à 4, avec les beamers des séances 2, 3 et 4 (branche `cours/snt-web-beamers`)** (retrait fusionné). Historique : 5 ressources (`seance-2-texte-vers-page-web`,
  `livret-3` et `seance-3-client-serveur-http`, `livret-4` et
  `seance-4-chercher-publier-proteger`), **publiées par l'enseignant**
  (PR #64 et #65), puis ramenées au format « page + PDF » (PR #67) : la
  conversion Quarto avait modifié la forme, l'enseignant veut ses documents
  « tels quels ». Livrets en version élève seulement. Livret 2 publié
  (`livret-2-html-css`, order 27, nouvelle version du 2026-10-29, PDF de l'enseignant, branche `cours/snt-web-livret-2-v4`) ; livret 1 publié (`livret-1-relier-documents`, order 15, PR de la branche `cours/snt-web-livret-1`). Sources `.tex` et PDF sur la branche `cours/snt-web-sources`
  (`publication/`, hors `main`).
- Série subnetting / VLSM du chapitre 02 BTS2 : cours subnetting (PR #32),
  fiche méthode subnetting (`fiche-subnetting-methode`, order 15 ; longueur
  à contrôler sur le PDF de la CI), exercices 1 (PR #34) et 2
  (`exercices-subnetting-approfondissement`, order 17), TP subnetting + DHCP
  (`tp-subnetting-dhcp`, order 18, publié, PR #36 et #37), cours VLSM
  (`cours-vlsm`, order 19, publié, PR #38 et #41), renumérotation des TP
  (PR #39 : VLSM = TP 4, order 30 ; OSPF = TP 5 ; ACL = TP 6), puis
  fiche VLSM (`fiche-vlsm-methode`, order 21, publiée, PR #40 et #41),
  exercices VLSM 1 (`exercices-vlsm-entrainement`, order 22, brouillon, PR #42)
  et 2 (`exercices-vlsm-approfondissement`, order 23, publiée, PR #43). Le bloc VLSM du chapitre 02 est complet.
- Chapitre 05 NAT/PAT BTS2 (`bts2/reseaux/05-nat-pat/`), à partir du
  `cours_nat-pat.tex` et du TP de l'enseignant (fichiers non suivis à la
  racine) : cours (`cours-nat-pat`, order 10, brouillon, PR #46), fiche
  (`fiche-nat-pat`, order 15, PR #48), exercices (`exercices-nat-pat`,
  order 16, PR #49), TP 7 (`tp-nat-pat`, order 20, option A : fil rouge +
  FAI et serveur public, PR #50). Le chapitre est complet.
- Réécriture courte des cours par Codex (nouveau protocole, PR #47 et #51) :
  cours subnetting (PR #52, publié, 558 → 257 lignes, 3 SVG), cours VLSM
  (PR #53, 518 → 230 lignes, 2 SVG nouveaux), cours routage dynamique
  (`cours-ospf`, **publié par l'enseignant**, PR #56, 776 → 292 lignes, progression du PDF
  `Routage_dynamique.pdf` : statique → RIPv2 → redondance → OSPF,
  exemple HexaTech, 4 SVG dont `rip-sauts` nouveau). Ensuite, selon
  l'enseignant : cours NAT/PAT au même format, puis chapitre 06 pare-feu
  et DMZ (ASA 5506-X).
- Fiche d'exercices courte « classes A, B et C »
  (`exercices-subnetting-classes`, order 12, brouillon, écrite par Codex) :
  3 découpages en sous-réseaux égaux (192.168.10.0/24, 172.16.0.0/16,
  10.0.0.0/8), énoncés sur une page, corrigé après saut de page.
- Fiche d'exercices VLSM d'une page (`exercices-vlsm-fiche`, order 20,
  **publiée par l'enseignant**, écrite par Codex) : 3 plans VLSM
  (192.168.80.0/24, 10.10.20.0/24, 172.20.0.0/22 avec un /23), colonne
  « Ordre » pour le tri, corrigé après saut de page. Le cours VLSM reste
  tel quel (décision de l'enseignant).
- SNT, thème Le Web (`snt/02-web/`, chapitre « 02 — Le Web ») : cours
  `cours-html-css` (livret 2 de l'enseignant, HTML et CSS, brouillon,
  version élève seule, repris tel quel : règles SNT ≠ BTS). Le chapitre
  Internet est devenu `snt/03-internet` (renumérotation demandée). Livrets 1,
  3 et 4 à venir ; `connexion.php` et `demo-web-corrige` réservés au livret 3
  et au poste de l'enseignant.
  Le brouillon `cours-fonctionnement-web` (PR #61, créé en `snt/02-web`) a été
  déplacé dans `snt/02-web` (champ `chapitre` corrigé). Les deux cours sont
  **publiés à la demande de l'enseignant** (PR de publication) : fonctionnement
  du Web `order: 10`, HTML et CSS `order: 20`.
- Page « Examen » BTS2 (`bts2/examen/index.qmd`, **publiée à la demande de l'enseignant**, PR #58) : tableau de bord des annales E4 option A
  (BTS SN 2016-2019 et 2021-2024, BTS CIEL 2025-2026), 20 thèmes réseaux,
  terrain/IoT et UML, comptés sur le domaine professionnel des sujets
  (corrigés non lus).
- TP « Du routage statique au routage dynamique »
  (`bts2/reseaux/03-routage-dynamique/tp-routage-statique-dynamique`,
  order 15, **publié à la demande de l'enseignant**) : TP LaTeX de
  l'enseignant (cinq séances HexaTech, 9 h, une page par séance), mis en
  ligne sous forme de page de présentation + PDF téléchargeable
  (`fichiers/`), source `.tex` jointe. Le corrigé
  (`tp_routage_dynamique_corrige.tex`, non suivi à la racine) n'est pas
  publié : dépôt public.

**À faire**

- `snt/02-web` (5 pages « page + PDF », PR #67) : vérifier sur le site que
  le déploiement de la PR #67 est passé et que les 5 PDF s'ouvrent ; le PDF
  de la séance 2 est compilé depuis une copie où 3 barres obliques en trop
  du `.tex` ont été retirées (`\Télécharger`, `\HTML`, `\Changer`) ; PDF
  compilés en local (XeLaTeX), pas sur Overleaf ; `objectifs`, `mots-cles`
  et `duree: "1 h 30"` des pages viennent de la conversion, pas de
  l'enseignant. Branche `cours/snt-web-sources` : contient les corrigés
  (`.tex`) sur un dépôt public, à supprimer si l'enseignant le souhaite.

- `snt/02-web/cours-html-css` (publié) : relire le rendu HTML et PDF de la
  CI (numéros de ligne du document 6, cases du tableau 2.4, 5 SVG), la photo
  d'attente `photo.svg` (à remplacer par une vraie photo du lycée) et le
  texte d'ajout sous le document 6 (couleurs non montrées).

- `bts2/reseaux/03-routage-dynamique/tp-routage-statique-dynamique`
  (publié) : le PDF de `fichiers/` est compilé à la main (pdfLaTeX) ; le
  recompiler et le recopier après toute modification du `.tex`. Les
  séances sont nommées « Séance 1 » à « Séance 5 » pour ne pas se
  confondre avec la numérotation des TP du site (TP 5 = fil rouge OSPF).

- `bts2/examen` (publiée) : vérifier sur le site le HTML (graphique
  cliquable) et le PDF, et la place de « Examen » dans la barre latérale ;
  cliquer les 8 liens éduscol (non vérifiés : éduscol répondait 503) ;
  chercher les pages 2016 et 2017 (Codex propose
  `epreuve-e4-bts-sn-2016-informatique-et-reseaux` et `…-2017-…`, non
  vérifiées) ; numérotation des questions 2019 reconstituée.

- `bts2/reseaux/02-subnetting-vlsm/exercices-vlsm-fiche` (publiée) :
  vérifier sur le PDF de la CI que les énoncés tiennent sur une page et que
  les colonnes Réseau et Diffusion laissent la place d'écrire.
- `bts2/reseaux/02-subnetting-vlsm/exercices-subnetting-classes`
  (brouillon) : vérifier sur le PDF de la CI que les trois énoncés tiennent
  sur une page A4 (estimation : de justesse) et que les tableaux à compléter
  laissent assez de place pour écrire.
- `bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm` et `cours-vlsm`
  (publiés, réécrits par Codex) : relire le PDF de la CI et les figures
  (`frontiere`, `blocs`, `bornes` ; `ordre-blocs`, `plan-vlsm`) ; dire si
  ce format court sert de modèle pour les cours suivants.
- `bts2/reseaux/05-nat-pat/tp-nat-pat` (brouillon) : relire le PDF de la
  CI et le SVG ; confirmer dans Packet Tracer que la route
  `198.51.100.8/29 → Null0` de FW ne gêne pas les adresses traduites (.9 à
  .11, traduction outside → inside avant routage), le comportement de la
  panne A (G0/1 sans `ip nat inside`), les compteurs du pool dans
  `show ip nat statistics`, la disparition des entrées avec *Fast Forward
  Time*, et les résultats du défi (https et ping vers .2).
- `bts2/reseaux/05-nat-pat/exercices-nat-pat` (brouillon) : confirmer dans
  Packet Tracer l'entrée de flux vers une statique (ex. 4, ligne 2) et son
  effacement par `clear ip nat translation *`, et la réaction à un nom de
  pool mal orthographié (ex. 8) ; ajouter le lien vers la fiche une fois
  les PR #48 et #49 fusionnées.
- `bts2/reseaux/05-nat-pat/fiche-nat-pat` (brouillon) : relire le PDF de la
  CI (2 à 3 pages) et les formulations prudentes du tableau des pièges.
- `bts2/reseaux/05-nat-pat/cours-nat-pat` (brouillon) : relire le PDF de la
  CI (sorties `show ip nat translations` de 79 caractères) et les 4 SVG ;
  confirmer dans Packet Tracer le format des sorties `show ip nat
  translations`, la conservation du port source en PAT (51000 gardé, 1024
  attribué), les délais d'expiration, `static tcp … interface g0/1 443`,
  `show ip nat translations verbose`, `debug ip nat` et le filtre
  `| include` ; valider les écarts au `.tex` (exemple PAT, route par défaut
  du corrigé 3, figure 172.25.0.0/16 non reprise).
- `bts2/reseaux/02-subnetting-vlsm/exercices-vlsm-approfondissement`
  (publiée par l'enseignant dans la PR #43) : relire le PDF de la CI ; valider le contexte « Varenne
  Médical », l'exercice 5.2 (seconde erreur « un /31 suffit » ajoutée pour
  que le piège ait un effet) et la présentation de l'exercice 4 en projet de
  configuration à contrôler avant saisie (IOS refuserait sans doute
  172.18.7.127/25, comportement non vérifié).
- `bts2/reseaux/02-subnetting-vlsm/exercices-vlsm-entrainement` (brouillon) :
  relire le PDF de la CI (tableaux de 8 colonnes) ; valider le contexte
  « Brasserie Delorme » et la topologie du siège, choisis par le rédacteur.
- `bts2/reseaux/02-subnetting-vlsm/fiche-vlsm-methode` (publiée) : relire
  le PDF de la CI (mémo à 7 colonnes, bloc `text` d'environ 82 caractères).
- `bts2/reseaux/02-subnetting-vlsm/cours-vlsm` (publié) : relire le PDF
  de la CI et les deux SVG ; décider de garder la propriété « en ordre
  décroissant, la première adresse libre est alignée » (ajout, absent du
  beamer), la Q3 redondante avec la section « Piège », et le contre-exemple
  `10.6.4.1` (c'est aussi l'adresse de R1 dans le corrigé). La question des adresses libres du TP 4 (partie 1) a sa
  réponse dans ce cours : la reformuler ou l'accepter.
- `bts2/reseaux/02-subnetting-vlsm/tp-subnetting-dhcp` (publié) : confirmer dans Packet Tracer `show ip dhcp pool` (libellés
  Total / Excluded / Leased), le libellé « Maximum Number of Users » de
  Server-PT, l'absence de réponse de Server-PT quand `giaddr` n'appartient à
  aucun pool, et les effets des trois cas du bonus.

- `bts1/reseaux/06-services-reseau/cours-dhcp` et
  `bts1/reseaux/04-couche-liaison/cours-arp` (brouillons) : supprimer le bloc
  `format:` avant publication, sinon le HTML ne sera pas produit (voir PR #18).
- `snt/02-internet/fiche-adressage-ip` : encore en `draft: true`.
- Entrée `infra/ci-latex` : numéro de pull request à renseigner.
- `bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm` (publié) : recentré
  sur le subnetting ; le TP 3 (publié) cite encore l'ancien titre et le plan
  VLSM retiré : à reprendre avec le cours VLSM (order < 20) et la
  renumérotation des TP. Vocabulaire fixé : taille de bloc = 2^h adresses,
  pas d'avancement = 256 − octet significatif.
- Décider d'un garde-fou côté PR sur les ancres (CODEOWNERS ou contrôle CI
  des chemins), branche `infra/` par l'enseignant.
- `bts2/reseaux/04-acl/cours-acl` (brouillon) : fusionner la PR du TP OSPF
  avant (lien vers le TP 4) ; relire le PDF de la CI ; confirmer dans Packet
  Tracer les sorties `show access-lists` et `show ip interface`, `ssh -l`
  depuis un PC, et le cas d'une ACL appliquée mais inexistante.
- `bts2/reseaux/04-acl/tp-acl` (brouillon) : relire le PDF de la CI ;
  confirmer en salle que R1 perd aussi FW pendant la panne (INIT), et le
  comportement de `ipconfig /renew` (T1).
- `bts2/reseaux/03-routage-dynamique/cours-ospf` (publié, réécrit court
  par Codex) : relire le PDF de la CI et les 4 SVG (`topologie`,
  `rip-sauts`, `arbre-spf`, `voisinage`) ; confirmer dans Packet Tracer
  la ligne `R 192.168.3.0/24 [120/2] via 10.0.12.2` et la bascule RIP par
  R2 après `shutdown` de R1 G0/2.
- `bts2/reseaux/01-vlan-inter-vlan/fiche-vlan-inter-vlan` (brouillon) :
  décider de la longueur (≈ 4 pages, encadré 3560 à garder ou non).
- `bts2/reseaux/03-routage-dynamique/tp-ospf` (brouillon) : relire le PDF de
  la CI ; confirmer en salle l'apparition de `O*E2` (Null0 +
  `default-information originate`), le format de `%OSPF-5-ADJCHG` et le
  recalcul du coût après `bandwidth 100000`.
- Chapitre 02 en deux blocs (décision de l'enseignant) : subnetting (cours
  actuel recentré, même dossier ; fiche méthode ; exercices 1 et 2 ; TP
  subnetting + DHCP serveur, routeur et relais), puis VLSM (cours à partir du
  beamer de l'enseignant, exemple de classe C d'abord, 10.6.0.0/15 en
  exercice ; fiche ; exercices 1 et 2 ; TP 3 actuel). Les TP sont renumérotés
  (subnetting = TP 3, VLSM = TP 4, OSPF = TP 5, ACL = TP 6).
- Ensuite : NAT/PAT, pare-feu et DMZ (ASA 5506-X).

**Décisions durables**

- 2026-12-17 : navigation (branche `infra/navigation`, accord de
  l'enseignant). Les pages de formation et de domaine listent les
  ressources en tableaux par type (Cours, Fiches, Exercices et QCM, TP),
  triés par chapitre puis `order`. Un index de chapitre sans ressource
  publiée est en `draft: true`, pour ne pas montrer de page vide. **En
  publiant la première ressource d'un chapitre, la branche `…-publier`
  passe aussi l'index du chapitre à `draft: false`.** L'ordre des
  rubriques est fixé par `order` dans leur index : Réseaux (10) avant
  Programmation ou Systèmes (20), Examen et Évaluation en dernier (90).
- 2026-12-18 : les cartes de l'accueil (`index.qmd`) sont remplies par des
  listes automatiques (`_extensions/vintage/liste-liens.ejs`) : un chapitre
  publié s'y ajoute seul. Seul un **nouveau domaine** demande une liste de
  plus dans `index.qmd`. Menu latéral : chapitres visibles, ressources
  repliées (`collapse-level` dans `_quarto.yml`).
- 2026-11-20 : BTS CIEL 2, réseaux : même organisation que BTS1. Pages de
  chapitre en listes par type (Cours, Fiches, Exercices, Travaux pratiques ;
  seules les listes non vides), titres préfixés « Cours — » / « TP — »,
  `order` : cours 10-19, fiches 20-29, exercices 30-39, TP 40-49.
- 2026-11-18 : BTS CIEL 1, réseaux : le cours d'un chapitre de protocole
  est un seul diaporama beamer « premier principe » (problème, exemple,
  méthode ; une illustration par diapositive ; « À vous » corrigés), en
  page + PDF dans `fichiers/`. Les anciens cours au format page sont
  supprimés, avec `aliases` vers le diaporama quand ils étaient publiés.
- 2026-11-18 : BTS CIEL 1, organisation des chapitres (demande de
  l'enseignant : les élèves distinguaient mal cours et TP). Un protocole =
  un chapitre (`04-arp`, `05-tcp-udp`, `06-dhcp`, `07-http`…). Titre des
  ressources préfixé par leur type : « Cours — … », « TP — … » ou
  « TPn — … » (numéros de TP de l'enseignant conservés). `order` : cours
  de 10 à 19, TP de 20 à 29, pour que les cours passent avant les TP dans
  la barre latérale. Page de chapitre en deux listes filtrées par `type`
  (« Cours », « Travaux pratiques »). Ressource ou chapitre déplacé :
  `aliases` vers l'ancienne adresse. De vrais sous-dossiers Cours/TP
  demanderaient de changer le schéma et `verifier_sources.py` (enseignant,
  branche `infra/`).
- 2026-11-05 : l'enseignant autorise Claude Code (seul) à passer une
  ressource en `draft: false`, une fois sa PR fusionnée, dans une branche
  et une PR `…-publier` dédiées (conditions dans `CLAUDE.md`, section
  « Publication d'une ressource »). Codex et les sous-agents ne touchent
  jamais `draft`.
- Le site vouvoie le lecteur.
- Une ressource n'a pas de bloc `format:` : elle hérite des formats du
  projet (html, vintage-pdf).
- Rôles (décision de l'enseignant, 2026-10-25) : Codex rédige les cours,
  fiches et exercices (`docs/redaction-codex.md`, méthode « premier
  principe, exemple concret, méthode » : court, mots simples, illustré,
  pour un élève fragile) ; le sous-agent `redacteur` rédige les TP ; la
  relecture est croisée (`docs/relecture.md`) : `relecteur` Claude pour
  Codex, Codex pour les TP ; le `verificateur` contrôle tout ; Claude Code
  pilote. Fiche, exercices et TP 7 NAT/PAT ont fini avec l'ancien
  protocole. Premiers travaux du nouveau : réécriture courte des cours
  subnetting et VLSM par Codex.
- Les ancres (tests, schéma, scripts de vérification, CI) ne sont jamais
  modifiées par un agent.
- Progression BTS2 réseaux, fixée par l'enseignant le 2026-12-21 (dossiers
  renommés, anciennes adresses en `aliases:`) : 01 VLAN, 02 routage statique,
  03 routage inter-VLAN, 04 subnetting et VLSM, 05 routage dynamique (OSPF
  monozone), 06 protocoles, 07 redondance, 08 ACL, 09 NAT/PAT, 10 pare-feu et
  DMZ, 11 VPN, 12 supervision, 13 IPv6. Les 13 chapitres
  sont toujours visibles dans le menu ; sans ressource en ligne, la page dit
  « À venir » (décision du 2026-12-22). Plateforme :
  Packet Tracer.
- Modèle des TP (décision de l'enseignant, 2026-12-21) : tous les TP du site
  reprennent le fond et la forme de ses TP 3 « Routage statique » et TP 4
  « Routage inter-VLAN » Lumitech (mission, 4 pages 01 à 04 en étapes A/B/C,
  modèle → bloc à trous → autonomie, tests OK/KO, échec provoqué, Q1 à Q3,
  présentation au professeur). Précisions du 2026-12-22 : les nouveaux
  TP sont des **PDF LaTeX** (TikZ en coordonnées absolues, XeLaTeX) qui
  ressemblent au TP 4, contenu et style ; ils sont **indépendants les uns des
  autres** (fichier Packet Tracer vierge, configuration de départ fournie).
  Sur le site : page courte + PDF et `.tex` dans `fichiers/`. Modèle :
  `08-acl/tp-acl-lumitech/`.
- Référentiel BTS CIEL (arrêté du 25 janvier 2023) consulté le 2026-10-24 sur
  le PDF Eduscol (referentiels-professionnels.eduscol.education.fr) : ACL et
  pare-feu en C06 (p. 38) et C09 (p. 40), niveau 3 ; NAT/PAT et VPN en C09.
- Les commandes IOS se vérifient dans la référence de Packet Tracer :
  `C:\Program Files\Cisco Packet Tracer 9.0.1\help\default\commandReference\`
  (2911 : `2900_universal_base_15.1.html`). Les sous-interfaces,
  `encapsulation dot1q <1-1005> [native]` et `passive-interface` sur une
  sous-interface sont documentés dans l'aide générale `CLI_routerIOS15.htm`.
- Les **anciens** TP BTS2 durent 4 h, suivent le réseau fil rouge du TP 4 et demandent un
  compte rendu (questions et captures) ; aucun corrigé n'est publié.
- Pare-feu des TP : ASA 5506-X dans Packet Tracer.
- Les séries d'exercices gardent un corrigé (décision de l'enseignant,
  2026-10-24) ; les TP n'en ont pas.
- `bts2/examen/` est une page de section hors schéma des ressources
  (décision de l'enseignant, 2026-10-26) : ni métadonnées obligatoires ni
  gabarit. Ses tableaux « Détail par thème » sont la source unique du
  graphique ; un thème compte pour un sujet si une question demande ce
  savoir, pas s'il est seulement cité. Les corrigés des annales ne sont pas
  lus (consigne de l'enseignant).

## Historique

## 2026-12-23 — BTS2 : fiche méthode pare-feu et DMZ (brouillon)

Demande de l'enseignant : « Oui, la fiche ». Branche
`cours/bts2-pare-feu-dmz-fiche`, créée depuis celle du cours animé (PR #190).

- `10-pare-feu-dmz/fiche-pare-feu-dmz` : choisir la zone, cinq étapes ASA,
  tableau de tests, check-list, pièges, un exercice corrigé. `draft: true`.
- Mêmes noms, adresses et commandes que le cours. Commandes non exécutées dans
  Packet Tracer. HTML et PDF (4 pages) rendus, PDF relu.

## 2026-12-23 — BTS2 : cours animé pare-feu et DMZ (brouillon)

Accord de l'enseignant : « Oui, le cours d'abord ». Branche
`cours/bts2-pare-feu-dmz-anime`. Aucune source fournie.

- `10-pare-feu-dmz/cours-pare-feu-dmz-anime` : animation de 36 écrans (moteur
  du cours NAT/PAT), page imprimable, deux schémas SVG. `draft: true`.
- Fil : un serveur web piraté dans le réseau interne, puis dans la DMZ ;
  niveaux de sécurité, pare-feu à états, publication, configuration ASA 5506-X.
- Contrôles : tous les écrans, retours, pause, aucune requête externe ; HTML et
  PDF rendus et relus. `show conn` écarté : absent de l'aide de Packet Tracer.
- `10-pare-feu-dmz/index.qmd` inchangé (« À venir ») jusqu'à la publication.

## 2026-12-23 — BTS2 : publication du TP 7 et des exercices NAT/PAT

Demande de l'enseignant : « Tout est bon, publie le TP et les exercices », après
son essai du TP dans Packet Tracer. Branche `cours/bts2-tp-nat-pat-publier`,
après fusion de la PR #188.

- `tp-nat-pat-lumitech` et `exercices-nat-pat` : `draft: false`.
- `09-nat-pat/index.qmd` : listes des exercices et des TP ajoutées.
- Essai du TP par Claude Code commencé dans Packet Tracer, puis interrompu
  avant toute configuration : la validation est celle de l'enseignant. Les
  configurations des exercices n'ont pas été essayées séparément.

## 2026-12-23 — BTS2 : publication du cours animé et de la fiche NAT/PAT

Autorisation de l'enseignant : « Oui, prépare-la », en réponse à « Je prépare
la PR qui publie le cours animé et la fiche NAT/PAT ? ». Branche
`cours/bts2-nat-pat-publier`, après fusion des PR #185, #186 et #187.

- `cours-nat-pat-anime` et `fiche-nat-pat` : `draft: false`.
- `09-nat-pat/index.qmd` : « À venir » remplacé par les listes des cours et des
  fiches, comme pour les ACL.
- TP 7 et exercices restent en brouillon : le TP n'est pas encore essayé dans
  Packet Tracer, et les exercices renvoient au TP.
- Commandes du cours et de la fiche non essayées dans Packet Tracer par Claude
  Code ; syntaxe NAT présente dans l'aide de la version 9.0.1.

## 2026-12-23 — BTS2 : fiche et exercices NAT/PAT alignés (brouillons)

Demande de l'enseignant : « Oui, continue ». Branche
`cours/bts2-nat-pat-fiche-exercices`, créée depuis
`cours/bts2-tp-nat-pat-lumitech` : fusionner dans l'ordre #185, #186, puis
celle-ci.

- `fiche-nat-pat` réécrite par Claude Code, plus courte (3 pages) : adresses,
  vocabulaire et pool de 2 adresses du cours animé, quatre étapes, passage du
  NAT dynamique au PAT, check-list dans l'ordre du cours. `order` 20 → 15,
  pour passer avant le TP. Adresse du FAI `203.0.113.254` choisie pour la
  fiche : le cours ne la donne pas.
- `exercices-nat-pat` : liens vers le cours animé, la fiche et le TP Lumitech ;
  plages spéciales données dans l'énoncé (absentes du cours animé), cas 1.1 l
  et calcul du /10 retirés ; 7.5 : l'ancienne règle est retirée d'abord.
- Contrôles : masques, plages et natures recalculés ; `verifier_sources.py`
  sans erreur sur ces ressources ; HTML et PDF (XeLaTeX en local) construits,
  PDF vus en image. Commandes non essayées dans Packet Tracer.
- Les anciens brouillons `cours-nat-pat` et `tp-nat-pat` ne sont plus cités par
  la fiche ni les exercices : leur sort reste à trancher.

## 2026-12-22 — BTS2 : TP NAT et PAT au modèle Lumitech (brouillon)

Demande de l'enseignant : « Oui, le TP ». Branche
`cours/bts2-tp-nat-pat-lumitech`, créée depuis `cours/bts2-nat-pat-anime`
(PR #185 pas encore fusionnée) : fusionner la #185 d'abord.

- `09-nat-pat/tp-nat-pat-lumitech/` (order 20, `draft: true`) : page courte,
  sujet de 4 pages en PDF et sa source `.tex`, écrits par Claude Code (le
  sous-agent `redacteur` n'existe plus), d'après le TP ACL Lumitech et la
  progression du `TP2_NAT_eleve.pdf` de l'enseignant.
- Réseau : R1 et FAI (2911), SW1, trois PC, SRV et WEB. Échec sans NAT, NAT
  statique (modèle), pool de 2 adresses pour 3 PC (à trous), PAT (autonomie).
- Contrôles : résultats attendus vérifiés par un petit modèle de routage et de
  NAT ; syntaxe NAT dans l'aide de Packet Tracer 9.0.1 ; chaque page vue en
  image ; `verifier_sources.py` sans erreur sur cette ressource ; rendu HTML.
- **Incertain** : TP non essayé dans Packet Tracer, surtout le blocage de PC3
  (page 3) et les lignes tcp de la table NAT (page 4). Durée de 2 h et numéro
  « TP 7 » à confirmer. L'ancien `tp-nat-pat` (fil rouge, 4 h) est conservé.

## 2026-12-22 — BTS2 : cours animé NAT/PAT (brouillon)

Demandes de l'enseignant : « On passe au NAT/PAT », puis « Le cours d'abord »
sur le plan proposé. Branche `cours/bts2-nat-pat-anime`.

- `09-nat-pat/cours-nat-pat-anime/` (order 11, `draft: true`) : animation et
  page écrites par Claude Code avec le skill `animation-cours` (sans Codex,
  comme les autres cours animés). Sept parties : problème, traduire,
  vocabulaire, statique, dynamique, PAT, vérifier. Adresses et deux schémas
  repris de l'ancien `cours-nat-pat`, qui n'est pas modifié.
- Contrôles : 36 écrans joués dans Chromium (pause, retour, saut d'étape,
  débordements, aucune requête externe) ; syntaxe des commandes NAT présente
  dans l'aide de Packet Tracer 9.0.1 (2911) ; `verifier_sources.py` sans
  erreur sur cette ressource ; rendu HTML local. PDF vu en local dans un
  aperçu XeLaTeX (`rsvg-convert` absent, erreur de police LuaLaTeX) : la CI
  fait foi.
- **Incertain** : commandes non essayées dans Packet Tracer ; port 1024 donné
  comme exemple ; durée d'une heure estimée.

## 2026-12-22 — BTS2 : publication du TP ACL Lumitech (draft: false)

Demande de l'enseignant : « fusionne pour moi et publie sur le site ».
Branche `cours/bts2-tp-acl-lumitech-publier`, après fusion de la PR #183.

- `08-acl/tp-acl-lumitech/` : `draft: false` ; `08-acl/index.qmd` : « À venir »
  remplacé par la liste des TP. L'ancien `tp-acl` et le cours ACL restent en
  brouillon.
- TP non essayé dans Packet Tracer par Claude Code (signalé à l'enseignant).

## 2026-12-22 — BTS2 : TP ACL au modèle Lumitech (brouillon)

Demandes de l'enseignant : « TP ACL », « les tps sont indépendants les uns des
autres », puis « Oui, ajoute-le ». Branche `cours/bts2-tp-acl-lumitech`.

- `08-acl/tp-acl-lumitech/` (order 20, `draft: true`) : page courte, sujet de
  4 pages en PDF et sa source `.tex`, écrits par Claude Code (le sous-agent
  `redacteur` n'existe plus). Trois règles : ACL standard, ACL étendue à
  trous, ACL étendue en autonomie ; refus implicite découvert par un test.
- Résultats attendus vérifiés par une simulation de la logique des ACL, pas
  dans Packet Tracer : à essayer par l'enseignant avant publication.
- **À trancher** : sort de l'ancien brouillon `tp-acl` (fil rouge, 4 h, SSH),
  conservé ; durée (2 h, estimée) ; numéro « TP 6 ». À la publication,
  remplacer « À venir » dans `08-acl/index.qmd`.

## 2026-12-22 — BTS2 réseaux : les 13 chapitres visibles

Demande de l'enseignant : le menu ne montrait que 5 chapitres (« tu n'as pas
organisé la partie réseaux de BTS ciel 2 comme je le veux »), puis accord
(« Oui, les 13 »). Branche `infra/bts2-reseaux-13-chapitres`.

- Chapitres 07 et 10 à 13 créés ; 02, 08 et 09 ne sont plus en brouillon.
  Ces huit pages disent « À venir » ; à la première ressource publiée, les
  remplacer par des listes (modèle : `04-subnetting-vlsm/index.qmd`).
- Titres de l'enseignant : « Routage dynamique (OSPF) », « Protocoles
  (TCP/UDP, DNS, HTTP) », « ACL », « NAT/PAT » ; `chapitre:` aligné dans les
  ressources. `order:` ajouté aux index : sans lui, Quarto place les
  chapitres sans ressource avant les autres. Adresses inchangées.
- Les ressources ACL et NAT/PAT restent en brouillon.
- Contrôles : rendu HTML, menu et accueil dans l'ordre, 184 liens
  « Précédent / Suivant » sans page vide ; `verifier_sources.py` sans erreur
  sur BTS2 ; PDF non construits en local, la CI fait foi.

## 2026-12-22 — Navigation : « Précédent / Suivant » sans les brouillons

Demande de l'enseignant : « Oui, corrige », après un contrôle du site en
ligne : sur 21 pages, un de ces liens (ajoutés par la PR #178) menait à un
brouillon, donc à une page blanche. Branche `infra/navigation-brouillons`.

- Quarto 1.10.19 retire les brouillons du menu, pas de ces liens, et n'a pas
  d'option pour le faire. `scripts/navigation.py` (bibliothèque standard),
  lancé par `post-render` dans `_quarto.yml`, les recalcule d'après le menu
  rendu. Rien à faire à la publication d'une ressource : elle entre dans le
  menu, donc dans les liens.
- Contrôles : rendu HTML du site entier ; 87 pages, 168 liens suivis, aucun
  vers une page vide ; 20 tests OK ; PDF non construits en local, la CI fait
  foi. Pas de test ajouté : `scripts/tests/` est réservé à l'enseignant.

## 2026-12-22 — BTS1 : publication du cours animé HTTP (draft: false)

Demande de l'enseignant : « Oui, refais-la », à propos de la PR #140
(publication demandée le 2026-12-02), en conflit avec `main`. Branche
`cours/bts1-http-anime-publier-2`, créée depuis `main` à jour.

- `bts1/reseaux/05-http/cours-http-anime` : `draft: false` ; aucune autre
  ressource modifiée. Sa PR de contenu (#139) est fusionnée.
- Contrôles : `verifier_sources.py` sans erreur sur cette ressource ; rendu
  HTML local ; PDF non construit en local (`rsvg-convert` absent), la CI
  fait foi.

## 2026-12-21 — BTS2 réseaux : chapitres réorganisés en 13

Demande de l'enseignant : ranger BTS CIEL 2 réseaux dans l'ordre 01 VLAN,
02 routage statique, 03 routage inter-VLAN, 04 subnetting et VLSM, 05 OSPF,
06 protocoles, 07 redondance, 08 ACL, 09 NAT/PAT, 10 pare-feu et DMZ,
11 VPN, 12 supervision, 13 IPv6 ; accord (« Oui, après la #178 ») sur le
plan. La PR #178 a été fusionnée par Claude Code à la demande explicite de
l'enseignant (« fusionne pour moi stp »). Branche
`infra/bts2-reseaux-reorganisation`.

- `01-vlan-inter-vlan` scindé : `01-vlan` (cours, cours animé, deux QCM,
  deux TP) et `03-routage-inter-vlan` (cours, TP, fiche commune).
- Renommés : `02-subnetting-vlsm` → `04-…`, `03-routage-dynamique` → `05-…`,
  `04-acl` → `08-acl`, `05-nat-pat` → `09-nat-pat` ; `06-protocoles` inchangé.
- `02-routage-statique` créé vide, en `draft: true` ; chapitres 07 et 10 à
  13 non créés tant qu'ils n'ont pas de ressource.
- Dans chaque ressource et index déplacé : `chapitre:` et titre mis à jour,
  ancienne adresse en `aliases:` (aucun lien élève cassé). Liens relatifs
  corrigés (VLAN ↔ inter-VLAN, TP DHCP, ACL ↔ NAT, TP OSPF) et adresse de
  l'animation VLAN dans les cours animés BTS1 et BTS2.
- Titres de ressources inchangés (« TP 2 », « TP 4 »…) : à revoir avec la
  réécriture des TP selon le modèle Lumitech.
- Contrôles : liens relatifs tous résolus ; `verifier_sources.py` sans erreur
  sur BTS2 (4 erreurs sur des dossiers BTS1 vides non suivis, présents
  seulement sur le poste) ; rendu HTML local ; PDF non construit en local
  (`rsvg-convert` absent), la CI fait foi.

## 2026-12-18 — Navigation, étape 2 : accueil en cartes, menu, Précédent / Suivant

Demande de l'enseignant : réorganiser le site pour mieux naviguer, puis
accord (« Oui, lance-la ») sur le plan en quatre points. Branche
`infra/navigation-2`, partie de `infra/navigation` (PR #177, à fusionner
d'abord).

- Chapitre VLAN de BTS2 : les deux QCM, publiés mais absents de la page du
  chapitre, sont ajoutés à la liste « VLAN ».
- Menu latéral : les chapitres sont visibles d'emblée en BTS.
- Liens « Précédent / Suivant » en bas des pages des trois formations.
- Accueil : une carte par formation et une pour les outils, avec des liens
  vers les chapitres.
- Contrôles : rendu HTML du site entier, liens de l'accueil, captures
  ordinateur et mobile ; `verifier_sources.py` : 78 ressources, 0 erreur ;
  20 tests OK.
- Restent proposés : titres harmonisés, doublons BTS1/BTS2.

## 2026-12-17 — Navigation : accueils par type, chapitres vides masqués

Demande de l'enseignant : revue de la navigation, puis accord (« ok je suis
d'accord ») sur les points A, B, C et F de la revue.

- A : pages SNT, BTS CIEL 1 et 2 et domaines Réseaux en tableaux par type,
  triés par chapitre (BTS2 : `domaine desc`, pour mettre les réseaux avant
  la programmation). Les QCM apparaissent dans « Exercices et QCM ».
- B : `draft: true` sur les index de chapitre sans ressource publiée :
  BTS1 `08-dns`, BTS2 `04-acl`, `05-nat-pat`, programmation `01` et `03`.
- C : `order` sur les index de domaine, `snt/evaluation` et `bts2/examen`.
- F : accueil du site avec Outils, Évaluation (SNT) et Examen (BTS2).
- Contrôles : rendu HTML des pages modifiées, barre latérale et tableaux
  relus dans `_site/` ; `verifier_sources.py` : 78 ressources, 0 erreur.
- Restent proposés : titres harmonisés (E), bloc « Cette semaine » (D),
  doublons BTS1/BTS2 (G).

## 2026-12-17 — Publication du laboratoire de cybersécurité (draft: false)

Demande de l'enseignant : « oui prépare la PR de publication du laboratoire »,
puis fusion de la PR #175.

- `draft: false` pour `outils/labo-cyber/index.qmd`. Rien d'autre ne change.
- Rendu de la page sans erreur ; les quatre missions retestées sur ce rendu
  dans Chromium et Firefox. `verifier_site.py` ne concerne pas `outils/`
  (pages web sans PDF).

## 2026-12-17 — Outils : laboratoire de cybersécurité

Demande de l'enseignant : « commence le laboratoire de cybersécurité », après
la proposition de quatre missions fictives.

- `outils/labo-cyber/` : (1) mots de passe (force brute, dictionnaire, sel),
  (2) hameçonnage (six messages à trier, indices à signaler), (3) injection SQL
  (faille, puis requête paramétrée), (4) enquête dans un `auth.log`. 27 étapes,
  adresses directes `#mission-1` à `#mission-4`, rappel de l'article 323-1.
- Tout est simulé dans la page : domaines en `.example`, adresses IP de
  documentation, aucun serveur contacté, aucun vrai mot de passe demandé.
- `moteurs.js` (calculs, base SQL simulée, journal), `missions.js` (textes,
  questions et réponses), `labo.js` et `labo.css` (interface).
- Tests (`.review/jeu/`, hors dépôt) : 300 requêtes comparées à SQLite, filtres
  du journal comparés à `grep`, parcours complet des quatre missions dans
  Chromium et Firefox, bonnes et mauvaises réponses, 375 px.
- `verifier_site.py` ne concerne pas `outils/`. Page créée en `draft: true`.

## 2026-12-17 — Publication de la rubrique « Outils » (draft: false)

Demande de l'enseignant : « prépare la PR de publication du jeu et de
l'éditeur », après la fusion de la PR #173.

- `draft: false` pour `outils/index.qmd`, `outils/jeu-robot/index.qmd` et
  `outils/editeur-python/index.qmd`. Rien d'autre ne change.
- Le lien « Outils » apparaît dans le menu de toutes les pages.
- Rendu des trois pages sans erreur ; jeu et éditeur retestés sur ce rendu.
  `verifier_site.py` ne concerne pas `outils/` (pages web sans PDF).

## 2026-12-17 — BTS1 : TP « Analyse de trames », nouveau lien HTTP

Demande de l'enseignant : même changement que dans le TP de BTS2 (PR #170),
dans `bts1/reseaux/09-wireshark/tp-analyse-de-trames/`.

- Lien de la partie « Observer une page web » et adresse de la question 12
  remplacés par `http://testasp.vulnweb.com/Login.asp`. Rien d'autre.
- `verifier_sources.py` OK ; rendu HTML et PDF OK, le nouveau lien figure
  dans les deux. `verifier_site.py` non lancé (`pypdf` absent en local).
- L'enseignant a demandé de fusionner sans lui demander son avis : refusé,
  `CLAUDE.md` et les réglages interdisent à Claude Code de fusionner.
- Les captures HTTP (`filtre-http.png`, `reponse-ok.png`,
  `detail-reponse.png`) montrent toujours l'ancien serveur 132.213.9.106.

## 2026-12-17 — BTS2 : TP « Analyse de trames », nouveau lien HTTP

Demande de l'enseignant : remplacer le lien
`http://w3.uqo.ca/iglewski/ens/inf1493/src/html2/html2_http.php` par
`http://testasp.vulnweb.com/Login.asp` dans
`bts2/reseaux/06-protocoles/tp-analyse-de-trames/`.

- Deux occurrences remplacées : le lien de la partie « Observer une page web »
  et l'adresse citée dans la question 12. Rien d'autre n'a changé.
- `verifier_sources.py` OK ; rendu HTML et PDF OK, le nouveau lien figure
  dans les deux. `verifier_site.py` non lancé (`pypdf` absent en local).
- À voir : les captures `filtre-http.png`, `reponse-ok.png` et
  `detail-reponse.png` (et leur `fig-alt`, serveur 132.213.9.106) montrent
  encore l'ancien serveur. Le TP de BTS1 (`bts1/reseaux/09-wireshark/`) a
  toujours l'ancien lien.

## 2026-12-17 — Outils : éditeur Python

Demande de l'enseignant : « commence l'éditeur Python », avec Pyodide hébergé
sur le site malgré la limite de 5 Mo.

- `outils/editeur-python/` : feuille libre, 16 exercices des TP « Bases de
  Python » et « Conditions et boucles » (`#tp1-ex3`), console, erreurs
  expliquées en français sous le message de Python, fichiers `.py`, lien qui
  contient le programme (`#code=…`, jamais lancé tout seul).
- Pyodide 314.0.8 (MPL 2.0), copié sans modification depuis npm, empreinte
  vérifiée : 13,5 Mo, dont un fichier de 9,6 Mo.
- `input()` : GitHub Pages ne permet pas de mettre Python en pause ; le
  programme est rejoué en silence après chaque réponse (`execution.py`). Le
  hasard est le même d'un passage à l'autre. Une boucle sans fin s'arrête en
  supprimant le processus.
- `outils/commun/` : zone de saisie extraite du jeu, partagée par les deux
  outils ; jeu retesté en entier.
- Tests (`.review/jeu/`, hors dépôt, ils contiennent les solutions) : exécuteur,
  exercices (solution acceptée, programme faux refusé), parcours complet dans
  Chromium et Firefox. `verifier_site.py` laissé à la CI (`pypdf` absent).

## 2026-12-17 — Rubrique « Outils » et jeu de programmation

Demande de l'enseignant : développer quatre projets web (mini Packet Tracer,
jeux de programmation, laboratoire de cybersécurité simulé, éditeur Python), en
commençant par le jeu.

- `outils/jeu-robot/` : conduire un robot en Python sur une carte, 10 niveaux
  calés sur les TP « Bases de Python » et « Conditions et boucles » (séquence,
  `for`, `if`, `while`, compteur, `elif`). À partir du niveau 6, le même
  programme doit réussir sur plusieurs cartes. Lecture pas à pas, variables
  affichées, messages d'erreur en français. Adresse directe : `#niveau-4`.
- `mini-python.js` : interpréteur limité aux notions des TP ; `moteur.js` :
  niveaux et simulation ; `jeu.js` et `jeu.css` : interface. Aucune dépendance.
- `_quarto.yml` : entrée « Outils » du menu, masquée tant que la page est en
  brouillon. `AGENTS.md` : exception à la règle HTML/PDF pour `outils/`.
- Tests (dans `.review/jeu/`, hors dépôt car ils contiennent les solutions) :
  une solution par niveau, 161 programmes comparés à Python 3, parcours complet
  dans Chromium. `verifier_site.py` non lancé (`pypdf` absent en local).

## 2026-12-15 — Publication des quatre pages QCM VLAN (draft: false)

Demande de l'enseignant : publier les QCM, qu'il ne voyait pas sur le site.

- Passés à `draft: false`, sans autre modification : `exercices-qcm-vlan` et
  `exercices-qcm-trunk` dans `bts2/reseaux/01-vlan-inter-vlan/` et dans
  `bts1/reseaux/10-vlan/`. Leur PR (#168) est fusionnée.
- Rendu HTML des quatre pages OK ; PDF du site non construit en local
  (`rsvg-convert` absent), la CI fait foi.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — QCM VLAN : une page par QCM dans le chapitre (BTS1 et BTS2)

Demande de l'enseignant : les QCM sont intégrés au chapitre VLAN comme le TP.

- Quatre pages `exercices` créées avec `scripts/nouveau.py` : `exercices-qcm-vlan`
  et `exercices-qcm-trunk` dans `bts2/reseaux/01-vlan-inter-vlan/` (`order` 30
  et 31) et dans `bts1/reseaux/10-vlan/` (`order` 15 et 16).
- Chaque page contient les métadonnées, le PDF de l'enseignant affiché dans la
  page (iframe, HTML) et son lien de téléchargement ; aucun autre texte. Les
  PDF sont identiques aux originaux (hash vérifié).
- `draft: true` (ressources nouvelles) : passage à `false` dans une branche
  dédiée après fusion de cette PR.
- Les liens vers les QCM dans la section « QCM » des cours animés sont
  conservés.
- **Incertain** : métadonnées (titre, description, objectif, `duree` de 15 min)
  écrites par moi d'après les intitulés des PDF ; à relire. Affichage du PDF
  non vérifié dans un navigateur ; pas de corrigé.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — BTS2 : publication des cinq pages VLAN restantes (draft: false)

Demande de l'enseignant : « publie tout tel quel », sans rien réécrire.

- Passés à `draft: false`, sans autre modification : `cours-vlan`, `tp-vlan`,
  `fiche-vlan-inter-vlan`, `cours-routage-inter-vlan`, `tp-routage-inter-vlan`
  (chapitre 01 — VLAN et routage inter-VLAN). Leurs PR sont fusionnées.
- Rendu HTML des cinq pages OK ; PDF non construit en local (`rsvg-convert`
  absent), la CI fait foi.
- **Incertain** : ces cinq pages datent de premiers jets relus par
  l'enseignant ? non confirmé ; je les publie à sa demande, contenu inchangé.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — TP « VLAN et trunk » : sujet de l'enseignant seul

Demande de l'enseignant : garder les TP tels qu'il les a donnés ; le texte
réécrit (rédacteur, puis publié) ne correspondait pas à son PDF.

- Les deux copies (`bts2/reseaux/01-vlan-inter-vlan/tp-vlan-trunk` et
  `bts1/reseaux/10-vlan/tp-vlan-trunk`) ne contiennent plus que les
  métadonnées, le PDF affiché dans la page (iframe, HTML) et son lien de
  téléchargement ; tout le texte rédigé est retiré. Équivalent PDF : phrase
  renvoyant au fichier.
- Le PDF `fichiers/tp-vlan-trunk-eleve.pdf` n'est pas modifié (identique à
  celui de l'enseignant).
- Les pages restent en `draft: false`.
- **Incertain** : les métadonnées (objectifs, prérequis, description) restent
  celles écrites par le rédacteur ; à relire. Affichage du PDF dans la page
  non vérifié dans un navigateur. Leçon : une réécriture d'un document de
  l'enseignant ne se publie pas sans sa relecture.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — Suppression du sous-agent `redacteur`

Demande de l'enseignant : supprimer le rédacteur du projet.

- `.claude/agents/redacteur.md` supprimé.
- **À décider** : `CLAUDE.md` cite encore ce sous-agent (tableau d'orchestration
  et étape 2 « Rédaction ») pour les TP, fiches et exercices ; non modifié,
  l'enseignant doit dire qui les rédige désormais.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — BTS1 et BTS2 : publication des pages VLAN (draft: false)

Demande de l'enseignant : « que tout s'affiche sur le site » ; les pages
étaient en brouillon.

- Passés à `draft: false` : `bts1/reseaux/10-vlan/cours-vlan-anime`,
  `bts1/reseaux/10-vlan/tp-vlan-trunk`,
  `bts2/reseaux/01-vlan-inter-vlan/tp-vlan-trunk`. Leurs PR (#157, #158, #159
  à #163) sont fusionnées. Aucune autre ligne changée.
- Rendu HTML des trois pages OK, `verifier_site.py` OK pour le HTML ; PDF non
  construit en local (`rsvg-convert` absent), la CI le construit et fait foi.
- Pages BTS2 restant en brouillon : `cours-vlan`, `tp-vlan`, `fiche-vlan-inter-vlan`,
  `cours-routage-inter-vlan`, `tp-routage-inter-vlan`.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — BTS1 : chapitre « 10 — VLAN » (cours animé, QCM, TP)

Demande de l'enseignant : ajouter une partie 10-vlan en BTS CIEL 1 avec le
même cours, les mêmes QCM et le même TP que le VLAN de BTS CIEL 2 (plan
validé avant la copie).

- Nouveau chapitre `bts1/reseaux/10-vlan/` (index créé par
  `scripts/nouveau.py`, titre « 10 — VLAN » relu) :
  - `cours-vlan-anime` : copie du cours animé BTS2 (animation, QCM 01 et 02,
    schéma) ; polices inutilisées non copiées ;
  - `tp-vlan-trunk` : copie du TP « VLAN et trunk (Lumitech) » et de son PDF.
- Métadonnées adaptées : chapitre « 10 — VLAN », `order` 10 et 20, liens vers
  les pages BTS2 retirés ; les deux pages en `draft: true` (règle des
  ressources nouvelles, même si le cours BTS2 est publié).
- `resources: - fichiers/` ajouté au TP : sans cela le PDF joint n'était pas
  copié dans `_site`.
- **À savoir** : le TP BTS2 (`tp-vlan-trunk`, déjà dans `main`) n'a pas cette
  ligne : son lien vers le PDF est sans doute mort en ligne. Correction à faire
  dans une autre branche (corrigé ensuite par la PR #163).
- Contenu dupliqué : toute modification future est à reporter dans les deux
  formations.
- Rendu HTML des deux pages OK ; PDF du site non construit en local, la CI
  fait foi. Vérificateur, Codex : sans objet (copie).

## 2026-12-15 — BTS2 : TP « VLAN et trunk », PDF élève copié dans le site

- Cause : `tp-vlan-trunk` ne déclarait pas `resources: - fichiers/` ; le PDF
  joint (`fichiers/tp-vlan-trunk-eleve.pdf`) n'était pas copié dans `_site`,
  donc le lien de la page était mort en ligne.
- Correctif : ajout de ces deux lignes dans les métadonnées ; rendu HTML
  vérifié, le PDF est présent dans `_site`. Aucun autre changement.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — BTS2 : TP « VLAN et trunk » (Lumitech)

Demande de l'enseignant : intégrer son TP Packet Tracer de 4 pages
(`TP2-Packet-Tracer-4p`) comme page du chapitre 01.

- Ressource : bts2/reseaux/01-vlan-inter-vlan/tp-vlan-trunk/index.qmd
  (`draft: true`, `order: 42`), rédigée par le sous-agent `redacteur` d'après
  le PDF, joint tel quel dans `fichiers/tp-vlan-trunk-eleve.pdf`.
- Titre sans « TP 2 » : le TP du routage inter-VLAN porte déjà ce numéro.
- Contrôle par Claude Code (plus de sous-agent vérificateur) : adresses,
  ports, commandes et questions relus contre le PDF ; rendu HTML OK ; PDF du
  site non construit en local (`rsvg-convert` absent), la CI fait foi.
- **Incertain** : port Fa0/11 des PC du VLAN 30 et position des switchs (SW-
  ETAGE en haut) lus sur les schémas du PDF ; pas de corrigé (non fourni) ;
  les trous des commandes VLAN 20 et 30 donnent le nom et la plage en en-tête.
- Codex : sans objet (TP).

## 2026-12-15 — BTS2 : animation VLAN avec console CLI simulée

Demande de l'enseignant : mettre à jour l'animation du cours VLAN avec
`VLAN-CLI-075.html`.

- `fichiers/animation-vlan.html` remplacé : nouveau chapitre « La console du
  switch » (CLI simulée, démonstration puis pratique, 9 chapitres). Fichier
  autonome, aucune requête externe.
- `index.qmd` : touches (`1` à `9` et `0`) et un paragraphe sur la console.
- Branche empilée sur `cours/bts2-vlan-anime-texte` (PR #158 pas encore
  fusionnée) ; PR vers cette branche.
- **Incertain** : animation non ouverte dans un navigateur ; la CLI simulée
  ne couvre que les commandes de la leçon.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — BTS2 : texte de cours-vlan-anime adapté au scénario « entreprise »

Demande de l'enseignant : adapter le texte de la page au scénario de la
nouvelle animation (plan validé avant rédaction).

- `index.qmd` réécrit par Claude Code (sans Codex, comme pour les animations) :
  entreprise à 3 services, VLAN 10 / 20 / 30, un switch par service, VLAN,
  trunk 802.1Q, routeur à sous-interfaces, deux étages. Commandes IOS 2960
  (Packet Tracer) adaptées, exercice sur le trajet I1 → C1, corrigé.
- `img/vlan-lycee.svg` supprimé, remplacé par `img/vlan-entreprise.svg`
  (noir et blanc, `fig-alt`).
- **Incertain** : noms de switches (SW-E1, SW-E2), ports (Fa0/1 à Fa0/3, Gi0/1,
  Gi0/2), adresse de C2 (192.168.10.12) et position du routeur (étage 1)
  déduits de l'animation, qui ne les impose pas ; les QCM n'ont toujours pas
  de corrigé ; polices du dossier inutilisées. Rendu HTML vérifié ; PDF non
  construit en local (`rsvg-convert` absent), la CI fait foi ; animation non
  rouverte dans un navigateur.
- Vérificateur, Codex : sans objet.

## 2026-12-15 — BTS2 : animation « VLAN vivant » et deux QCM dans cours-vlan-anime

Demande de l'enseignant : mettre à jour la page du cours animé VLAN avec
`VLAN-Vivant.html`, `QCM-01-VLAN.pdf` et `QCM-02-Trunk.pdf`.

- `fichiers/animation-vlan.html` remplacé (fichier autonome, aucune requête
  externe). Touches du clavier mises à jour dans `index.qmd`.
- Nouvelle section « QCM » avec deux liens vers `fichiers/qcm-01-vlan.pdf` et
  `fichiers/qcm-02-trunk.pdf` (PDF fournis, non modifiés).
- **Incertain** : les QCM n'ont pas de corrigé ; le texte de la page, la figure
  et l'exercice décrivent encore le scénario du lycée. Les polices du dossier
  ne servent plus.
- Vérificateur, Codex : sans objet (fichiers fournis par l'enseignant).

## 2026-12-15 — BTS2 : animation « Réinventer les VLAN » dans cours-vlan-anime

Demande de l'enseignant : remplacer l'animation du cours animé VLAN par son
fichier « VLAN premiers principes ».

- `fichiers/animation-vlan.html` remplacé (fichier autonome : police
  embarquée, aucune requête externe). 8 chapitres, notes enseignant (`N`).
- `index.qmd` : seule la ligne des touches du clavier et `date-modified`
  changent.
- **Incertain** : le texte de la page, la figure `img/vlan-lycee.svg` et
  l'exercice décrivent encore l'ancien scénario (lycée, 2 commutateurs,
  « sans routeur »), alors que la nouvelle animation traite d'une entreprise
  à 3 VLAN avec routeur. Les polices `Nunito-VF.ttf` et `OFL-Nunito.txt` du
  dossier ne servent plus. Rendu HTML vérifié ; animation non ouverte dans un
  navigateur.
- Vérificateur, Codex : sans objet (ressource fournie par l'enseignant).

## 2026-12-09 — SNT Internet livret 1 : schéma du DNS (document 3)

Demande de l'enseignant : utiliser le vide en bas de la page 3 du livret PDF
(après l'introduction de la section 4) pour illustrer le DNS.

- Nouveau « Document 3 — Comment un ordinateur trouve l'adresse d'un site » :
  schéma TikZ à trois acteurs (serveur DNS, ordinateur client, serveur web),
  trois messages numérotés (question au DNS, réponse, paquets vers le site ;
  le dernier en pointillés). Lisible en noir et blanc. Les relevés DNS
  deviennent le « Document 4 ».
- Une phrase d'introduction renvoie au document 3. Le livret reste à
  **4 pages**.
- Modifiés : `fichiers/livret-1-paquets-adresses.tex` et son PDF élève
  (XeLaTeX, deux passes, compilé hors du dépôt). `verifier_sources.py` : 0
  erreur ; `quarto render` de la page : OK.
- Pas de passage par Codex ni de constats : retouche d'un seul schéma.
  Le corrigé professeur n'a pas été recompilé (le schéma n'a pas de réponse).

## 2026-12-09 — BTS1 et BTS2 : animation TCP/UDP et QCM dans les cours

- Demande de l'enseignant : mettre `TCP et UDP animés.html` et
  `QCM-TCP-UDP.pdf` (Téléchargements) dans les cours de BTS1 et BTS2 ;
  plan approuvé (« oui »).
- L'animation fournie ne diffère de `bts2/…/cours-tcp-udp/fichiers/tcp-udp.html`
  que par la police, chargée depuis Google Fonts (requête vers un tiers,
  interdite) : la version du dépôt, police intégrée, est copiée dans
  `bts1/reseaux/06-tcp-udp/cours-tcp-udp/fichiers/`, avec le bloc
  iframe / « Ouvrir en grand » / équivalent PDF du cours BTS2, en tête de
  « Comprendre le mécanisme ».
- QCM copié en `fichiers/qcm-tcp-udp.pdf` dans les deux cours, lien en tête
  de « Exercices de vérification ». Ses 10 réponses sont justes ; il porte
  « BTS CIEL 1 » et tutoie (pas de source pour le corriger) : signalé.
- Bloc et lien insérés par Claude Code (copie d'un bloc existant, aucune
  rédaction), avec l'accord de l'enseignant.
- Wireshark : PR #152 et #153 fusionnées, publication réussie, TP en ligne.
- Contrôles : `verifier_sources.py` 71 ressources, 0 erreur ; rendu des deux
  cours sans erreur ; `verifier_site.py` OK (BTS1 : PDF 11 pages ; BTS2 :
  PDF 2 pages) ; animation et QCM présents dans `_site/`, aucune requête
  vers Google Fonts.

## 2026-12-09 — BTS1 et BTS2 : TP Wireshark, Q7 (filtres) simplifiée

- Demande de l'enseignant : « ne supprime rien ; simplifie au maximum la
  Q7 », puis « Change aussi BTS2 ».
- Q7 rédigée par le sous-agent `redacteur` (commit 54acea4, poussé après
  la fusion de la PR #151) : un seul tableau de 9 lignes sur 2 colonnes
  (« Pour afficher… », « Filtre à taper »), placé avant la question, sans
  doublon ni colonne vide ; les 4 filtres a) à d) gardés, l'étudiant note
  le filtre tapé ; pas de `!=`. Relue par Claude Code, validée par
  l'enseignant.
- Reportée à l'identique dans `bts2/reseaux/06-protocoles/tp-analyse-de-trames/`
  (`date-modified` mis à jour) : le corps des deux TP est identique.
- Branche `cours/bts-wireshark-filtres`, partie de
  `cours/bts1-wireshark-publier` pour éviter un conflit dans ce journal :
  à fusionner après la PR #152.
- Non traités, signalés : l'exemple `tcp.dstport == 22` est un indice fort
  pour a) ; dans le PDF, la figure « hexadécimal et ASCII » flotte entre le
  tableau et la Q7.
- Contrôles : `verifier_sources.py` 71 ressources, 0 erreur ; rendu des deux
  TP sans erreur ; `verifier_site.py` OK (HTML, PDF 5 pages chacun).

## 2026-12-09 — BTS1 : mise en ligne du TP Wireshark « analyse de trames »

- Demande de l'enseignant : « Change aussi BTS2 mets-le en ligne », après
  la fusion de la PR #151 (2026-12-09, 07 h 36 UTC).
- Branche `cours/bts1-wireshark-publier`, depuis `origin/main` : seule la
  ligne `draft` de `bts1/reseaux/09-wireshark/tp-analyse-de-trames/` passe
  à `false`.
- La Q7 simplifiée (commit 54acea4) a été poussée après la fusion : elle
  n'est pas dans `main` et suit dans une PR à part (BTS1 et BTS2).
- Contrôles : `quarto render` du TP et de l'index du chapitre 09 sans
  erreur ; `verifier_site.py` OK (HTML, PDF 6 pages) ; l'ancienne adresse
  du TP3 redirige vers ce TP.

## 2026-12-09 — BTS1 : TP Wireshark dans un chapitre « 09 — Wireshark »

- Demande de l'enseignant : mettre le TP Wireshark de BTS2 dans la partie
  réseaux de BTS1, « dans un chapitre Wireshark ».
- `scripts/nouveau.py` a créé le chapitre `bts1/reseaux/09-wireshark/`
  (titre « 09 — Wireshark » relu, description précisée) ; texte et
  9 images copiés de `bts2/reseaux/06-protocoles/tp-analyse-de-trames/`
  sans changement, sauf `chapitre`, `date-modified` et `draft: true`.
- Signalé : BTS1 avait déjà « TP3 — Découvrir Wireshark »
  (`01-introduction`) au contenu proche. Demande de l'enseignant :
  « déplace aussi le TP3 dans le chapitre Wireshark ». Déplacé par
  `git mv` dans `09-wireshark/tp-wireshark/` (`chapitre`, `order: 10`,
  `date-modified` ; `draft: false` inchangé), avec un alias vers l'ancienne
  adresse (comme pour le TP DHCP) ; la copie BTS2 passe en `order: 20` ;
  « Wireshark » retiré de la description du chapitre 01.
- Deux TP presque identiques dans le chapitre ; demande de l'enseignant :
  « oui, supprime le TP3 et garde celui de BTS2 ». TP3 supprimé
  (`git rm`) ; la copie reprend `order: 10` et un alias vers
  `/bts1/reseaux/01-introduction/tp-wireshark/index.html`.
- Contrôles : `verifier_sources.py` 71 ressources, 0 erreur ; rendu de la
  copie (`-M draft:false`) et des index des chapitres 01 et 09 sans erreur,
  HTML et PDF présents ; l'ancienne adresse du TP3 redirige vers la copie.

## 2026-12-04 — SNT Internet livret 1 : 4 pages, adresse IP avant les paquets

- Demande de l'enseignant : tout sur 4 pages, vérifier si le masque de
  sous-réseau est au programme, placer les paquets après les adresses IP ;
  plan et retrait du masque approuvés (« oui »).
- Programme (annexe de seconde, copie hébergée par le SNES) : ni « masque »,
  ni « sous-réseau », ni « IPv4 » ; « adresses numériques et hiérarchiques ».
- Branche `cours/snt-internet-livret1-4pages` : livret et page (Codex),
  animation (Claude Code), renvoi « activité 1.2 » et prérequis du livret 2.
- Le champ masque du simulateur vaut `255.255.255.0` par défaut (lu dans
  son script `reseaux.js`).
- Signalement unique (4 constats : « paquet » avant sa définition, source,
  destination et ICMP non expliqués, lignes de réponse trop courtes, adresses
  du paquet) : tous traités. PDF élève recompilé par Claude Code (Codex ne
  l'avait pas remplacé).
- Contrôles : `verifier_sources.py` 0 erreur ; rendu des deux ressources
  sans erreur ; PDF élève 4 pages ; animation testée (23 étapes, pause,
  retour) sans erreur.

## 2026-12-04 — SNT Internet livret 1 : « À retenir » rattaché à l'activité 1.3

Demande de l'enseignant : « oui, rattache le « À retenir » à l'activité
1.3 ». Codex a réduit la hauteur du dessin Alice/Bilal : le « À retenir »
tient en bas de la page 3. Texte, police et lignes de réponse inchangés ;
5 pages. `verifier_sources.py` : 0 erreur ; HTML et PDF présents.

## 2026-12-04 — SNT Internet livret 1 : mise en page et adresse IP

Demande de l'enseignant (plan validé, « oui, lance ») : réduire les marges
pour éviter les blocs coupés, placer l'activité 1.2 après l'adresse IP avec
un scénario à paquets à compléter, rendre l'explication de l'IP plus
visuelle. Codex a modifié le livret (premier jet puis un tour de constats) ;
Claude Code a mis l'animation en accord (23 écrans, test Playwright sans
erreur, pause et retour). `verifier_sources.py` : 0 erreur ; rendu HTML et
PDF présents. Reste visible : 5 pages avec du blanc en bas des pages 2, 4
et 5 ; le « À retenir » de la section 3 tombe en haut de la page 4. Le
premier lancement de Codex est resté bloqué sur l'entrée standard :
ajouter `< /dev/null` à la commande.

### 2026-12-02 — infra/journal-redaction-livrets

- Demande de l'enseignant : « mets la rédaction du livret dans le journal ».
- « Décisions durables » : méthode de rédaction d'un livret SNT (livrable,
  modèle, format imposé, mise en page, déroulé, branches), tirée du thème
  Internet. « En cours » : mise en ligne des livrets (PR #144) fusionnée.
- Aucune ressource modifiée.

### 2026-12-02 — cours/snt-internet-publier

- Demande de l'enseignant : « mets en ligne », après la fusion des PR #141,
  #142 et #143 (relues par l'enseignant).
- `draft: true` → `false` pour les trois livrets du thème Internet
  (`cours-livret-1-paquets-adresses`, `cours-livret-2-routage-tcp`,
  `cours-livret-3-supports-enjeux`). Aucune autre ligne modifiée.
- Vérification : `quarto render` de chaque livret sans erreur ;
  `verifier_site.py` OK pour les trois pages HTML et leurs PDF (les erreurs
  listées concernent d'autres ressources, non rendues localement) ; livret
  PDF et animation présents dans `fichiers/` pour chacun.
- Le livret 3 est mis en ligne avec sa mise en page de 4 pages telle quelle
  (défauts signalés dans la PR #143).

### 2026-12-02 — cours/snt-internet-livret-3

- Demande de l'enseignant : « Oui lance le livret 3 ».
- `snt/03-internet/cours-livret-3-supports-enjeux` (brouillon, order 35) :
  livret élève de 4 pages écrit par Codex (sections 9 à 12, documents 7 à 9,
  activités 3.1 à 3.4), en classe, sans ordinateur : supports et débits
  (ordres de grandeur ; film de 1 Go : 40 h, 13 min, 8 s), trafic mondial
  (Cisco, *The Zettabyte Era*, 2015, et prévision 2021 du programme),
  pair-à-pair (licite / illicite, Arcom), enjeux (moyens remplacés, déni de
  service, neutralité du Net). 7 constats signalés une fois, tous traités ;
  deux défauts apparus à la correction (lignes de réponse de 4,5 mm en 3.1,
  titre 12 seul en bas de page 3) laissés à l'arbitrage de l'enseignant.
- Animation `animation-supports-enjeux.html` (22 étapes) jouée dans Chromium
  sans écran : aucune erreur, pause et retour OK.
- « État actuel » : doublon du paragraphe Internet (reste du conflit de la
  PR #142) supprimé.
- Vérification : `verifier_sources.py` 0 erreur ; rendu Quarto avec
  `-M draft:false` : page, PDF, livret et animation présents dans `_site`.

### 2026-12-02 — cours/snt-internet-livret-2

- Demande de l'enseignant : « va y » (suite du plan Internet validé).
- `snt/03-internet/cours-livret-2-routage-tcp` (brouillon, order 25) : livret
  élève de 4 pages écrit par Codex (sections 5 à 8, documents 4 à 6,
  activités 2.1 à 2.4) : routeur et passerelle dans le simulateur (TTL 128
  puis 127), routage de proche en proche sur papier (R1 à R6, TTL 64 → 60,
  panne R2–R4, boucle R3–R4 : paquet détruit par R4), TCP (« LE CONTRÔLE EST
  DÉCALÉ À JEUDI », paquet 4 perdu), fiabilité sans garantie de délai.
  9 constats signalés une fois, tous traités.
- Animation `animation-routage-tcp.html` (20 étapes) jouée dans Chromium sans
  écran : aucune erreur, pause et retour OK.
- Pas de `traceroute` réel : bloqué depuis le poste de travail, et un relevé
  personnel exposerait l'adresse de la box de l'enseignant.
- Vérification : `verifier_sources.py` 0 erreur ; rendu Quarto avec
  `-M draft:false` : page, PDF, livret et animation présents dans `_site`.

### 2026-12-02 — cours/snt-internet-livret-1

- Demande de l'enseignant : préparer le cours Internet de SNT « sur le même
  modèle que le cours sur le Web », après lecture du programme officiel
  (BO spécial n° 1 du 22 janvier 2019) et validation du plan.
- `snt/03-internet/cours-livret-1-paquets-adresses` (brouillon, order 15) :
  livret élève LaTeX de 4 pages écrit par Codex (style du livret 3 du Web),
  13 constats signalés une fois, tous traités ; corrigé professeur compilé
  dans `.review/snt-internet-1/` (non versionné). Document 3 : relevés DNS
  réels faits le 2026-12-02 (`nslookup`).
- Animation `animation-paquets-adresses.html` (20 étapes, Nunito locale) :
  réseau de réseaux, paquets (3 Mo → 2 000 paquets), adresse IPv4 et masque,
  DNS local puis exemples réels. Jouée dans Chromium sans écran : aucune
  erreur, pause et retour OK.
- Vérification : `verifier_sources.py` 0 erreur ; rendu Quarto avec
  `-M draft:false` : page HTML, PDF de la page, livret et animation présents
  dans `_site`.
- Signalé : la page du simulateur charge Vercel Insights (mesure d'audience) ;
  le site ne fait que la lier.

### 2026-12-01 — cours/snt-web-revision-publier

- Demande de l'enseignant : « mets en ligne ce document » (fiche de révision),
  puis « PR validé » après la fusion de la PR #136.
- `snt/04-revision/fiche-revision-livrets-2-3` passé en `draft: false`.
- Vérification : `verifier_sources.py` 0 erreur ; `verifier_site.py` OK sur la
  page HTML rendue en local et le PDF (2 pages) de la CI de la PR #136.
  Signalé : l'URL d'exemple du GET dépasse un peu la marge dans le PDF.

### 2026-12-01 — cours/snt-web-revision

- Demande de l'enseignant : « Crée une section révision où tu mets en ligne ce
  document sous forme HTML avec son titre » (`SNT_Web_Revision_Livrets2-3.pdf`).
- Section `snt/04-revision` (index à relire) et fiche `fiche-revision-livrets-2-3`
  (brouillon, order 10) : texte du PDF repris sans réécriture (tutoiement
  conservé), schéma client / serveur redessiné en SVG, balises HTML en bloc
  `text` (le contrôle des sources prend `<img src="…">` en tableau pour une image).
- Vérification : `verifier_sources.py` 0 erreur ; rendu HTML contrôlé (avec
  `draft: false` le temps du rendu) ; PDF non rendu en local, la CI fait foi.

### 2026-12-01 — cours/snt-web-animations-publier

- L'enseignant signale la fusion (« PR fusionné ») de la PR #134 ; publication
  préparée comme annoncé après fusion, à valider en fusionnant cette PR.
- Les quatre `snt/02-web/cours-anime-*` passés en `draft: false`.
- Vérification : rendu HTML local sans erreur ; contrôles de `verifier_site.py`
  OK sur ces pages HTML et sur les PDF produits par la CI de la PR #134 (PDF
  impossible à rendre en local). Corrigés des exercices visibles dans les PDF.

### 2026-12-01 — cours/snt-web-animations

- Demande de l'enseignant : une page animée (`/animation-cours`) par besoin des
  livrets 2 et 3 : affichage d'une page, client / serveur, HTTP (GET et POST),
  JavaScript et PHP sans code. Plan validé (« Oui ça me convient ») : Claude
  Code écrit les animations et les pages, sans Codex.
- Quatre ressources en `draft: true`. L'animation HTTP reprend celle du BTS CIEL 2
  (sur-titre et titre changés). Les trois autres réutilisent son moteur.
- Vérification : `verifier_sources.py` 0 erreur ; HTML rendu en local ; toutes
  les étapes jouées dans Chromium sans écran, aucune erreur console, pause testée.
  PDF impossible à rendre en local : la CI fait foi.

### 2026-11-29 — cours/bts2-protocoles-lot-publier

- Demande de l'enseignant : « Publie tout » (PR #127, #128 et #129
  fusionnées).
- `06-protocoles/cours-dns`, `cours-tcp-udp` et `tp-analyse-de-trames`
  passés en `draft: false`.
- Vérification : `verifier_site.py` OK sur les pages HTML rendues en local
  et les PDF de la CI de la #129.
- Reste signalé, publié tel quel : « Le réseau IP découpe en paquets » (TCP
  et UDP) ; adresses MAC et IPv6 visibles sur les captures du TP.

### 2026-11-29 — cours/bts2-tp-analyse-de-trames

- Demande de l'enseignant : sous-rubrique « 05 — Analyse de trame » dans
  `06-protocoles`, avec le TP Wireshark (PDF).
- `06-protocoles/tp-analyse-de-trames` (brouillon) : texte repris sans
  correction par Claude Code, 9 captures de l'enseignant ; titre
  « wirekshark » corrigé en « Wireshark ».
- Signalé dans la PR, non corrigé : connexion d'essai sur un site tiers réel
  (nsirennes.fr), zone 3 au lieu de zone 2, filtres imprécis.
- Les captures montrent l'adresse MAC et l'IPv6 du poste de l'enseignant.
- Publication : à la demande.
- « oui applique » : corrections appliquées (essai sur nsirennes.fr remplacé
  par une visite HTTPS sans connexion, question 15 ajoutée, zone 2, filtres,
  IP complète, français). Captures non masquées.

### 2026-11-29 — cours/bts2-cours-tcp-udp

- Demande de l'enseignant : « ajoute celui là aussi dans bts2 »
  (`TCP et UDP animés.html`).
- `06-protocoles/cours-tcp-udp` (brouillon) et partie TCP et UDP de l'index.
  Présentation intégrée, Nunito embarquée ; résumé imprimable et exercices
  rédigés par Claude Code.
- Signalé, non corrigé : « Le réseau IP découpe en paquets » (le découpage
  des données revient au transport ; IP les encapsule).
- Publication : à la demande de l'enseignant.

### 2026-11-29 — cours/bts2-cours-dns

- Demande de l'enseignant : « le cours sur la résolution DNS des bts2 »
  (`La résolution DNS animée.html`).
- `06-protocoles/cours-dns` (brouillon) et partie DNS de l'index du
  chapitre. Présentation intégrée, Nunito embarquée, « appuyez » au lieu de
  « appuie » ; résumé imprimable et exercices rédigés par Claude Code.
- Publication : à la demande de l'enseignant.

### 2026-11-29 — cours/bts2-cours-http-publier

- Demande de l'enseignant : « publie le cours HTTP » (PR #124 et #125
  fusionnées), puis autorisation de fusionner sans accord préalable.
- `06-protocoles/cours-http` passé en `draft: false`.
- Vérification : `verifier_site.py` OK sur la page HTML rendue en local et
  le PDF de la CI de la #125. Corrigé des exercices visible dans le PDF.

### 2026-11-29 — cours/bts2-cours-http-vouvoiement

- Demande de l'enseignant : « corrige le sur-titre et passe au
  vouvoiement ».
- `06-protocoles/cours-http/fichiers/requete-http.html` : sur-titre
  « BTS CIEL 2 · Réseaux · HTTP », textes au vouvoiement. Reste en
  brouillon ; publication à faire après fusion.

### 2026-11-29 — cours/bts2-cours-http

- Demande de l'enseignant : « publie ce cours dans la partie
  bts2/06-protocoles/HTTP » (`La requête HTTP animée.html`), pilote du
  format « présentation HTML » (skill animation-cours).
- `bts2/reseaux/06-protocoles/cours-http` (brouillon) : présentation
  intégrée en iframe, Nunito embarquée à la place de Google Fonts, résumé
  imprimable rédigé par Claude Code. Animation non modifiée par ailleurs.
- Vérification : `verifier_sources.py` 0 erreur ; 24 étapes jouées dans
  Chromium sans écran (Playwright installé hors dépôt), pause et retour OK.
- À décider : sur-titre « SNT · Seconde » et tutoiement dans l'animation ;
  inscription du format dans `CLAUDE.md` et `AGENTS.md`.

### 2026-11-29 — cours/bts2-protocoles-publier

- Demande de l'enseignant : « publie le TP HTTP » (PR #122 fusionnée).
- `bts2/reseaux/06-protocoles/tp-http` passé en `draft: false`.
- Vérification : `verifier_sources.py` 0 erreur ; `verifier_site.py` OK sur
  la page HTML rendue en local et le PDF (7 pages) produit par la CI de la
  PR #122. PDF impossible à rendre en local : la CI de cette PR le refait.
- Erreurs de la PR #122 publiées telles quelles (dont l'exercice 1,
  question 1, sans bonne réponse lisible).

### 2026-11-29 — cours/bts2-protocoles-http

- Demande de l'enseignant : « Mets ce Tp dans le section
  Réseaux/06-protocoles », avec quatre sous-rubriques (OSI/TCP-IP, HTTP,
  DNS, TCP-UDP).
- Ressources : `bts2/reseaux/06-protocoles/index.qmd` (nouveau chapitre,
  quatre parties ; la profondeur des dossiers interdit des sous-dossiers) et
  `…/06-protocoles/tp-http` (brouillon), tout le PDF « HTTP le protocole du
  Web » repris sans correction du texte, écrit par Claude Code. Deux schémas
  redessinés en SVG ; capture d'écran de l'enseignant gardée ; photo de
  couverture omise.
- Vérification : `verifier_sources.py` 0 erreur, HTML rendu. PDF impossible
  en local (`rsvg-convert` et Latin Modern absents) : la CI fait foi.
- Erreurs signalées à l'enseignant, non corrigées : voir la PR.
- Durée « 2 h » et choix de BTS CIEL 2 à confirmer.

### 2026-11-29 — Nouveau protocole, sans relecteur

- Demande de l'enseignant : « Plus de correcteur c'est codex qui écrit les
  cours et claude signale une fois les imprécisions ou erreur et codex
  rectifie », puis « Les TPs sont rédigés par claude exclusivement. Codex
  écrit simplement les cours » et « oui c'est toi qui lis ».
- Branche `infra/protocole-codex` : `CLAUDE.md`, `docs/redaction-codex.md`,
  agent `redacteur` modifiés ; `docs/relecture.md` et les agents `relecteur`
  et `verificateur` supprimés. Tests, scripts, schéma et CI inchangés.
- À confirmer par l'enseignant : fiches et exercices confiés à Claude
  (lecture de « Codex écrit simplement les cours »).
- Constat en passant : les PR #116 à #119 sont fusionnées, alors
  qu'« En cours » les décrit encore comme ouvertes.

<!-- Modèle d'entrée :

### 2026-11-19 — infra/charte-encre-papier

- Ressource : aucune (infrastructure : `_brand.yml`, `_quarto.yml`, `_extensions/vintage/`)
- Demande : application de `DESIGN.md` à toute l'interface, plan validé par l'enseignant (thème sombre supprimé, PDF reporté)
- Fait : tokens uniques dans `_brand.yml` relus en variables CSS ; Nunito variable (`Nunito-VF.ttf`, 277 Ko, licence OFL, ajout à justifier dans la PR) ; composants SCSS ; `theme-clair.scss` et `theme-sombre.scss` supprimés
- Vérification : `quarto render --to html` sans erreur (81 pages), captures contrôlées ; PDF non rendus ici (Latin Modern absent de ce TeX Live)
- Vérificateur, Codex : sans objet (infrastructure)
- Points à relire par l'enseignant : feuille alternative « dark » encore produite par Quarto (inactive, sans bouton) ; rendu mobile non contrôlé ; suppression du thème sombre ; classes de composants pas encore utilisées dans les `.qmd`

### 2026-11-19 — infra/charte-correctif-typst

- Ressource : aucune (infrastructure : `_brand.yml`, `_extensions/vintage/theme.scss`)
- Cause : la couleur de palette `or` (PR #111) devient l'identifiant Typst `or`, mot réservé : les cours rendus en Typst (`cours-arp`, `cours-dhcp`) ne compilaient plus ; `Publier le site` a échoué sur `main` après la fusion de #111 et la CI de #111 était en échec
- Correctif : couleur renommée `dore` dans `_brand.yml` (variable CSS `--or` conservée) ; consigne ajoutée en commentaire (jamais de mot réservé comme nom de couleur)
- Vérification : `quarto render` de cours-arp et cours-dhcp en Typst (DONE), HTML sans erreur
- Vérificateur, Codex : sans objet (infrastructure)
- Points à relire par l'enseignant : à fusionner avant les autres PR ; le site n'est plus publié tant que ce correctif n'est pas dans `main`

### 2026-11-19 — infra/charte-pdf

- Ressource : aucune (infrastructure : `_extensions/vintage/` — `vintage.tex`, `tikz-vintage.tex`, `before-body.tex`, `_extension.yml`)
- Demande : seconde PR de la charte « encre sur papier » (DESIGN.md), PDF aligné sur le HTML
- Fait : palette de la charte (encre, papier, contour…) à la place du vert profond ; Nunito variable chargée par fontspec depuis `_extensions/vintage/fonts/` (dossier lu dans `QUARTO_PROJECT_DIR`, repli sur la police par défaut avec avertissement si le fichier est introuvable) ; titres en Nunito 1000, texte courant 400, gras 800, italique simulé (`FakeSlant`) ; couleurs TikZ redéclarées dans `tikz-vintage.tex` car `tikz.lua` le charge seul
- Vérification : rendu HTML sans erreur ; **PDF non compilés en local** (TeX Live sans `luaotfload`, pas de `sudo`) : la CI de la PR (`verifier.yml`) est le premier test réel
- Vérificateur, Codex : sans objet (infrastructure)
- Points à relire par l'enseignant : rendu réel des PDF (graisses de la police variable, `QUARTO_PROJECT_DIR` lu par LuaTeX), taille de la page de titre, italique simulé

### AAAA-MM-JJ — <branche>

- Ressource : <chemin>/index.qmd (référence imitée : <chemin>)
- Vérificateur : CONFORME après <n> passage(s)
- Codex : <n> constats A (dont <n> BLOQUANT), <n> réécritures appliquées
- Réécritures gardées : R1, R3… ; annulées : R2 (raison)…
- Relance Codex : oui / non
- Pull request : #21
- Points à relire par l'enseignant : …

-->

### 2026-11-23 — infra/snt-evaluation

- Ressource : aucune (infrastructure : `snt/evaluation/`, `scripts/notes_snt.py`, `scripts/requirements-notes.txt`, `.gitignore`)
- Demande : nouvelle rubrique SNT « Évaluation », les notes de chaque élève protégées. L'enseignant a demandé prénom + date de naissance, puis a choisi prénom + code personnel après ma mise en garde (une date de naissance se devine : environ 730 dates possibles)
- Fait : page HTML seule (sans PDF, `search: false`, `noindex`), déchiffrement WebCrypto dans `evaluation.js` ; script local (openpyxl, cryptography : dépendances hors CI) qui donne un code de 8 caractères à chaque élève (alphabet sans 0/O/1/I/L), garde les codes dans un CSV privé et produit des coupons à imprimer ; `notes.json` réel : 127 élèves ; classeur sorti du dépôt, classeurs, codes et coupons ignorés par git
- Vérification : test complet sur un classeur fictif et sondage de 5 vrais codes (Python chiffre, `evaluation.js` déchiffre sous Node, le code d'un autre élève est refusé) ; aucun nom en clair dans `notes.json` ; `quarto render` sans erreur ; `verifier_sources.py`, `verifier_site.py` et tests des scripts OK
- Vérificateur, Codex : sans objet (infrastructure)
- Points à relire par l'enseignant : coupons (`~/bulletins-notes/coupons_snt.html`) ; place de « Évaluation » en tête du menu SNT ; page à essayer sur téléphone

### 2026-11-21 — cours/bts2-routage-inter-vlan

- Ressources : `bts2/reseaux/01-vlan-inter-vlan/cours-routage-inter-vlan`
  (Codex, référence imitée : `cours-vlan`) et `tp-routage-inter-vlan`
  (redacteur, source : `TP3_VLAN_DHCP_InterVLAN_eleve.pdf`, partie 3, sans
  le relais DHCP).
- Vérificateur : cours CONFORME (3 retouches mineures) ; TP CONFORME
  (4 retouches) ; CONFORME après relecture.
- Relecture : cours par le sous-agent relecteur (R1 gardée, 3 constats
  corrigés par Codex) ; TP par Codex (R1 gardée ; A1 BLOQUANT, A2, A3
  corrigés par le redacteur). Retouche du chef de projet : définition des
  lignes `L` (l. 75 du cours).
- Relance du relecteur : non.
- Points à relire par l'enseignant : tenue du cours sur une page ; indice
  de B.4 b du TP 2 (donne la réponse) ; comportements Packet Tracer du
  bonus 3560.

### 2026-11-21 — cours/bts2-vlan

- Ressources : `bts2/reseaux/01-vlan-inter-vlan/cours-vlan/index.qmd`
  (Codex, référence imitée : `cours-vlsm`) et `tp-vlan/index.qmd`
  (redacteur, source : `TP3_VLAN_DHCP_InterVLAN_eleve.pdf`, partie 1) ;
  listes Cours et TP ajoutées à l'index du chapitre 01.
- Vérificateur : cours À REPRENDRE puis CONFORME (format HTML supprimé par
  la surcharge `vintage-pdf`, lien Cisco invérifiable retiré, SVG) ; TP
  CONFORME avec 5 corrections mineures ; CONFORME après relecture.
- Relecture : cours par le sous-agent relecteur (R1 gardée) ; TP par Codex
  (R1 gardée ; A1, A2 BLOQUANT et A3 corrigés par le redacteur).
- Relance du relecteur : non.
- Points à relire par l'enseignant : tenue du cours sur une page (police
  9 pt, première surcharge de format du dépôt) ; commandes Packet Tracer
  incertaines du TP (`arp -d`, Edit Filters, message CDP du VLAN natif).

### 2026-11-20 — cours/bts2-reorganisation

- Demande : organiser les chapitres de BTS2 comme ceux de BTS1, cours et TP
  distingués dans la page du chapitre ; plan validé par l'enseignant.
- Fait : les 5 pages de chapitre de `bts2/reseaux` en listes par type ;
  préfixe « Cours — » sur les 6 cours et « TP — » sur le TP routage
  statique/dynamique (les autres TP gardent leur numéro) ; `order` réattribués
  par tranche. Adresses inchangées, donc pas d'alias ; aucun `draft` modifié.
- Vérification : `quarto render bts2/reseaux --to html` sans erreur, listes
  présentes dans chaque chapitre ; PDF non rendus ici (`rsvg-convert`
  absent), la CI fait foi. Vérificateur, Codex : sans objet (métadonnées).
- Points à relire par l'enseignant : ordre des ressources dans le chapitre 02
  (11 ressources) ; titre « TP — Du routage statique… » sans numéro.

### 2026-11-19 — cours/bts1-reseaux-tp-creation-lan-publier

- Publication à la demande de l'enseignant (« j'ai fusionné #110, publie
  les trois parties ») : `tp-creation-lan-1`, `-2`, `-3` passés en
  `draft: false`. PR des ressources fusionnée au préalable (#110).
- Seules les trois lignes `draft` et ce journal changent.
- Contrôles : `quarto render` local en échec à la compilation PDF pour une
  cause d'environnement (TeX Live local : police `lmroman10-regular`
  introuvable, sans `sudo`), pas de la ressource ; la CI de la PR
  (`quarto render` complet puis `verifier_site.py`) fait foi.
- Points à relire par l'enseignant : résultat de la CI de la PR.

### 2026-11-18 — cours/bts1-dns

- Demande de l'enseignant : TP de `TP_DHCP_HTTP_DNS_FTP.pdf` (partie D) et
  un beamer « premier principe » par protocole, avec illustrations et
  exemples.
- Ressources : `bts1/reseaux/08-dns/index.qmd` (page de chapitre en deux
  listes, modèle `06-dhcp`), `cours-diaporama-dns/` (Codex, 15
  diapositives, référence : `07-http/cours-diaporama-http`), `tp-dns/`
  (redacteur, 2 captures Packet Tracer ; référence : `07-http/tp-http`).
- Vérificateur : diaporama CONFORME après 3 passages (plus une finition de
  la diapositive 14) ; TP CONFORME après 2 passages.
- Relecture croisée : diaporama par le relecteur (R1 gardée, aucun
  BLOQUANT) ; TP par Codex (R1 gardée ; A1 BLOQUANT corrigé par le
  redacteur ; A2 refusé, PC1 n'a jamais pu résoudre le nom ; A3, rôle du
  bouton « Save », à confirmer en salle).
- Incident : un Codex en tâche de fond a attendu sur stdin plus de 10 min
  sans rien écrire ; relancé avec `< /dev/null`.
- Points à relire par l'enseignant : questions 1 à 3 du TP ajoutées par le
  redacteur ; coquille `http:/www.site.com` de la source corrigée ; cache
  DNS des PC Packet Tracer (le premier `ping` envoie d'abord une requête
  DNS).

### 2026-11-18 — cours/bts1-reorganisation

- Demande de l'enseignant : « 04-ARP 05-TCP-UDP 06-DHCP 07-HTTP … et dans
  chaque chapitre tu mettras TP et cours », organisation plus intuitive ;
  plan validé (« oui, vas-y, garde les numéros des TP »).
- Dossiers : `04-couche-liaison` → `04-arp`, `05-couche-transport` →
  `05-tcp-udp`, `06-services-reseau` découpé en `06-dhcp` et `07-http`.
  Champ `chapitre` mis à jour ; `aliases` vers les anciennes adresses
  (ressources et pages de chapitre).
- Titres préfixés « Cours — » (cours) ; TP numérotés inchangés ; `tp-dhcp`
  et `tp-http` renommés « TP — … » ; `order` renuméroté (cours 10-19, TP
  20-29) dans les chapitres 01 à 07.
- Pages de chapitre BTS1 (réseaux et Excel) : deux listes « Cours » et
  « Travaux pratiques », filtrées par `type`.
- Contrôles : `verifier_sources.py` 0 erreur, tests unitaires OK, `quarto
  render` complet sans erreur, `verifier_site.py` 0 erreur ; barre latérale
  et redirections contrôlées dans `_site/`.
- Vérificateur, Codex : sans objet (réorganisation, pas de contenu
  rédigé).
- Points à relire par l'enseignant : les nouveaux titres, l'aspect des
  pages de chapitre, le sous-titre « Services réseau · n/4 » resté dans
  les PDF des beamers DHCP et HTTP.

### 2026-11-18 — cours/bts1-services-reseau-publier

- Publication à la demande expresse de l'enseignant (« publie les cinq
  ressources du chapitre 06 », puis « publie tout ») : `cours-dhcp`,
  `cours-diaporama-dhcp`, `cours-diaporama-http`, `tp-dhcp`, `tp-http` passés
  en `draft: false`. PR des ressources fusionnées au préalable (#99, #100).
- Écart à la règle « seule la ligne `draft` change » : `cours-dhcp` n'avait que
  le format `vintage-typst` (pas de page HTML, `verifier_site.py` en erreur) ;
  ajout de `html: default` sous `format:`, à la demande de publier les cinq.
- Contrôles : `quarto render` sans erreur ; `verifier_site.py` OK pour les
  5 pages HTML et les 5 PDF. Le cours DHCP reste à relire en HTML (rendu non
  relu visuellement).

### 2026-11-17 — cours/bts1-services-http

- Ressources : bts1/reseaux/06-services-reseau/cours-diaporama-http (beamer
  XeLaTeX, 25 diapositives, préambule du beamer DHCP) et tp-http (référence :
  tp-dhcp), partie C du TP de l'enseignant, 3 captures d'origine.
- Vérificateur : TP CONFORME au 1er passage (1 constat corrigé : ligne
  d'état HTTP) ; beamer À REPRENDRE (BLOQUANT : espace avant « : » dans les
  URL, polyglossia) puis CONFORME au 2e ; CONFORME final.
- Relecture : Codex sur le TP (R1 gardée, A1 et A2 corrigés) ; sous-agent
  relecteur sur le beamer (R1 appliquée sur index.qmd, R2-R5 proposées et
  appliquées par Codex ; A1-A5 retenus : exemple 10.0.0.20/tarifs.html
  distinct du TP, www.example.com).
- Relance relecteur : non. Quarto absent : rendu laissé à la CI.
- Travail mené pendant la nuit, après validation de la PR #99 ; PR à relire.

### 2026-11-17 — cours/bts1-services-dhcp

- Ressources : bts1/reseaux/06-services-reseau/cours-diaporama-dhcp (beamer
  XeLaTeX, 33 diapositives, référence de page :
  bts2/.../cours-diaporama-routage-dynamique) et tp-dhcp (référence :
  bts1/reseaux/02-adressage-ip/tp-creation-lan) ; cours-dhcp en order 12 ;
  description de l'index du chapitre mise à jour.
- Demande de l'enseignant : un sous-chapitre par protocole, cours en beamer
  « premier principe », TP enrichis avec ses captures d'origine.
- Vérificateur : TP CONFORME au 1er passage (4 constats mineurs corrigés) ;
  beamer À REPRENDRE (2 BLOQUANT : étiquettes qui chevauchent) puis CONFORME
  au 2e ; CONFORME final après relecture croisée.
- Relecture : Codex sur le TP (R1 gardée ; A1, A3, A4 corrigés ; A2 refusé :
  Question 1 de l'enseignant inchangée) ; sous-agent relecteur sur le beamer
  (limité aux index.qmd, il a proposé R1-R4 sans les appliquer : appliquées
  par Codex avec le BLOQUANT A1, exemple de pool hors TP).
- Relance relecteur : non. Quarto absent de l'environnement : rendu laissé
  à la CI.
- Points à relire par l'enseignant : diapositive « Le pool » (254 − 5 = 249,
  annonce la Q8 du TP) ; « FTP (put, get, rename...) » gardé dans son
  tableau ; incertitudes Packet Tracer du TP (voir PR).

### 2026-11-05 — cours/snt-web-livret-3-reponses

- Ressource : snt/02-web/cours-livret-3-client-serveur-http (PDF du livret seulement)
- Demande de l'enseignant : espaces de réponse plus grands en page 4.
- Correction : une ligne de réponse en plus aux étapes 2, 3 et 4 de l'activité 3.3 (3, 3 et 4 lignes) ; texte inchangé, toujours 4 pages.
- Le `.tex` (source) reste dans le dossier de travail, pas sur le dépôt.

### 2026-11-05 — cours/snt-web-livret-3-mise-en-page

- Ressource : snt/02-web/cours-livret-3-client-serveur-http (PDF du livret seulement)
- Demande de l'enseignant : espace vide en bas de la page 1, entre les pages 1 et 2.
- Cause : le cadre « Document 12 » ne pouvait pas être coupé et sautait en page 2.
- Correction (demande de l'enseignant : cadre entier en page 2) : la liste à puces qui explique le Document 12 passe avant le cadre, avec une phrase d'annonce ; le cadre reste entier en haut de la page 2, 5 pages.
- Le `.tex` corrigé est dans le dossier de travail, pas sur la branche `cours/snt-web-sources`.
- Demande suivante : marges réduites (18 mm → 12 mm sur les côtés, haut 22 → 18 mm) pour ramener le contenu de la page 5 en page 4, sans réduire les cadres de réponse : le livret passe à 4 pages, texte et espaces de réponse inchangés.


### 2026-11-05 — infra/autorisation-publication

- `AGENTS.md` et `CLAUDE.md` : Claude Code peut passer une ressource en
  `draft: false` aux conditions de la nouvelle section « Publication d'une
  ressource » de `CLAUDE.md`. Demande de l'enseignant : « Je t'autorise à
  mettre draft en false. Mets à jour le CLAUDE.md et AGENTS.md pour prendre
  en compte cette autorisation. »

### 2026-11-05 — cours/bts1-excel-publier

- Ressources : `bts1/systemes/01-excel/tp-excel-partie-1/` et
  `tp-excel-partie-2/` passées en `draft: false`, à la demande expresse de
  l'enseignant (« Je t'autorise à mettre draft en false »).
- Rendu : HTML et PDF des deux TP OK (`verifier_site.py` : 4 et 5 pages).

### 2026-11-05 — cours/bts1-excel

- Ressources : `bts1/systemes/01-excel/tp-excel-partie-1/` et
  `tp-excel-partie-2/` (référence imitée :
  `bts1/reseaux/01-introduction/tp-wireshark/`), index de section
  « Systèmes » et « 01 — Excel ». Une ressource par partie, donc un PDF par
  partie, à la demande de l'enseignant.
- Rédacteur, relecteur, vérificateur : sous-agents du dépôt joués par un
  agent généraliste qui lit leur définition (`.claude/agents/` non chargés :
  la session a démarré sur une branche qui ne les contenait pas).
- Codex : indisponible (bac à sable bubblewrap impossible dans cet
  environnement) ; relecture faite par le sous-agent relecteur, comme le
  prévoit le protocole pour un TP.
- Relecture : 2 constats A (À CORRIGER, corrigés par le rédacteur),
  5 réécritures R1 à R5, toutes gardées.
- Vérificateur : À REPRENDRE (PDF non rendus, cause : environnement), puis
  CONFORME (fond, conformité, HTML rendu avec `-M draft:false`).
- Relance du relecteur : non.
- Pull request : #92
- Rendu PDF : `≥` et `≤` absents de Latin Modern (police réelle du PDF,
  pas Playfair) ; remplacés par `>=` et `<=` dans la partie 2. Les fiches
  de BTS 2 qui emploient ces signes ont sans doute le même défaut : à
  traiter dans une branche `infra/`.
- Constat : un brouillon rendu en HTML donne une page vide (`draft-mode`
  par défaut) ; le vérificateur doit rendre avec `-M draft:false` pour
  contrôler le contenu. À documenter dans une branche `infra/`.
- Points à relire par l'enseignant : domaine `systemes` ; durée « 2 h »
  par partie ; colonnes D et E masquées (partie 1) ; Q7 commentaire ou
  note (Excel 365) ; écart type et variance de l'échantillon ou de la
  population ; « ajournés » = décision Ajourné seule ; K18 toujours vert
  avec ces données (449 783 TTC) : les cas rouge et jaune ne se testent
  qu'en changeant une quantité.

### 2026-11-02 — cours/snt-livret2-beamer

- Ressource : `snt/02-web/cours-livret-2-html-css/` : ajout du PDF
  `livret2_html_css_beamer.pdf` de l'enseignant (84 pages, tel quel) comme
  second diaporama, à côté du diaporama existant de 32 pages (conservé).
  À la demande de l'enseignant : « rajouter ».
- Vérificateur : non lancé (ajout d'un PDF fourni)

### 2026-11-01 — cours/bts2-reseaux-routage-tp

- Ressource : `bts2/reseaux/03-routage-dynamique/tp-routage-statique-dynamique/`
  : PDF et `.tex` remplacés par la version collée par l'enseignant (8 pages,
  compilée en pdfLaTeX, deux passes), à sa demande expresse ; page `index.qmd`
  inchangée sauf `date-modified`. Texte du TP non relu ni réécrit.
- Vérificateur : non lancé (remplacement de fichiers fournis)

### 2026-11-01 — cours/bts1-reseaux-osi-deplacement

- Cours « Modèle OSI et TCP/IP » déplacé du chapitre 01 vers
  `bts1/reseaux/03-osi-tcp-ip/` à la demande de l'enseignant (git mv ;
  `chapitre` et `order` mis à jour, toujours en brouillon).
- Vérificateur : non lancé (déplacement ; `verifier_sources.py` : 0 erreur)

### 2026-11-01 — cours/bts1-reseaux-chapitre-osi

- Nouveau chapitre `bts1/reseaux/03-osi-tcp-ip/` (« 03 — OSI et TCP/IP »), à
  la demande de l'enseignant ; y sont déplacés `cours-snapchat-salut` et
  `tp-encapsulation-packet-tracer` (déplacement git, contenu inchangé,
  `chapitre` et `order` mis à jour). Les anciennes adresses disparaissent.
- Le cours « Modèle OSI et TCP/IP » (brouillon) reste dans le chapitre 01 :
  à déplacer aussi si l'enseignant le souhaite.
- Vérificateur : non lancé (déplacement ; `verifier_sources.py` : 0 erreur)

### 2026-11-01 — cours/bts1-reseaux-osi-snapchat-publie

- Ressources : `cours-snapchat-salut` et `tp-encapsulation-packet-tracer`
  passés en `draft: false`, à la demande expresse de l'enseignant
- Vérificateur : non lancé (seule la métadonnée `draft` change)

### 2026-11-01 — cours/bts1-reseaux-osi-snapchat

- Ressources : `bts1/reseaux/01-introduction/cours-snapchat-salut/` et
  `tp-encapsulation-packet-tracer/` (reprise sans réécriture, PDF de
  l'enseignant ; TP compilé depuis son `.tex` par XeLaTeX)
- Vérificateur : non lancé (aucun texte rédigé ; `verifier_sources.py` : 0 erreur)
- Codex : non sollicité (aucune rédaction)
- Rendu Quarto : non fait en local (quarto absent) ; à confirmer par la CI
- Points à relire par l'enseignant : mise en page du PDF du TP, `draft: true`

### 2026-11-01 — cours/bts1-reseaux-tp-0-4

- Ressources : `bts1/reseaux/01-introduction/tp-initiation-reseau` (TP0, order 30),
  `tp-reseau-domestique` (TP1, order 40, 18 captures) et
  `bts1/reseaux/02-adressage-ip/tp-creation-lan` (TP2, order 20, 23 captures),
  pages Notion de l'enseignant converties en Quarto sans réécriture (branche
  empilée sur `cours/bts1-reseaux-intro-osi`, PR #77).
- Non traités, à reprendre : TP3 « TP wireshark » (page Notion liée au cours 2,
  9 captures) et TP4 « TP ARP bis » (page liée au cours ARP, 21 captures), ainsi
  que la page « Adressage logique et physique » (cours et feuilles d'exercices :
  Google Slides, Google Docs et un `.odp`, à déposer dans le dépôt).
- Vérificateur : non lancé sur cette branche (contrôle `verifier_sources.py` :
  0 erreur ; `quarto` absent du poste, rendu laissé à la CI).
- Points à relire par l'enseignant : textes alternatifs des captures écrits
  d'après le contexte sans ouvrir chaque image ; fichier Packet Tracer du TP1
  resté sur Google Drive (lien conservé) ; coquilles reprises de la source ;
  numérotation des questions du TP1 (16 absente) et du TP2 (12 absente,
  27 en double).

### 2026-11-01 — cours/bts1-reseaux-intro-osi

- Ressources : `bts1/reseaux/01-introduction/cours-introduction-reseaux`
  (order 10) et `cours-modele-osi-tcp-ip` (order 20) : pages Quarto + PDF de
  l'enseignant tels quels (modèle : SNT Le Web, PR #67) ; `cours-arp`
  (`04-couche-liaison`) remplacé par la page Notion de l'enseignant, convertie
  sans réécriture (6 images PNG ; vidéo `ARP.webm` non reprise : règle « aucune
  vidéo dans le dépôt »).
- Vérificateur : CONFORME au premier passage (rendu PDF à contrôler en CI :
  `quarto` absent du poste).
- Codex et relecteur : non sollicités (décision de l'enseignant : transfert sans
  réécriture).
- Pull request : voir la PR de la branche.
- Points à relire par l'enseignant : licence des images et du texte ARP
  (proches d'un module Cisco Networking Academy) ; coquilles reprises de la
  source (« procotole », « ne expirent », numérotation « III » en double,
  « décapsule » pour « encapsule », puce « Format et permanence » vide,
  étiquettes MAC erronées dans `reseau-distant-1.png`) ; durée de vie des
  entrées ARP « 2 à 20 minutes » (varie selon les systèmes) ; émojis chiffrés
  dans les titres, à vérifier dans le PDF.

### 2026-10-29 — cours/snt-web-beamers

- Ressources : livrets 2, 3 et 4 de `snt/02-web/` (diaporamas Beamer ajoutés dans `fichiers/`, un lien de plus dans chaque `index.qmd`)
- PDF copiés tels quels : séance 3 et séance 4 depuis `SNT_Web_Livrets_et_Beamer.zip` (enseignant) ; séance 2 depuis `cours/snt-web-sources` (`publication/pdf/`), le zip ne contenant que son `.tex` (identique à celui de la branche). Pas de beamer pour le livret 1
- Contrôle : `quarto` absent du poste, rendu laissé à la CI
- Vérificateur, Codex : sans objet (publication à la demande de l'enseignant, sans modification)

### 2026-10-29 — cours/snt-web-livret-2-v4

- Ressource : snt/02-web/cours-livret-2-html-css/ (PDF remplacé)
- PDF : `SNT_Web_Livret2___version_publier.pdf` déposé par l'enseignant (5 pages, compilé le 29/10 à 21 h 53), copié tel quel ; remplace la version de la PR #73
- Relecture (Claude Code, lecture du texte du PDF, sans modification) : le livret s'arrête à l'activité 2.6 ; plus d'« À retenir » final, ni de « Fin de séance », ni d'étape sur le lien interne `#haut` (le document 8 le présente toujours) ; consignes Geany / VS Code
- Pull request : #74 (fusionnée). Déploiement du site à contrôler (PDF en ligne = `SNT_Web_Livret2___version_publier.pdf`)
- Vérificateur, Codex : sans objet (publication à la demande de l'enseignant)

### 2026-10-29 — cours/snt-web-livret-2-v3

- Ressource : snt/02-web/cours-livret-2-html-css/ (PDF remplacé)
- PDF : `SNT_Web_Livret2_eleve.pdf` déposé à la racine par l'enseignant (6 pages), copié tel quel ; il remplace la compilation faite par Claude Code (PR #72), jugée « pas la bonne version »
- Vérificateur, Codex : sans objet (publication à la demande de l'enseignant)

### 2026-10-29 — cours/snt-web-livret-2-v2

- Ressource : snt/02-web/cours-livret-2-html-css/ (PDF remplacé, `index.qmd` : durée portée à 1 h 30)
- PDF : version élève compilée (XeLaTeX, 2 passes) du source `SNT_Web_Livret2.tex` collé par l'enseignant, 6 pages (l'ancien PDF en avait 3) ; source non versionné
- Vérificateur, Codex : sans objet (publication à la demande de l'enseignant, sans modification ni relecture)
- Points à relire par l'enseignant : version professeur non publiée

### 2026-10-29 — cours/snt-web-livret-1

- Ressource : snt/02-web/cours-livret-1-relier-documents/index.qmd (page + PDF de l'enseignant, comme les livrets 2 à 4)
- PDF : SNT_Web_Livret1_v3_eleve.pdf (OneDrive de l'enseignant, v3 du 27/09/2026, 8 pages) copié tel quel ; la source `.tex` (SNT_Web_Livret1_v3.tex) n'est pas versionnée
- Vérificateur, Codex : sans objet (publication à la demande de l'enseignant, sans modification ni relecture)
- Points à relire par l'enseignant : métadonnées (titre, objectifs, mots-clés, order 15 déduits du contenu) ; branche empilée sur `cours/snt-web-retrait` (PR #70)

### 2026-10-29 — cours/snt-web-retrait

- Ressources supprimées de `snt/02-web/` à la demande explicite de l'enseignant (capture du menu, six entrées barrées, dont le livret 3 ensuite remis) : `cours-fonctionnement-web`, `cours-html-css`, `cours-seance-2-texte-vers-page-web`, `cours-seance-3-client-serveur-http`, `cours-seance-4-chercher-publier-proteger`. Livret 3 remis dans la foulée (PDF compilé de `publication/SNT_Web_Livret3.tex`, identique à l'ancien), au choix de l'enseignant
- Restent dans le chapitre : `cours-livret-3-client-serveur-http` et `cours-livret-4-chercher-publier-proteger` ; le livret 2 (PR #69, fusionnée) y figure aussi
- Vérificateur, Codex : sans objet (suppression)
- Points à relire par l'enseignant : les sources restent sur `cours/snt-web-sources` et dans l'historique git ; les prérequis du livret 2 et du livret 4 citent encore les livrets 1 à 3

### 2026-10-29 — cours/snt-web-livret-2

- Ressource : snt/02-web/cours-livret-2-html-css/index.qmd (page + PDF de l'enseignant, comme les livrets 3 et 4)
- PDF : SNT_Web_livret2_eleve.pdf (OneDrive de l'enseignant, daté du 26/09/2026, 3 pages) copié tel quel ; aucune source `.tex` du livret 2 retrouvée
- Rédaction, vérificateur, Codex : sans objet (publication à la demande de l'enseignant, sans modification ni relecture)
- Points à relire par l'enseignant : métadonnées de la page (durée « 1 h » et order 27 choisis par défaut) ; ce PDF est peut-être antérieur à une version révisée

### 2026-10-28 — cours/snt-web-pdf

- Ressources : les 5 pages de `snt/02-web/` (séances 2 à 4, livrets 3 et 4) passent du texte converti en Quarto au format « page + PDF » : le PDF de l'enseignant, tel quel, en téléchargement (`fichiers/`). Demande explicite : « tels quels », la conversion Quarto avait modifié la forme (vues, schémas, fusion des apparitions).
- PDF compilés avec XeLaTeX à partir des `.tex` de l'enseignant, versions élève des livrets ; seule retouche : 3 barres obliques en trop retirées dans une copie du Beamer séance 2 (`\Télécharger`, `\HTML`, `\Changer`, mots supprimés par LaTeX), le `.tex` n'est pas modifié.
- Corrigés et `.tex` non publiés dans le site (dépôt public) ; les `.tex` sont sur la branche `cours/snt-web-sources`, hors `main`.
- Pull request : #67

### 2026-10-28 — cours/snt-web

- Ressources : snt/02-web/cours-{seance-2-texte-vers-page-web,livret-3-client-serveur-http,seance-3-client-serveur-http,livret-4-chercher-publier-proteger,seance-4-chercher-publier-proteger}/index.qmd (référence : snt/02-internet/fiche-adressage-ip)
- Rédaction : Codex (conversion fidèle de publication/*.tex)
- Vérificateur : CONFORME (5/5) après 1 passage, sans rendu (Quarto absent)
- Relecteur : non lancé (conversion fidèle voulue par l'enseignant)
- Pull request : #64 (fusion), puis #65 (`draft: false` sur les 5 ressources, demande explicite de l'enseignant)
- Points à relire : notes enseignant visibles (séances 3 et 4), durées 1 h 30 déduites, corrigés non publiés

### 2026-10-28 — cours/snt-web-publication

- Ressources : `snt/02-web/cours-html-css` et `snt/02-web/cours-fonctionnement-web` : `draft: false`, à la demande explicite de l'enseignant (« les deux ») ; `order` : 10 pour le fonctionnement du Web, 20 pour HTML et CSS (proposition du chef de projet, non contestée)
- Rendu : workflow « Publier le site » réussi après la PR #62 ; `cours-fonctionnement-web` n'est passé ni par le vérificateur ni par le relecteur dans cette session (brouillon de la PR #61)
- Pull request : #63

### 2026-10-28 — cours/snt-web-html-css

- Ressource : `snt/02-web/cours-html-css/index.qmd` (SNT, cours avec activités), écrite par Codex ; source : livret 2 de l'enseignant, version élève seule (corrigés et notes enseignant exclus), conversion fidèle sans raccourcissement (décision de l'enseignant)
- Infrastructure touchée sur demande : `snt/02-internet` renommé `snt/03-internet` (titre et champ `chapitre` de la fiche d'adressage IPv4)
- Fichiers : `fichiers/demo-web.zip` (index.html, style.css, connexion.html, photo.svg) ; `photo.jpg` remplacée par `photo.svg` (cours et archive) ; `connexion.php` laissé hors de l'archive
- Vérificateur : CONFORME (3 retouches : lien Marcotte non sourcé retiré, image d'attente inutile supprimée, balises img en `<code>` car le script de contrôle lit les `<img>` du texte)
- Relecteur (Codex n'est pas intervenu : sous-agent `relecteur`) : 0 réécriture ; A1 (lien en gras sur le rendu, erreur de la consigne) et A2 (couleurs non montrées, mention ajoutée) corrigés ; A3 (`domaine: snt`) sans objet, c'est la convention de la fiche de référence
- Rendu : Quarto absent en local ; `verifier_sources.py` : 0 erreur ; rendu à confirmer dans la CI
- Pull request : #62

### 2026-10-26 — cours/bts2-tp-routage-statique-dynamique

- Ressource : `bts2/reseaux/03-routage-dynamique/tp-routage-statique-dynamique/index.qmd` : page de présentation + `fichiers/tp-routage-statique-dynamique.pdf` (9 pages, une page par séance, compilé avec pdfLaTeX) et sa source `.tex` ; niveau passé de « Première » à « Deuxième année » (choix de l'enseignant)
- Format « page + PDF » choisi par l'enseignant, à la place d'une conversion en `index.qmd` : la ressource n'est pas passée par le circuit rédacteur / Codex / vérificateur ; le TP a été relu par Claude Code (cohérence technique, mise en page) dans la session
- `draft: false` à la demande explicite de l'enseignant (« mets le TP en ligne »)
- Corrigé non publié (dépôt public)
- Séances renommées « TP 1…5 » → « Séance 1…5 » (accord de l'enseignant)
- Pull request : #60

### 2026-10-26 — cours/bts2-examen-publication

- Ressource : `bts2/examen/index.qmd` : `draft: false`, à la demande explicite de l'enseignant (« passe la page Examen en draft: false »), après la fusion de la PR #58 ; PDF de la CI de la PR #58 contrôlé (7 pages, tableaux complets)
- Pull request : #59

### 2026-10-26 — cours/bts2-examen-annales

- Ressource : `bts2/examen/index.qmd` (page de section, hors schéma), écrite par Claude ; sources : 10 sujets E4 option A de l'archive de l'enseignant et sujet 2026 (mes-cours.fr), domaine professionnel seul, corrigés non lus
- Contenu : graphique en barres (JavaScript intégré, sans dépendance) lisant les tableaux « Détail par thème », clic thème → années → questions et lien éduscol ; équivalent PDF statique
- Vérificateur : CONFORME (6 retouches appliquées), puis CONFORME après relecture
- Codex : 5 constats A (dont 4 BLOQUANT), 2 réécritures gardées (R1 intro, R2 note C++) ; A1-A2 (schéma, gabarit) rejetés (décision de l'enseignant), A3 (2017 Q4 en Supports) rejeté (déjà compté en déploiement UML), A4 (2021 Q7 en Sécurité, 3 → 4/10) accepté, A5 (liens 2016-2017) non appliqué faute de vérification. Codex dit avoir consulté une page de corrigé : signalé à l'enseignant
- Relance Codex : non
- Rendu : Quarto absent en local, test du script avec un mini-DOM Node (scratchpad) ; rendu à confirmer dans la CI
- Pull request : #58

### 2026-10-26 — cours/bts2-cours-ospf-publication

- Ressource : `bts2/reseaux/03-routage-dynamique/cours-ospf/index.qmd` : `draft: false`, modification faite par l'enseignant après la fusion de la PR #56 ; commitée telle quelle par le chef de projet
- Pull request : #57

### 2026-10-26 — cours/bts2-cours-routage-dynamique

- Ressource : `bts2/reseaux/03-routage-dynamique/cours-ospf/index.qmd`, réécriture intégrale courte par Codex (776 → 292 lignes), titre « Le routage dynamique avec OSPF » gardé pour le TP 5 ; source : `Routage_dynamique.pdf` de l'enseignant (statique, RIPv2, redondance et convergence, OSPF), exemple HexaTech ; SVG `topologie`, `voisinage`, `arbre-spf` redessinés, `rip-sauts` créé
- Relecteur : 4 réécritures R et 1 P (vecteur de distance, réseau majeur, convergence, coût OSPF, route par défaut), toutes gardées ; constat A1 (G0/2 R1–R3 donnée pour déjà configurée) corrigé par Codex
- Vérificateur : 1er passage après relecture À REPRENDRE (V1 router-id employé avant définition, V2 `no shutdown` manquant, V3 LSDB et Null0 non définis ; BLOQUANT « rendu » dû à l'absence de Quarto en local) ; corrigés par Codex ; 2e passage CONFORME, avec une retouche d'une ligne du chef de projet (l. 258 : le TP 5 ne détaille pas la métrique E2)
- Rapport du premier jet de Codex (section « Incertitudes ») écrasé par les rapports de correction : non repris dans la PR
- Relance du relecteur : non (corrections de forme)
- Pull request : #56
- Points à relire par l'enseignant : rendu PDF de la CI et SVG ; sortie RIP et bascule après panne dans Packet Tracer

### 2026-10-25 — cours/bts2-fiche-vlsm-exercices

- Ressource : `bts2/reseaux/02-subnetting-vlsm/exercices-vlsm-fiche/index.qmd`, type exercices, order 20 ; écrite par Codex (forme imitée de `exercices-subnetting-classes`)
- Demande de l'enseignant : fiche d'exercices VLSM d'une page ; ne pas toucher au cours VLSM ; exercice 2 en 10.10.x.x (`10.10.20.0/24` au lieu de `192.168.90.0/24`)
- Vérificateur : 1er passage À REPRENDRE (calculs justes ; 6 À CORRIGER : « + 2 » expliqué, h défini, exemple du Rappel qui donnait une réponse, colonne « Ordre », colonnes élargies, RFC 1878 historique ; BLOQUANT « rendu » dû à l'absence de Quarto en local) ; 2e passage À REPRENDRE (`draft: false` dans le fichier, retours à la ligne du corrigé) ; corrigés par Codex
- `draft: false` : modification faite par l'enseignant dans son éditeur (commit 4ff5276) ; d'abord prise pour une anomalie et remise à `true` par Codex, puis confirmée par l'enseignant et gardée
- Relecteur : 0 réécriture (contrainte d'une page), 4 constats A (« taille de bloc », pas au 3e octet dans le Rappel, fichier d'échange de l'éditeur, retours à la ligne) corrigés par Codex ou sans objet
- Vérification finale : CONFORME (contenu ; rendu et `verifier_site.py` à confirmer par la CI)
- Relance du relecteur : non
- Pull request : #55
- Points à relire par l'enseignant : énoncés sur une page dans le PDF de la CI ; ligne du Rappel sur le pas

### 2026-10-25 — cours/bts2-fiche-subnetting-classes

- Ressource : `bts2/reseaux/02-subnetting-vlsm/exercices-subnetting-classes/index.qmd`, type exercices (le gabarit fiche impose 7 sections, trop long pour une page), order 12 ; écrite par Codex
- Demande de l'enseignant : « petite fiche, une page, simple », 3 exercices, adresses de classe A, B et C ; vocabulaire et démarche A/B du cours et de la fiche méthode
- Vérificateur : CONFORME au premier passage, 3 formulations À CORRIGER traitées par Codex (« adresses complètes (4 octets) », n/h/N définis dans le Rappel, situation concrète)
- Relecteur : 1 constat A (À CORRIGER : libellé de la source RFC 1918 limité à « plages privées », corrigé par Codex), 1 réécriture R1 gardée ; calculs refaits, tous justes
- Vérification finale : CONFORME (contenu ; rendu non contrôlable en local)
- Relance du relecteur : non
- Pull request : #54
- Points à relire par l'enseignant : tenue des énoncés sur une page dans le PDF de la CI

### 2026-10-25 — cours/bts2-cours-subnetting-court et cours/bts2-cours-vlsm-court

- Premiers cours du nouveau protocole : Codex rédige, le `verificateur` contrôle, le `relecteur` Claude relit ; consignes de Codex dans `.review/` tant que la PR #51 n'était pas fusionnée
- Demande de l'enseignant : cours courts, pour un élève fragile, « premier principe, exemple concret, méthode », illustrés ; chemins, titres, vocabulaire (taille de bloc, pas d'avancement, aligné), démarches A/B et exemple guidé VLSM (repris par le TP 4) conservés
- **Subnetting** `bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm/index.qmd` : 558 → 257 lignes, SVG `frontiere`, `blocs`, `bornes` ; vérificateur À REPRENDRE (18 constats, dont 1 BLOQUANT : le découpage IP ne limite pas seul les diffusions), puis CONFORME (3 retouches mineures du chef de projet) ; relecteur : R1, R2 gardées, 2 constats A appliqués par le chef de projet ; CONFORME ; PR #52 (journal porté par la PR suivante)
- **VLSM** `bts2/reseaux/02-subnetting-vlsm/cours-vlsm/index.qmd` : 518 → 230 lignes, SVG `ordre-blocs`, `plan-vlsm` (nouveaux), `topologie-exemple` gardé, `topologie-exercice` supprimé (aucune référence) ; vérificateur À REPRENDRE (8 constats, dont 1 BLOQUANT : propriété « placés à la suite, chaque candidat tombe aligné » retirée alors que la série d'approfondissement s'y réfère), puis CONFORME ; relecteur : R1, R2, R3, P1 gardées, 2 constats A (piège redondant supprimé, phrase précisée) corrigés par Codex ; CONFORME après une nuance d'un mot du chef de projet
- Branche VLSM recalée sur `main` (aucun commit propre) avant le premier commit, pour éviter un conflit sur le journal
- Pull request : #53
- Points à relire par l'enseignant : voir « À faire » ; rendu PDF (Quarto absent en local)

### 2026-10-25 — cours/bts2-tp-nat-pat (et entrées de la fiche et des exercices)

- Entrées regroupées dans cette PR pour éviter des conflits sur le journal entre les trois PR du chapitre 05 ; ancien protocole (rédacteur Claude, relecture Codex), comme décidé par l'enseignant
- **Fiche** `bts2/reseaux/05-nat-pat/fiche-nat-pat/index.qmd` (référence imitée : fiche-vlsm-methode ; fond : cours-nat-pat) : vérificateur CONFORME au 1er passage (4 mineurs corrigés), CONFORME après Codex ; Codex : 2 constats A (A1 BLOQUANT « seul le port distingue » faux en ICMP, A2 test par mode), corrigés par le rédacteur ; aucune réécriture ; PR #48 ; pas de journal dans la PR
- **Exercices** `bts2/reseaux/05-nat-pat/exercices-nat-pat/index.qmd` (référence imitée : exercices-vlsm-entrainement) : 8 exercices, 1 h 30, corrigé ; vérificateur CONFORME au 1er passage (2 mineurs corrigés), CONFORME après Codex ; Codex : 4 constats A (A1 et A2 BLOQUANT sur la lecture des tables : `---` statique ou dynamique, PAT = plusieurs inside local ; A3 interfaces actives ; A4 sans objet, fiche en PR), corrigés par le rédacteur ; réécriture R1 gardée ; PR #49
- **TP 7** `bts2/reseaux/05-nat-pat/tp-nat-pat/index.qmd` (référence imitée : tp-acl ; inspiration : TP2_NAT_eleve de l'enseignant) : fil rouge du TP 6 + FAI (2911) + SW-EXT, SRV-EXT, PC-EXT ; liaison 198.51.100.0/30, bloc public 198.51.100.8/29, Internet 192.0.2.0/24 ; Loopback0 de FW supprimée, route par défaut vers le FAI, route Null0 du bloc public ; statique → dynamique (pool de 2) → PAT → pannes → recette → défi redirection ; Q1-Q27, C1-C18, T1-T13, sans corrigé
- Vérificateur TP 7 : À REPRENDRE (1 BLOQUANT : boucle FW–FAI sans route Null0 du bloc ; 9 à corriger), puis CONFORME ; CONFORME après Codex (1 précision sur INVITES-IN appliquée par le chef de projet)
- Codex TP 7 : 3 constats A (A1 BLOQUANT .2 hors du /29, A2 BLOQUANT INVITES-IN voit une destination publique, A3 compteurs du pool), corrigés par le rédacteur ; réécritures R1 et R2 gardées
- Relance Codex : non (aucune des trois)
- Pull request : #50
- Points à relire par l'enseignant : voir « À faire » ; rendu PDF (Quarto absent en local)

### 2026-10-25 — infra/codex-redacteur

- Demande de l'enseignant, précisée en deux temps : d'abord « Codex écrit, Claude relit », puis répartition par type : Codex rédige les cours (et, par défaut, fiches et exercices), Claude rédige les TP, Claude reste vérificateur et chef de projet
- `CLAUDE.md` : tableau des rôles, déroulé avec rédaction selon le type, relecture croisée, corrections par le rédacteur de la ressource ; si Codex est indisponible, on attend pour les cours
- `docs/redaction-codex.md` (nouveau) : consignes de rédaction et de correction pour Codex, méthode « premier principe, exemple concret, méthode »
- `docs/relecture-codex.md` renommé `docs/relecture.md`, commun aux deux relecteurs (mêmes critères, plafonds et interdits)
- `.claude/agents/relecteur.md` (nouveau) ; `redacteur` limité aux TP ; `verificateur` contrôle aussi la méthode des cours
- `.claude/settings.json` inchangé (non modifiable par un agent) : les commandes Codex gardent `-o .review/codex.md`, déjà autorisée
- Pull request : #47 (première version), puis #51 (répartition par type)

### 2026-10-25 — cours/bts2-cours-nat-pat

- Ressource : bts2/reseaux/05-nat-pat/cours-nat-pat/index.qmd (référence imitée : bts2/reseaux/04-acl/cours-acl ; fond : `cours_nat-pat.tex` de l'enseignant, diapositives de Reims pour contrôle seulement), plus l'index du chapitre 05 « 05 — Traduction d'adresses (NAT et PAT) »
- Vérificateur : À REPRENDRE (9 constats : adresse 203.0.113.10 non introduite, épuisement IPv4, accès entrant NAT dynamique, commandes à vérifier sous PT, pipe en tableau, lignes longues, lien Cisco retiré, C09, sigles), puis CONFORME
- Chef de projet : commande `static tcp … interface` remise sur une ligne (abréviation g0/1) au lieu d'être coupée
- Codex : 3 constats A (A1 BLOQUANT connexion entrante impossible généralisée à tout NAT ; A2 ping vers l'adresse privée attribué au simulateur ; A3 inside/outside présentés comme suffisants), corrigés par le rédacteur
- Réécritures gardées : R1 ; annulées : aucune
- Relance Codex : non
- Pull request : #46
- Points à relire par l'enseignant : voir « À faire » ; rendu PDF (Quarto absent en local)

### 2026-10-25 — cours/bts2-cours-vlsm-objectif et cours/bts2-cours-acl-usurpation

- Deux petites corrections, une branche et une PR chacune ; cette entrée de journal est portée par la seconde pour éviter un conflit
- cours-vlsm : description et objectif, « le plus petit préfixe » → « le plus petit bloc qui suffit (, donc son préfixe) »
- cours-acl : la source usurpée n'est détruite que hors du VLAN 30 ; un invité qui usurpe l'adresse d'un autre invité est traité comme lui ; phrase sur RSA reformulée (reprise de la réécriture laissée en attente)
- Vérificateur : CONFORME pour les deux (1 mineur corrigé sur l'ACL)
- Codex : aucun constat ; 1 réécriture gardée (ACL, phrase coupée en deux)
- Pull requests : #44 (VLSM), #45 (ACL)

### 2026-10-25 — cours/bts2-exercices-vlsm-2

- Ressource : bts2/reseaux/02-subnetting-vlsm/exercices-vlsm-approfondissement/index.qmd (référence imitée : exercices-subnetting-approfondissement ; fond : cours-vlsm et fiche-vlsm-methode)
- Série 2, 1 h 50 : parent /22 (172.18.4.0/22, /23 et /24), segment d'une adresse sur deux octets, site 10.20.32.0/20 avec 20 % de réserve, projet de configuration IOS à 4 erreurs (2911), pièges, site distant dans l'espace libre, défi (/21 suffit), corrigé complet
- Vérificateur : CONFORME au 1er passage (5 mineurs corrigés, dont la présentation de l'exercice 4) ; CONFORME après Codex
- Codex : 3 constats A (A1 BLOQUANT « masque trop court » au lieu de préfixe trop long, A2 réserve de croissance de l'agence non précisée, A3 série 1 introuvable, sans objet car en PR) ; A1 et A2 corrigés par le rédacteur
- Réécritures gardées : R1 ; annulées : aucune
- Relance Codex : non
- Fusion de `main` dans la branche (faite par l'enseignant, `git merge` étant bloqué par les permissions) pour intégrer la série 1 et éviter un conflit sur le journal
- Pull request : #43
- `draft: false` passé par l'enseignant sur la branche, commité dans la même PR
- Points à relire par l'enseignant : voir « À faire » ; rendu PDF (Quarto absent en local)

### 2026-10-24 — cours/bts2-exercices-vlsm-1

- Ressource : bts2/reseaux/02-subnetting-vlsm/exercices-vlsm-entrainement/index.qmd (référence imitée : exercices-subnetting-entrainement ; fond : cours-vlsm et fiche-vlsm-methode)
- Série 1, 1 h 40 : du besoin au préfixe, tri et total, plan guidé 192.168.50.0/24 (/25, /27, /28, /29, deux /30), alignement (8 cas), appartenance, plan à 4 erreurs (192.168.60.0/24), plan impossible (172.20.8.0/24), corrigé complet
- Vérificateur : CONFORME au 1er passage (6 mineurs corrigés, dont un doublon avec la Q3 du cours) ; CONFORME après Codex
- Codex : 2 constats A (À CORRIGER : « plus petit préfixe » ambigu, bornes erronées de l'exercice 6 non expliquées), corrigés par le rédacteur ; aucune réécriture
- Relance Codex : non
- Pull request : #42
- Points à relire par l'enseignant : contexte et topologie inventés ; rendu PDF (Quarto absent en local)

### 2026-10-24 — cours/bts2-vlsm-publier

- Ressources : bts2/reseaux/02-subnetting-vlsm/cours-vlsm/index.qmd et fiche-vlsm-methode/index.qmd
- Fait : `draft: false` sur les deux, par l'enseignant (commit, push et PR lancés par le chef de projet à sa demande)
- Vérificateur, Codex : sans objet (métadonnée de publication)
- Pull request : #41
- Points à relire par l'enseignant : les pages en ligne et leurs PDF ; le lien du TP 4 vers le cours VLSM

### 2026-10-24 — cours/bts2-fiche-vlsm

- Ressource : bts2/reseaux/02-subnetting-vlsm/fiche-vlsm-methode/index.qmd (référence imitée : fiche-subnetting-methode ; fond : cours-vlsm et beamer de l'enseignant)
- Fiche de 20 min : notions, mémo /30 à /22, démarche en 5 étapes (dimensionner, placer), exemple 172.16.0.0/24 (/26, /27, /28, deux /30), « À vous » (LAN de 100 postes en .128/25), erreurs fréquentes, piège d'alignement, grille en 5 points
- Vérificateur : CONFORME au 1er passage (pas du /24 incohérent avec la fiche sœur et 4 mineurs, corrigés) ; CONFORME après Codex
- Codex : 1 constat A (À CORRIGER : « plus petit préfixe » ambigu), corrigé par le rédacteur ; aucune réécriture
- Relance Codex : non
- Pull request : #40
- Points à relire par l'enseignant : rendu PDF (Quarto absent en local) ; même ambiguïté dans l'objectif du cours VLSM

### 2026-10-24 — cours/bts2-renumerotation-tp

- Ressources : tp-application-vlsm (TP 3 → TP 4, order 20 → 30, prérequis et introduction vers le cours VLSM), tp-ospf (TP 4 → TP 5), tp-acl (TP 5 → TP 6), renvois de cours-acl et cours-vlsm, 2 SVG
- Tâche transversale demandée par l'enseignant (dérogation à « une tâche = une ressource »)
- Vérificateur : À REPRENDRE au 1er passage (2 SVG oubliés, introduction trop affirmative), CONFORME au 2e
- Codex : 1 constat A (BLOQUANT de procédure : plusieurs ressources dans une branche `cours/`), couvert par la demande de l'enseignant ; aucune réécriture
- Relance Codex : non
- Pull request : #39
- Points à relire par l'enseignant : publier le cours VLSM avant ou avec cette PR (lien depuis le TP 4 publié) ; question des adresses libres du TP 4

### 2026-10-24 — cours/bts2-cours-vlsm

- Ressource : bts2/reseaux/02-subnetting-vlsm/cours-vlsm/index.qmd (référence imitée : beamer VLSM de l'enseignant, exercice 7 ; forme de cours-subnetting-vlsm), avec 2 SVG
- Cours de 2 h : méthode du beamer en 5 étapes, exemple guidé 192.168.10.0/24 (/25, /26, /27, deux /30), grille de vérification en 5 points, exercice 7 (10.6.0.0/15) avec corrigé du beamer
- Vérificateur : CONFORME au 1er passage (5 mineurs corrigés) ; CONFORME après Codex
- Codex : 2 constats A (À CORRIGER : alignement sans les octets suivants nuls, appartenance au réseau insuffisante), corrigés par le rédacteur ; 1 réécriture
- Réécritures gardées : R1 ; annulées : aucune
- Relance Codex : non (corrections de deux phrases)
- Pull request : #38
- Points à relire par l'enseignant : voir « À faire » ; rendu PDF (Quarto absent en local)

### 2026-10-24 — cours/bts2-tp-subnetting-dhcp-publier

- Ressource : bts2/reseaux/02-subnetting-vlsm/tp-subnetting-dhcp/index.qmd
- Fait : `draft: false`, par l'enseignant (commit, push et PR lancés par le chef de projet à sa demande)
- Vérificateur, Codex : sans objet (métadonnée de publication)
- Pull request : #37
- Points à relire par l'enseignant : la page en ligne et son PDF ; points Packet Tracer restant dans « À faire »

### 2026-10-24 — cours/bts2-tp-subnetting-dhcp

- Ressource : bts2/reseaux/02-subnetting-vlsm/tp-subnetting-dhcp/index.qmd (référence imitée : TP3_VLAN_DHCP_InterVLAN_eleve.pdf de l'enseignant, conventions de tp-acl), avec 4 SVG
- TP de 4 h, Lumitech : 192.168.10.0/24 en 4 /26 ; partie 0 plan (sans corrigé), 1 VLAN statique, 2 DHCP sur Server-PT, 3 inter-VLAN + relais (`giaddr`), 4 DHCP IOS sur R1 (VLAN 30), bonus diagnostic en 3 cas
- Vérificateur : À REPRENDRE au 1er passage (titre « TP 3 » en double, maintenu par décision de l'enseignant ; 9 mineurs, dont un cas du bonus faussé par le proxy ARP), CONFORME au 2e ; CONFORME après Codex
- Codex : 1 constat A (BLOQUANT, masque de pool faux dans l'encadré `giaddr`), corrigé par le rédacteur ; 2 réécritures
- Réécritures gardées : R1, R2 ; annulées : aucune
- Relance Codex : non (correction d'une phrase)
- Pull request : #36
- Points à relire par l'enseignant : sorties et libellés Packet Tracer non testés (voir « À faire »), donnée ajoutée au contexte (« aucun service ne dépassera 50 postes »), rendu PDF (Quarto absent en local)

### 2026-10-24 — cours/bts2-tp-acl

- Ressource : bts2/reseaux/04-acl/tp-acl/index.qmd (référence imitée : bts2/reseaux/03-routage-dynamique/tp-ospf), avec 1 SVG
- TP de 4 h sur le fil rouge : SSH, ACL standard + `access-class`, ACL étendue nommée pour les invités, numéros de séquence, panne OSPF provoquée sur FW, recette, bonus filtrage sans état ; Q1–Q26, C1–C18, aucun corrigé
- Vérificateur : À REPRENDRE au 1er passage (ligne corrective de la panne quasi donnée, et publiée dans le cours), CONFORME au 2e ; CONFORME après Codex
- Codex : 4 constats A (dont 2 BLOQUANT), 2 réécritures ; A2–A4 corrigés par le rédacteur ; A1 porte sur le cours ACL (hors diff), reporté dans « À faire »
- Réécritures gardées : R1 ; annulées : R2 (fichier hors du diff)
- Relance Codex : non (corrections ponctuelles)
- Pull request : #31
- Points à relire par l'enseignant : durée (4 h serrées), panne sur FW G0/1, `ipconfig /renew`, renumérotation à venir (TP 5 → TP 6)

### 2026-10-24 — cours/bts2-exercices-subnetting-2

- Ressource : bts2/reseaux/02-subnetting-vlsm/exercices-subnetting-approfondissement/index.qmd (référence imitée : exercices-subnetting-entrainement), 6 exercices hors /24 (/22, /20, /23, /21, /25) et un défi, avec corrigé, 1 h 50
- Vérificateur : CONFORME au 1er passage sous réserve de 6 constats (corrigé 6.6 contradictoire, gabarit 1.3 révélateur, phrase IOS, masque du plan, liaison /30 sortie de la plage du site, exercice 6 trop long) ; CONFORME après Codex (RFC 1918 complétée)
- Codex : 0 constat A, 1 réécriture
- Réécritures gardées : R1 ; annulées : aucune
- Relance Codex : non
- Pull request : #35
- Points à relire par l'enseignant : durée pour un groupe faible, refus par IOS des lignes du corrigé 4.2 (« en principe », non testé dans Packet Tracer)

### 2026-10-24 — cours/bts2-tp-ospf

- Ressource : bts2/reseaux/03-routage-dynamique/tp-ospf/index.qmd (référence imitée : bts2/reseaux/02-subnetting-vlsm/tp-application-vlsm), avec 1 SVG
- TP 4 de 4 h sur le fil rouge : liaison R1–FW ajoutée, router-id, interfaces passives, route par défaut diffusée, panne et convergence, coûts, bonus DR/BDR ; compte rendu (Q1–Q24, C1–C16), sans corrigé
- Commandes confirmées dans la référence de Packet Tracer 9.0.1 (2911, aide générale, minuteries, Fast Forward Time) ; `ping -t` écarté (non documenté)
- Vérificateur : CONFORME ; CONFORME après Codex
- Codex : 3 constats A (dont 1 BLOQUANT), 1 réécriture ; tous corrigés par le rédacteur
- Réécritures gardées : R1 ; annulées : aucune
- Relance Codex : non (corrections ponctuelles)
- Pull request : #29
- Points à relire par l'enseignant : rendu PDF, `O*E2` via Null0, messages `%OSPF-5-ADJCHG`, coût après `bandwidth 100000`, citation RFC 2328 §9.4

### 2026-10-24 — cours/bts2-cours-subnetting

- Ressource : bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm/index.qmd (même dossier, nouveau titre « Découper un réseau en sous-réseaux »), à la demande de l'enseignant ; méthode « par les bits » de son beamer VLSM
- VLSM retiré (section et exercice) ; exemples en classe C (192.168.1.0/24 en 4, puis /27 pour 25 postes) ; 5 exercices avec corrigé
- Vérificateur : CONFORME au 1er passage (4 À CORRIGER traités) ; CONFORME après Codex
- Codex : 1re passe faite sur un `main` local périmé (diff trop large, réécriture hors ressource annulée), relancée sur le bon diff : 2 constats A (À CORRIGER), 1 réécriture ; corrigés par le rédacteur
- Réécritures gardées : R1 ; annulées : R1 de la passe périmée (TP OSPF, hors diff)
- Relance Codex : sans objet (seule passe valide)
- Pull request : #32
- Points à relire par l'enseignant : la page publiée perd le VLSM jusqu'à la publication du cours VLSM ; TP 3 ; sources E4 des exercices 3 à 5 ; vocabulaire pas / taille de bloc

### 2026-10-24 — cours/bts2-fiche-vlan

- Ressource : bts2/reseaux/01-vlan-inter-vlan/fiche-vlan-inter-vlan/index.qmd (référence imitée : bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm), avec 1 SVG et l'index du nouveau chapitre 01
- Commandes 2960 et 3560 confirmées dans la référence de Packet Tracer ; `encapsulation dot1Q` du 2911 absente de toute référence de routeur (non documentée, à tester)
- Vérificateur : CONFORME après 2 passages (tableau des pannes faux au 1er) ; CONFORME après Codex
- Codex : 4 constats A (dont 1 BLOQUANT), 1 réécriture ; tous corrigés par le rédacteur
- Réécritures gardées : R1 ; annulées : aucune
- Relance Codex : non (précisions ponctuelles)
- Pull request : #27
- Points à relire par l'enseignant : longueur (≈ 4 pages), encadré 3560, `encapsulation dot1Q … native`, VLAN 99 natif et de gestion, URL NetAcad

### 2026-10-24 — cours/bts2-fiche-subnetting

- Ressource : bts2/reseaux/02-subnetting-vlsm/fiche-subnetting-methode/index.qmd (référence imitée : bts2/reseaux/01-vlan-inter-vlan/fiche-vlan-inter-vlan), résumé du cours de la PR #32
- Vérificateur : CONFORME au 1er passage (3 À CORRIGER : règle « diffusion + 1 » limitée au découpage égal, grille, longueur) ; CONFORME après Codex
- Codex : 2 constats A (À CORRIGER), 1 réécriture ; A1 (« cas classique », comme le beamer) et A2 (contrôle de faisabilité) corrigés ; le contrôle a été repris par le chef de projet (b + h ≤ bits hôtes de départ, et non « b ou h »)
- Réécritures gardées : R1 ; annulées : aucune
- Relance Codex : non (corrections ponctuelles)
- Pull request : #33
- Points à relire par l'enseignant : longueur (2,5 à 3 pages estimées), fusionner après la PR #32

### 2026-10-23 — cours/bts2-ospf

- Ressource : bts2/reseaux/03-routage-dynamique/cours-ospf/index.qmd (référence imitée : bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm), avec 3 SVG et l'index du nouveau chapitre 03
- Commandes IOS du cours confirmées dans la référence de Packet Tracer 9.0.1 (2911, IOS 15.1), ainsi que le module HWIC-2T ; sorties `show` reconstituées, non capturées
- Vérificateur : CONFORME au 1er passage (6 points À CORRIGER traités) ; CONFORME après chaque relecture Codex
- Codex (1re relecture) : 4 constats A (dont 1 BLOQUANT), 1 réécriture ; tous corrigés par le rédacteur, lien Cisco Design Guide supprimé
- Codex (relance) : 4 constats A (dont 1 BLOQUANT), 1 réécriture ; tous corrigés par le rédacteur
- Réécritures gardées : R1 (1re), R1 (relance) ; annulées : aucune
- Relance Codex : oui (correction de fond sur la distance administrative et la métrique)
- Pull request : #26
- Points à relire par l'enseignant : rendu PDF, sorties `show` à confirmer dans Packet Tracer, rôles DR/BDR dépendant de l'ordre de démarrage

### 2026-10-24 — cours/bts2-acl

- Ressource : bts2/reseaux/04-acl/cours-acl/index.qmd (référence imitée : bts2/reseaux/03-routage-dynamique/cours-ospf), avec 3 SVG et l'index du nouveau chapitre 04
- Plan contrôlé par rapport au référentiel (C06, C09, C10) à la demande de l'enseignant ; SSH préféré à Telnet (SSH au niveau 4 en C09)
- Commandes confirmées dans `CLI_routerIOS15.htm` (ACL numérotées et nommées, opérateurs de port, types ICMP) ; noms de ports et `established` non documentés, donc non utilisés
- Vérificateur : CONFORME au 1er passage (6 À CORRIGER traités) ; CONFORME après chaque relecture Codex
- Codex (1re relecture) : 4 constats A (dont 2 BLOQUANT), 1 réécriture ; tous corrigés par le rédacteur
- Codex (relance) : 4 constats A (dont 2 BLOQUANT), 1 réécriture ; A1 (lien vers le TP 4) refusé, la cible arrive avec la PR du TP OSPF ; les autres corrigés
- Réécritures gardées : R1 (1re, déplacée et condensée), R1 (relance) ; annulées : aucune
- Relance Codex : oui (correction de fond sur la ligne DHCP)
- Pull request : #30
- Points à relire par l'enseignant : ordre de fusion (PR du TP OSPF d'abord), sorties `show` reconstituées, lignes DHCP du corrigé de l'exercice 3, rendu PDF

### 2026-10-24 — cours/bts2-exercices-subnetting-1

- Ressource : bts2/reseaux/02-subnetting-vlsm/exercices-subnetting-entrainement/index.qmd (gabarit exercices, vocabulaire du cours de la PR #32 et de la fiche de la PR #33), 7 exercices guidés en /24 avec corrigé, 1 h 40
- Vérificateur : CONFORME au 1er passage (6 À CORRIGER : contradiction énoncé, réponses visibles dans le sujet, durée, tableaux trop larges, question orientée, phrase finale) ; CONFORME après Codex
- Codex : 3 constats A (À CORRIGER), 1 réécriture ; A2 et A3 corrigés ; A1 (lien vers la fiche) refusé, la cible arrive avec la PR #33
- Réécritures gardées : R1 ; annulées : aucune
- Relance Codex : non (corrections ponctuelles)
- Pull request : #34
- Points à relire par l'enseignant : ordre de fusion (#32, #33, puis celle-ci), largeur des tableaux à remplir dans le PDF, durée

### 2026-10-24 — cours/bts1-retrait-demos

- Fait : suppression, à la demande de l'enseignant, des ressources de démonstration `bts1/reseaux/02-adressage-ip/cours-exemple` et `bts1/reseaux/04-couche-liaison/tp-exemple` ; aucun script, test ni workflow n'en dépendait
- Index du chapitre `02-adressage-ip` conservé (chapitre désormais vide)
- Vérificateur, Codex : sans objet (suppression)
- Pull request : #28
- Points à relire par l'enseignant : garder ou retirer le chapitre 02 vide ; `Architecture.txt` mentionne encore les deux dossiers

### 2026-10-23 — cours/bts1-tcp-udp-publier

- Ressource : bts1/reseaux/05-couche-transport/cours-tcp-udp/index.qmd
- Fait : `draft: false`, par l'enseignant (commit, push et PR lancés par lui)
- Vérificateur, Codex : sans objet (métadonnée de publication)
- Pull request : #24
- Points à relire par l'enseignant : la page en ligne (tableaux larges, exercice 6, légende de la poignée de main)

### 2026-10-23 — infra/gitignore-zone-identifier

- Ressource : aucune (`.gitignore`)
- Fait : `*:Zone.Identifier` ignoré ; ces métadonnées Windows apparaissent sous WSL pour tout fichier téléchargé, et leur nom (avec `:`) casserait les clones sous Windows
- `ancres-memoire.patch` non versionné : identique au commit 9bd9445, déjà dans `main` (PR #19 et #20)
- Vérificateur, Codex : sans objet
- Pull request : #23
- Points à relire par l'enseignant : aucun

### 2026-10-23 — cours/bts1-tcp-udp-relecture

- Ressource : bts1/reseaux/05-couche-transport/cours-tcp-udp/index.qmd et img/poignee-de-main.svg
- Fait : « aléatoires » remplacé par « difficiles à prédire » (encadré Wireshark, légende du SVG), pour s'aligner sur l'encadré des numéros initiaux, à la demande de l'enseignant
- Vérificateur : CONFORME en 1 passage
- Codex : sans objet (changement de formulation sur deux lignes)
- Pull request : #22
- Points à relire par l'enseignant : aucun en dehors du PDF du cours

### 2026-10-23 — cours/bts1-tcp-udp

- Ressource : bts1/reseaux/05-couche-transport/cours-tcp-udp/index.qmd (référence imitée : bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm), avec 4 SVG et l'index du nouveau chapitre 05
- Vérificateur : CONFORME après 2 passages (6 constats de rédaction au 1er) ; CONFORME après chaque relecture Codex
- Codex (1re relecture) : 6 constats A (dont 4 BLOQUANT), aucune réécriture ; tous corrigés par le rédacteur
- Codex (relance) : 3 constats A (dont 1 BLOQUANT), 1 réécriture ; tous corrigés par le rédacteur
- Réécritures gardées : R1 (relance) ; annulées : aucune
- Relance Codex : oui (corrections de fond : règle de l'ack, fiabilité, numéros initiaux)
- Pull request : #<numéro>
- Points à relire par l'enseignant : rendu PDF (Quarto absent en local), encadré des numéros initiaux (simplification de la RFC 9293), sortie `ss -tuln` reconstituée, domaine fictif `intranet.lycee.lan`, « aléatoires » restant à deux endroits

### 2026-10-23 — infra/ancres-memoire

- Ressource : aucune (orchestration)
- Fait : règles `deny` sur les ancres dans `.claude/settings.json` ; section
  « Mémoire de session » et interdit sur les ancres dans `CLAUDE.md` ; délai
  de 10 min pour Codex ; section « État actuel » dans ce journal ;
  `deny` étendu à `scripts/commun.py` (importé par les deux vérificateurs)
  et à `.claude/settings.json` (un agent ne lève pas ses propres interdits)
- Vérificateur, Codex : sans objet
- Points à relire par l'enseignant : le `deny` ne couvre que les outils
  d'édition, pas le shell ni Codex ; garde-fou côté PR (CODEOWNERS ou
  contrôle CI des chemins) laissé à votre décision
- Pull request : #20

### 2026-10-23 — cours/bts2-subnetting-format

- Ressource : bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm/index.qmd
- Cause : bloc `format: vintage-typst` recopié de cours-dhcp ; une page qui déclare `format:` ne produit que les formats listés, d'où l'absence du HTML et l'échec de la publication après la PR #17
- Correctif : suppression du bloc ; le cours hérite des formats du projet (html, vintage-pdf), comme le TP 3
- Vérificateur, Codex : sans objet (métadonnées de format seulement)
- Pull request : #18
- Points à relire par l'enseignant : cours-dhcp et cours-arp (brouillons) portent le même bloc et auront le même problème à leur publication

### 2026-10-23 — cours/bts2-subnetting

- Ressource : bts2/reseaux/02-subnetting-vlsm/cours-subnetting-vlsm/index.qmd (référence imitée : bts1/reseaux/06-services-reseau/cours-dhcp)
- Supprimé à la demande de l'enseignant : cours-pourquoi-30 ; prérequis du TP 3 renommé
- Sources : sujets E4 BTS SN IR 2023 et 2024, BTS CIEL IR 2026 (miroirs, Eduscol inaccessible) ; référentiel non consulté
- Vérificateur : CONFORME après 2 passages (octet significatif mal défini au 1er) ; CONFORME après Codex
- Codex : 5 constats A (dont 1 BLOQUANT), 3 réécritures appliquées
- Réécritures gardées : R1, R2, R3 ; constats A1, A2, A3 corrigés, A5 en partie ; A4 (/31) refusé (hors périmètre)
- Relance Codex : non (corrections de forme)
- Pull request : #16
- Points à relire par l'enseignant : rendu PDF (Quarto absent en local), mentions des sujets E4, absence du sujet 2025 et du référentiel

### 2026-10-23 — infra/ci-latex

- Ressource : aucune (CI : .github/workflows/verifier.yml et publier.yml)
- Cause : les PDF passent par lualatex depuis la PR #14, mais les runners n'avaient pas de TeX ; vérification de la PR #14 et publications #12 et #14 en échec
- Correctif : installation de TeX Live par apt, contrôle kpsewhich des fichiers requis
- Vérificateur, Codex : sans objet (infrastructure)
- Pull request : #62
- Points à relire par l'enseignant : liste des paquets TeX Live (non testée en local, la CI de la PR fait foi)

### 2026-11-19 — cours/bts1-reseaux-tp-creation-lan

- Demande de l'enseignant : TP « Création LAN » (PDF `TP2_(Création LAN)`)
  à découper en trois sous-TP, « ne modifie pas le contenu », « publie les
  trois TP découpés et supprime l'ancien ». Le vérificateur a trouvé un
  TP2 déjà publié (`02-adressage-ip/tp-creation-lan`) : doublon, supprimé
  à la demande de l'enseignant.
- Ressources : `bts1/reseaux/01-introduction/tp-creation-lan-{1,2,3}/index.qmd`
  (référence imitée : `tp-reseau-domestique`), rédigées par le sous-agent
  `redacteur`. Parties : 1 (sections 1 à 5), 2 (6 et 7), 3 (8 et cahier des
  charges), numérotation des questions recommencée à 1.
- Vérificateur : CONFORME après 2 passages (1er passage À REPRENDRE :
  chevrons `>>>>` déformés au PDF, noms de postes, texte alternatif).
- Codex (relecture, sans réécriture) : 9 constats A (dont 4 BLOQUANT) ;
  corrigés : A2 (câble commutateur–concentrateur à retirer avant le
  routeur), A3 (chemin Desktop > IP Configuration) ; A9 levé (suppression
  demandée). Non modifiés, à l'enseignant : A1 (la tablette reste en DHCP
  alors que le point d'accès ne distribue pas d'adresses), A7 (WRT300N et
  « un seul routeur »), A4, A5, A6, A8 (nuances).
- Relance Codex : non.
- Pull request : voir la branche.
- Points à relire par l'enseignant : tableau d'adresses de la partie 1
  (PC2 à PC6, PC7, PC8, ajoutées), durées A/B de la partie 3, référence
  `PT-HOST-MM-1CFE` (probable coquille pour `NM`), modèle de routeur
  « 2941 », corrigé des questions 10 et 11 de la partie 2 (retiré de
  l'énoncé, non récrit ailleurs), tablette en DHCP.

### 2026-12-01 — cours/bts2-vlan-animation

- Demande de l'enseignant : `/animation-cours` sur les VLAN pour BTS2, après
  scission du chapitre 01 en deux sous-sections ; plan accepté (« OK A »).
- Ressource : bts2/reseaux/01-vlan-inter-vlan/cours-vlan-anime (référence
  imitée : cours-vlan), écrite par Claude avec la compétence d'animation (et
  non par Codex), donc relue par Codex.
- Index du chapitre : trois listes par nom de dossier.
- Vérificateur : À REPRENDRE (plan du gabarit, PDF incomplet), puis CONFORME.
- Codex : 2 constats, 0 réécriture. A1 (index modifié) refusé : demandé par
  l'enseignant. A2 (aucune source) corrigé.
- Points à relire par l'enseignant : comportement par défaut de Gi0/1 et
  sortie `show interfaces trunk` dans Packet Tracer.

### 2026-12-01 — cours/bts2-vlan-animation-principes

- Remarques de l'enseignant après la PR #131 : « je ne vois pas tous les
  ports du switch » et « le cours n'est pas first principle » ; puis « ok
  publie sur site ».
- Animation (26 écrans) et version écrite : besoin des VLAN (diffusions, IP
  qui ne protège pas, un commutateur par groupe), puis besoin du trunk et de
  l'étiquette ; 24 ports Fa et 2 ports Gi dessinés, schéma SVG refait.
- Signalement (vérificateur, ancien protocole, avant la mise à jour de
  CLAUDE.md) : PDF sans présentation des postes ni du domaine de diffusion,
  ordre besoin/solution, ports du VLAN 1 ; corrigés par Claude, auteur de
  la ressource. Pas de second tour.
- Publication : différée à la fusion de cette reprise.

### 2026-12-01 — cours/bts2-vlan-anime-publier

- Demande de l'enseignant : « oui, prépare la PR de publication de
  cours-vlan-anime », après la fusion de la PR #132.
- `cours-vlan-anime` : `draft: false` ; aucune autre ressource modifiée.
- Contrôles : `verifier_sources.py` 0 erreur ; `quarto render` de la
  ressource sans erreur ; `verifier_site.py` OK pour sa page HTML et son PDF
  (3 pages). Les autres erreurs du contrôle viennent du rendu local partiel.
- Les trois liens de fin de page (cours VLAN, TP 1, routage inter-VLAN)
  s'affichent en texte simple tant que ces ressources sont en brouillon.

### 2026-12-02 — infra/bts1-reorganisation

- Demande de l'enseignant : « réorganise la section bts1, met HTTP en 05,
  puis TCP/IP et ainsi de suite », séparation TP et cours visible. Choix :
  « rendre le TP HTTP autonome » et « réorganiser sans toucher » aux PR #105
  à #109.
- Dossiers renommés avec `aliases` ; pages de chapitre et pages BTS1 /
  Réseaux avec deux listes. Prérequis DHCP retiré du diaporama HTTP.
- TP HTTP, DHCP et DNS ajustés par le sous-agent `redacteur`. Signalement
  unique : nom de fichier qui écrasait la maquette (`tp-http.pkt`) et
  commutateur 2960 imposé dans le TP HTTP ; tous deux traités.
- Contrôles : `verifier_sources.py` 0 erreur, `quarto render` complet,
  `verifier_site.py` 0 erreur, 20 tests OK. Rien essayé dans Packet Tracer.

### 2026-12-02 — cours/bts1-http-anime

- Demande de l'enseignant : « dans la section bts1/HTTP mets le cours animé
  de bts2 » ; plan validé. Branche partie de `infra/bts1-reorganisation`.
- `bts1/reseaux/05-http/cours-http-anime` : copie de `cours-http` (BTS2),
  sur-titre « BTS CIEL 1 », `resources: fichiers/` ajouté, `draft: true`.
  Texte non réécrit, Codex non lancé.
- Contrôles : `verifier_sources.py` et `verifier_site.py` 0 erreur, rendu
  HTML et PDF (2 pages), première étape de l'animation jouée sans erreur.

### 2026-12-03 — cours/bts2-uml-diagramme-classe

- Demande de l'enseignant (2026-12-02) : section UML en BTS2, animation du
  diagramme de classes d'après `4-Diagramme de classeVF.odp`. Le domaine
  `uml` manquant au schéma, l'enseignant a choisi le 2026-12-03 de ranger
  l'UML dans `bts2/programmation/` ; plan validé.
- `scripts/nouveau.py` a créé `cours-cours-diagramme-classe-anime` (préfixe
  de type doublé) : dossier renommé à la main. Index du domaine et des
  chapitres 01 à 03 créés et titres corrigés (chapitres 01 et 03 vides :
  avertissement de liste vide au rendu, attendu).
- Animation recopiée de `.review/uml-diagramme-classe/` (37 étapes, police
  Nunito et licence OFL). Page rédigée par Codex (`draft: true`), deux SVG
  (`voiture.svg`, `relations.svg`).
- Signalement unique (10 constats) : accès de Garage, signatures
  incomplètes, méthode abstraite, membre de classe, méthode de traduction
  UML → Python, OCL, question 5 redondante, espaces insécables, étiquettes
  et hauteur des SVG ; tous traités. Contrôle du PDF en échec ensuite
  (`─ ◇ ▶` imprimés en blanc dans le code) : renvoyé à Codex, traité en
  ASCII.
- Contrôles : `verifier_sources.py` 0 erreur ; rendu `-M draft:false` de la
  ressource et des index sans erreur ; HTML, PDF (5 pages) et animation
  présents dans `_site/`. `verifier_site.py` ignore la ressource (brouillon).

### 2026-12-03 — cours/bts2-uml-diagramme-classe-publier

- Autorisation de l'enseignant, après fusion de la PR #146 : « mets en
  ligne ».
- `cours-diagramme-classe-anime` : `draft: false` ; aucune autre ressource
  modifiée.
- Contrôles : `quarto render` de la ressource et des index sans erreur ;
  `verifier_site.py` OK pour sa page HTML et son PDF (5 pages). Les autres
  erreurs du contrôle viennent du rendu local partiel.
