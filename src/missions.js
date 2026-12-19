// Chaque mission : un extrait de code avec UNE ligne vulnérable (vuln, index 0-based),
// puis le choix du bon correctif. Contenu 100% défensif.
export const MISSIONS = [
  {
    id: 'sqli', theme: 'Injection', title: 'Mission 1 : La base de données qui parle trop',
    lines: [
      "app.get('/user', (req, res) => {",
      '  const id = req.query.id;',
      '  const sql = "SELECT * FROM users WHERE id = " + id;',
      '  db.query(sql, (err, rows) => res.json(rows));',
      '});',
    ],
    vuln: 2,
    why: "L'entrée utilisateur est collée dans la requête SQL : elle peut changer le sens de la requête (injection SQL).",
    fixes: [
      { t: "db.query('SELECT * FROM users WHERE id = ?', [id], cb)", ok: true },
      { t: 'sql = "... id = " + id.replace("\'", "")', ok: false },
      { t: 'if (id.length < 10) { sql = "... id = " + id }', ok: false },
    ],
    tip: 'Requête paramétrée : le code et les données voyagent séparément.',
  },
  {
    id: 'xss', theme: 'XSS', title: 'Mission 2 : Le commentaire piégé',
    lines: [
      'function showComment(comment) {',
      "  const el = document.getElementById('c');",
      '  el.innerHTML = comment;',
      '}',
    ],
    vuln: 2,
    why: 'innerHTML interprète le HTML : un commentaire contenant un script s’exécute chez les autres visiteurs (XSS).',
    fixes: [
      { t: 'el.textContent = comment;', ok: true },
      { t: 'el.innerHTML = comment.trim();', ok: false },
      { t: "el.innerHTML = comment.replace('<script>', '');", ok: false },
    ],
    tip: 'Afficher du texte comme du texte. Les listes noires se contournent.',
  },
  {
    id: 'secret', theme: 'Secrets', title: 'Mission 3 : La clé sous le paillasson',
    lines: [
      "import axios from 'axios';",
      "const API_KEY = 'sk_live_EXEMPLE_NE_PAS_COPIER';",
      'export const pay = (d) =>',
      "  axios.post(URL, d, { headers: { Authorization: API_KEY } });",
    ],
    vuln: 1,
    why: 'Une clé écrite dans le code finit dans Git, donc chez tous ceux qui lisent le dépôt.',
    fixes: [
      { t: 'const API_KEY = process.env.API_KEY; (et la clé hors du dépôt)', ok: true },
      { t: "const API_KEY = atob('c2tfbGl2ZV8uLi4=');", ok: false },
      { t: "const API_KEY = 'sk_live_...'; // dépôt privé", ok: false },
    ],
    tip: 'Si une clé a fuité, révoque-la : la supprimer du code ne suffit pas.',
  },
  {
    id: 'hash', theme: 'Authentification', title: 'Mission 4 : Les mots de passe en vitrine',
    lines: [
      'async function register(email, password) {',
      '  const hash = md5(password);',
      '  await db.users.insert({ email, hash });',
      '}',
    ],
    vuln: 1,
    why: 'MD5 est rapide et sans sel : un attaquant qui vole la base casse les mots de passe en masse.',
    fixes: [
      { t: 'const hash = await argon2.hash(password);', ok: true },
      { t: 'const hash = sha256(password);', ok: false },
      { t: 'const hash = md5(md5(password));', ok: false },
    ],
    tip: 'Utilise un hachage lent et salé : argon2, bcrypt ou scrypt.',
  },
  {
    id: 'cmd', theme: 'Injection', title: 'Mission 5 : Le ping de trop',
    lines: [
      "const { exec } = require('child_process');",
      "app.get('/ping', (req, res) => {",
      '  exec("ping -c 1 " + req.query.host, (e, out) => res.send(out));',
      '});',
    ],
    vuln: 2,
    why: 'Le shell interprète la chaîne : un host contenant « ; » ou « && » lance d’autres commandes (injection de commande).',
    fixes: [
      { t: "execFile('ping', ['-c', '1', host], cb) après validation du host", ok: true },
      { t: 'exec("ping -c 1 " + host.toLowerCase(), cb)', ok: false },
      { t: 'exec("ping -c 1 " + host + " 2>/dev/null", cb)', ok: false },
    ],
    tip: 'Pas de shell, des arguments séparés, et une validation en liste blanche.',
  },
  {
    id: 'path', theme: 'Fichiers', title: 'Mission 6 : Le fichier hors du coffre',
    lines: [
      "app.get('/download', (req, res) => {",
      "  const file = './uploads/' + req.query.name;",
      '  res.sendFile(path.resolve(file));',
      '});',
    ],
    vuln: 1,
    why: '« ../../etc/passwd » remonte hors du dossier : c’est un path traversal.',
    fixes: [
      { t: 'Résoudre le chemin et vérifier qu’il reste dans /uploads', ok: true },
      { t: "name.replace('../', '')", ok: false },
      { t: "Vérifier seulement que name finit par '.pdf'", ok: false },
    ],
    tip: 'Normalise d’abord, puis vérifie. Un remplacement simple se contourne (....//).',
  },
];
