"""Recalculer « Précédent / Suivant » sans les brouillons, après le rendu.

Quarto retire les brouillons du menu latéral, mais pas de ces liens, qui
mènent alors à une page blanche. Le menu rendu donne le bon ordre : chaque
page reçoit pour voisins ceux qu'elle a dans ce menu.
Lancé par Quarto (`post-render` dans `_quarto.yml`), sans dépendance.
"""
import html
import os
from pathlib import Path
import posixpath
import re

MENU = re.compile(r'<a href="([^"]+)" class="sidebar-item-text sidebar-link[^"]*">\s*'
                  r'<span class="menu-text">(.*?)</span>', re.S)
NAV = re.compile(r'<nav class="page-navigation">.*?</nav>', re.S)
REL = re.compile(r'<link href="[^"]*" rel="(?:prev|next)">\n?')


def bloc(sens, lien):
    """Un des deux côtés de la navigation, vide s'il n'y a pas de voisin."""
    if lien is None:
        return f'  <div class="nav-page nav-page-{sens}">\n  </div>\n'
    href, texte = lien
    label = html.escape(html.unescape(re.sub(r'<[^>]+>', '', texte)))
    libelle = f'<span class="nav-page-text">{texte}</span>'
    if sens == 'previous':
        contenu = f'<i class="bi bi-arrow-left-short"></i> {libelle}'
    else:
        contenu = f'{libelle} <i class="bi bi-arrow-right-short"></i>'
    return (f'  <div class="nav-page nav-page-{sens}">\n'
            f'      <a href="{href}" class="pagination-link" aria-label="{label}">\n'
            f'        {contenu}\n      </a>\n  </div>\n')


def corriger(texte, page):
    """Renvoyer la page corrigée ; `page` est son chemin depuis la racine du site."""
    if not NAV.search(texte):
        return texte
    menu = {}
    for href, titre in MENU.findall(texte):
        cible = posixpath.normpath(posixpath.join(posixpath.dirname(page), href))
        menu.setdefault(cible, (href, titre))
    if page not in menu:
        return texte
    ordre = list(menu)
    rang = ordre.index(page)
    avant = menu[ordre[rang - 1]] if rang > 0 else None
    apres = menu[ordre[rang + 1]] if rang + 1 < len(ordre) else None
    nav = ('<nav class="page-navigation">\n' + bloc('previous', avant)
           + bloc('next', apres) + '</nav>')
    texte = NAV.sub(lambda _: nav, texte, count=1)
    entete, fin, corps = texte.partition('</head>')
    entete = REL.sub('', entete)
    for lien, rel in ((apres, 'next'), (avant, 'prev')):
        if lien:
            entete += f'<link href="{lien[0]}" rel="{rel}">\n'
    return entete + fin + corps


def main():
    site = Path(os.environ.get('QUARTO_PROJECT_OUTPUT_DIR', '_site'))
    corrigees = 0
    for fichier in sorted(site.rglob('index.html')):
        texte = fichier.read_text(encoding='utf-8')
        nouveau = corriger(texte, fichier.relative_to(site).as_posix())
        if nouveau != texte:
            fichier.write_text(nouveau, encoding='utf-8')
            corrigees += 1
    print(f'Navigation : {corrigees} page(s) mise(s) à jour.')


if __name__ == '__main__':
    main()
