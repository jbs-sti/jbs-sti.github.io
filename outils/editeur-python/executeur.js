/* Processus séparé (Web Worker) où tourne Python : la page reste utilisable
 * pendant l'exécution, et une boucle sans fin s'arrête en le supprimant. */
import { loadPyodide } from './pyodide-314.0.8/pyodide.mjs';

let executer;
const attente = [];

self.onmessage = e => (executer ? traiter(e.data) : attente.push(e.data));

function traiter({ type, id, code, reponses, graine, tests }) {
  if (type === 'tester') {
    const resultats = tests.map(entrees => JSON.parse(appeler(code, entrees, 1)));
    self.postMessage({ type: 'tests', id, resultats });
    return;
  }
  // Les premiers affichages partent tout de suite, les suivants par paquets.
  let tampon = [];
  let dernier = performance.now();
  let envois = 0;
  const vider = () => {
    if (tampon.length) self.postMessage({ type: 'sortie', id, morceaux: tampon });
    tampon = [];
    dernier = performance.now();
  };
  const ecrire = (texte, flux) => {
    // Regrouper : la console recalcule sa mise en page à chaque morceau.
    const fin = tampon[tampon.length - 1];
    if (fin && fin[1] === flux) fin[0] += texte;
    else tampon.push([texte, flux]);
    if (envois++ < 200 || performance.now() - dernier > 40) vider();
  };
  const resultat = JSON.parse(appeler(code, reponses, graine, ecrire, vider));
  vider();
  self.postMessage({ type: 'fin', id, ...resultat });
}

function appeler(code, reponses, ...reste) {
  const liste = python.toPy(reponses);
  try {
    return executer(code, liste, ...reste);
  } finally {
    liste.destroy();
  }
}

let python;
try {
  const [p, source] = await Promise.all([
    loadPyodide({ indexURL: new URL('./pyodide-314.0.8/', import.meta.url).href }),
    fetch(new URL('./execution.py', import.meta.url)).then(r => {
      if (!r.ok) throw new Error(`execution.py : ${r.status}`);
      return r.text();
    })
  ]);
  python = p;
  const espace = python.toPy({ __name__: 'execution' });
  python.runPython(source, { globals: espace });
  executer = espace.get('executer');
  self.postMessage({ type: 'pret' });
  attente.splice(0).forEach(traiter);
} catch (erreur) {
  self.postMessage({ type: 'panne', message: String(erreur) });
}
