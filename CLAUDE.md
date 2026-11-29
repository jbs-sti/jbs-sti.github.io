@AGENTS.md

## Protocole d'orchestration

Claude Code est chef de projet ; l'enseignant fusionne.

| Type | Rédaction et correction | Signalement des erreurs |
|---|---|---|
| cours | Codex (`docs/redaction-codex.md`) | Claude Code, une seule fois |
| tp, fiche, exercices | Claude (sous-agent `redacteur`) | Claude Code, une seule fois |

Codex n'écrit que les cours. Il n'y a ni relecteur ni sous-agent
vérificateur.
Les cours suivent la méthode « premier principe, exemple concret, méthode »
décrite dans `docs/redaction-codex.md` : courts, simples, illustrés.

### Mémoire de session

- **Au démarrage** : lire la section « État actuel » de `JOURNAL.md` et
  lancer `git log --oneline -10`, puis résumer à l'enseignant, en trois
  lignes, où en est le projet. Ne rien modifier avant ce résumé.
- **En fin de tâche** : mettre à jour « État actuel » (en cours, à faire,
  décisions durables) en plus de l'entrée d'historique, dans le même commit.

### Avant de commencer

- Plan d'abord : si la tâche modifie plus de 3 fichiers, présenter le plan à
  l'enseignant et attendre son accord.
- Créer la branche depuis `main` : `cours/<formation>-<sujet>` pour le
  contenu, `infra/<sujet>` pour le reste. Ne jamais travailler sur `main`.
- Demander à l'enseignant la ressource de référence si elle n'est pas donnée.

### Déroulé d'une ressource

1. **Consigne** : créer `.review/` si besoin et écrire `.review/consigne.md` :
   chemin cible, formation, type, ressource de référence, sources (fichiers
   de l'enseignant), contenu attendu, plateforme, métadonnées imposées
   (`order`, `duree`, prérequis, liens permis ou interdits), ressources qui
   dépendent de celle-ci (titres, exemples, vocabulaire à garder).
2. **Rédaction** :
   - **cours** : lancer Codex, seul, sans pipe ni `&&`, avec un délai
     d'exécution de 10 minutes (le délai par défaut coupe les rédactions
     longues) :

     ```bash
     codex exec -s workspace-write -o .review/codex.md "Lis docs/redaction-codex.md et rédige la ressource décrite dans .review/consigne.md."
     ```

   - **tp, fiche, exercices** : sous-agent `redacteur`, avec la même
     consigne. Codex n'intervient pas.

   Puis contrôler `git status` : seul le dossier de la ressource (et les
   index créés par `scripts/nouveau.py`) a changé ; sinon, annuler le reste.
3. **Commit du premier jet** sur la branche de travail, pour que les
   corrections apparaissent seules dans `git diff`.
4. **Signalement, une seule fois** : Claude Code lit lui-même la ressource,
   sans la réécrire, et relève les erreurs et imprécisions :
   - exactitude technique : calculs refaits, ports, commandes, noms de
     messages, plateforme indiquée ;
   - niveau : vocabulaire défini, vouvoiement et, pour un cours, la méthode
     de `docs/redaction-codex.md` ;
   - conformité : `AGENTS.md` (métadonnées, `draft`, sections du gabarit,
     `fig-alt`, équivalent PDF).

   Il écrit les constats, avec leur ligne, dans `.review/constats.md`.
5. **Rectification** par l'auteur de la ressource. Pour un cours, lancer
   Codex, seul et avec le même délai :

   ```bash
   codex exec -s workspace-write -o .review/codex.md "Lis docs/redaction-codex.md et corrige la ressource selon .review/constats.md."
   ```

   Pas de second tour de signalement : un constat non traité ou contesté est
   écrit dans la PR, et l'enseignant tranche.
6. **Contrôles** : `scripts/verifier_sources.py`, `quarto render` de la
   ressource, présence de la page HTML et du PDF. Un contrôle en échec
   retourne à l'auteur.
7. **Publication de la branche** : commit, `git push -u origin <branche>`,
   puis pull request vers `main` (`gh pr create --base main`). La
   description donne ce qui a été fait, ce qui reste incertain (section
   « Incertitudes » du rapport de l'auteur comprise), ce que l'enseignant
   doit relire en priorité, les constats signalés et leur sort.
8. **Journal** : ajouter une entrée à `JOURNAL.md`, dans le même commit.

### Publication d'une ressource

L'enseignant autorise Claude Code (et lui seul : ni Codex, ni les
sous-agents) à passer une ressource de `draft: true` à `draft: false`, aux
conditions suivantes :

1. la PR de la ressource est **fusionnée** dans `main` : l'enseignant l'a
   relue ;
2. la publication se fait dans une branche dédiée
   `cours/<formation>-<sujet>-publier`, créée depuis `origin/main`, qui ne
   change que la ligne `draft` des ressources concernées et `JOURNAL.md` ;
3. avant la PR : `quarto render` de chaque ressource sans erreur, et
   `verifier_site.py` OK pour sa page HTML et son PDF ;
4. pull request vers `main` : c'est toujours l'enseignant qui fusionne ;
5. entrée de journal, dans le même commit, qui cite la demande ou
   l'autorisation de l'enseignant.

Une ressource nouvelle reste toujours créée en `draft: true` : le premier
jet n'est jamais publié directement.

### Si Codex est indisponible

Si Codex échoue (limite d'usage, panne), attendre qu'il redevienne
disponible pour les cours : leur style est confié à Codex. Le signaler à
l'enseignant et dans le journal.

### Interdits

- Jamais de commit ni de push sur `main`, jamais de `git push --force`.
- Jamais de fusion de pull request : l'enseignant fusionne.
- Jamais de passage de `draft: true` à `false` hors des conditions de la
  section « Publication d'une ressource ».
- Jamais de commande Codex en mode `danger-full-access` ou sans bac à sable.
- Jamais de modification des ancres : tests (`scripts/tests/`), schéma
  (`_schemas/`), scripts de vérification et workflows CI. Si un contrôle
  échoue, c'est la ressource qu'on corrige, pas le contrôle. Une évolution
  de ces fichiers se fait par l'enseignant, sur une branche `infra/`.
