// Ajoute ?v=<empreinte> aux fichiers CSS/JS dans les pages HTML et dans main.js.
// Le serveur peut ainsi les mettre en cache 1 an : dès qu'un fichier change,
// son empreinte change et le navigateur télécharge la nouvelle version.
// Usage : npm run build
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10);

// [fichier sur disque, motif à chercher (sans le ?v=), fichiers où le remplacer]
const assets = [
  ['assets/css/style.min.css', 'assets/css/style.min.css', ['index.html', 'en/index.html']],
  ['assets/js/fonctions/fonctions.js', './fonctions/fonctions.js', ['assets/js/main.js']],
  // main.js en dernier : son empreinte inclut la nouvelle version de l'import ci-dessus
  ['assets/js/main.js', 'assets/js/main.js', ['index.html', 'en/index.html']],
];

for (const [file, ref, targets] of assets) {
  const v = hash(file);
  const pattern = new RegExp(ref.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '(\\?v=[\\w-]+)?', 'g');
  for (const target of targets) {
    const src = readFileSync(target, 'utf8');
    const out = src.replace(pattern, `${ref}?v=${v}`);
    if (out !== src) writeFileSync(target, out);
  }
  console.log(`${file} -> ?v=${v}`);
}
