// Répétition espacée (boîtes de Leitner) : plus une mission est maîtrisée,
// moins elle revient. Une erreur la renvoie en boîte 1.
export const MAX_BOX = 4;

export const pickSession = (missions, prog, n) => {
  const rank = (m) => (prog[m.id]?.box ?? 0) + Math.random();
  const pool = [...missions].sort((a, b) => rank(a) - rank(b)).slice(0, n * 2);
  const out = [];
  // Alternance des thèmes (interleaving) : jamais deux failles du même type d'affilée.
  for (const m of pool) {
    if (out.length < n && (!out.length || out[out.length - 1].theme !== m.theme)) out.push(m);
  }
  for (const m of pool) if (out.length < n && !out.includes(m)) out.push(m);
  return out;
};

export const promote = (p, id) => ({ ...p, [id]: { box: Math.min(MAX_BOX, (p[id]?.box ?? 0) + 1) } });
export const demote = (p, id) => ({ ...p, [id]: { box: 1 } });
