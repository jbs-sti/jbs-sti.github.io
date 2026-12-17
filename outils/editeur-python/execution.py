"""Exécution du programme de l'élève dans Pyodide (chargé par executeur.js).

Un navigateur ne peut pas mettre Python en pause pendant input(). Quand une
saisie manque, le programme est donc arrêté ; une fois la réponse donnée, il
est rejoué depuis le début, en silence, avec toutes les réponses déjà données.
Le hasard est identique d'un passage à l'autre (même graine).
"""
import ast
import builtins
import io
import json
import linecache
import os
import random
import shutil
import sys
import time
import traceback
import types

NOM = 'programme.py'
DOSSIER = '/tmp/travail'
LIMITE = 100_000  # caractères affichés avant l'arrêt
vraie_pause = time.sleep


class Arret(BaseException):
    """Arrête le programme : saisie attendue ou affichage sans fin."""


class Sortie(io.TextIOBase):
    def __init__(self, sortir, flux):
        self.sortir, self.flux = sortir, flux

    def writable(self):
        return True

    def write(self, texte):
        if not isinstance(texte, str):
            raise TypeError(f'write() argument must be str, not {type(texte).__name__}')
        self.sortir(texte, self.flux)
        return len(texte)


class Entree(io.TextIOBase):
    def __init__(self, saisir):
        self.saisir = saisir

    def readable(self):
        return True

    def readline(self, taille=-1):
        return self.saisir('') + '\n'


def nettoyer(trace):
    """Ne garder que les lignes du programme de l'élève."""
    while trace is not None:
        trace.stack = traceback.StackSummary.from_list(
            [cadre for cadre in trace.stack if cadre.filename == NOM])
        if trace.__cause__ is not None:
            nettoyer(trace.__cause__)
        trace = trace.__context__


def decrire(erreur):
    trace = traceback.TracebackException.from_exception(erreur)
    nettoyer(trace)
    ligne = trace.stack[-1].lineno if trace.stack else None
    if isinstance(erreur, SyntaxError) and erreur.filename == NOM:
        ligne = erreur.lineno
    message = erreur.msg if isinstance(erreur, SyntaxError) else str(erreur)
    return {'type': type(erreur).__name__, 'message': message, 'ligne': ligne,
            'trace': ''.join(trace.format())}


def executer(code, reponses, graine, ecrire=None, vider=None):
    """Exécuter le programme. Sans `ecrire`, l'affichage est renvoyé (tests)."""
    reponses = list(reponses)
    test = ecrire is None
    affiche = []
    lues = 0
    taille = 0
    muet = not test and bool(reponses)
    arret = None
    invite_en_attente = ''

    def couper(cadre, evenement, argument):
        # Une exception levée ici désactive la trace : n'agir que sur une
        # nouvelle ligne, pas pendant la propagation d'Arret lui-même.
        if evenement == 'line':
            raise Arret
        return couper

    def arreter(raison):
        # « except: » peut intercepter Arret : la trace le relance à la ligne
        # suivante du programme.
        nonlocal arret
        arret = arret or raison
        sys.settrace(lambda cadre, *_: couper if cadre.f_code.co_filename == NOM else None)
        cadre = sys._getframe()
        while cadre:
            if cadre.f_code.co_filename == NOM:
                cadre.f_trace = couper
            cadre = cadre.f_back
        raise Arret

    def sortir(texte, flux):
        nonlocal taille
        if arret:
            arreter(arret)
        if muet:
            return
        taille += len(texte)
        if taille > LIMITE:
            arreter('affichage')
        if test:
            affiche.append(texte)
        else:
            ecrire(texte, flux)

    def saisir(invite='', /):
        nonlocal lues, muet, invite_en_attente
        if arret:
            arreter(arret)
        invite = str(invite)
        if not test:
            sortir(invite, 'sortie')
        if lues == len(reponses):
            invite_en_attente = invite
            arreter('saisie')
        reponse = reponses[lues]
        lues += 1
        if lues == len(reponses):
            muet = False
        return reponse

    def pause(duree, /):
        if muet or test:
            if duree < 0:
                raise ValueError('sleep length must be non-negative')
            return
        if vider:
            vider()
        vraie_pause(duree)

    os.chdir('/')  # Pyodide refuse de supprimer le dossier courant
    shutil.rmtree(DOSSIER, ignore_errors=True)
    os.makedirs(DOSSIER)
    os.chdir(DOSSIER)
    linecache.cache[NOM] = (len(code), None, [l + '\n' for l in code.split('\n')], NOM)
    module = types.ModuleType('__main__')
    anciens = sys.stdout, sys.stderr, sys.stdin, builtins.input, sys.modules.get('__main__')
    sys.stdout, sys.stderr = Sortie(sortir, 'sortie'), Sortie(sortir, 'erreur')
    sys.stdin = Entree(saisir)
    builtins.input = saisir
    builtins.exit = builtins.quit = sys.exit
    sys.modules['__main__'] = module
    time.sleep = pause
    random.seed(graine)
    resultat = {'etat': 'fin', 'erreur': None}
    arbre = None
    try:
        arbre = ast.parse(code, NOM)
        exec(compile(code, NOM, 'exec'), module.__dict__)
    except Arret:
        pass
    except SystemExit as fin:
        if isinstance(fin.code, str) and not arret:
            try:
                sortir(fin.code + '\n', 'erreur')
            except Arret:
                pass
    except BaseException as erreur:
        if not arret:
            resultat = {'etat': 'erreur', 'erreur': decrire(erreur)}
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr, sys.stdin, builtins.input = anciens[:4]
        sys.modules['__main__'] = anciens[4]
        time.sleep = vraie_pause
    if arret:
        resultat = {'etat': arret, 'erreur': None}
    resultat['invite'] = invite_en_attente
    if test:
        noeuds = list(ast.walk(arbre)) if arbre else []
        resultat.update(
            sortie=''.join(affiche), lues=lues,
            structures=sorted({type(n).__name__ for n in noeuds}),
            affichages=sum(isinstance(n, ast.Call) and isinstance(n.func, ast.Name)
                           and n.func.id == 'print' for n in noeuds),
            variables={nom: str(v) for nom, v in module.__dict__.items()
                       if type(v) in (str, int, float, bool) and not nom.startswith('__') and len(str(v)) < 500})
    return json.dumps(resultat)
