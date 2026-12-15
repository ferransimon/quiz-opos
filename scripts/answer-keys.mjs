// Plantilles de correcció oficials, Accés al cos de bombers (81/25), 1a prova, 29/9/2025 (annex 1).
// Font: interior.gencat.cat → ACCES-81_25/RESULTATS_1A_I_CARNET_C/Annex-1-PLANTILLES_QUESTIONARI_81-25.pdf
// Posicions 1..95 = preguntes; 96..105 = preguntes de reserva. "X" = pregunta ANUL·LADA.
// Cada model és 105 lletres, en grups de 10 per facilitar-ne la revisió.
const compact = (groups) => groups.join("");

export const ANSWER_KEYS = {
  A: compact([
    "BABABAAABD", "ABCBCBBCCB", "AACBXBBADC", "ABCABBAABB", "BDAXCXCDCC",
    "AABCAAAACB", "ABAACADACC", "CCDABDBBBB", "ACCCCCDDAA", "CCACDDDBAA", "ABDBB",
  ]),
  B: compact([
    "DABCDDADCB", "DDACDACBAX", "AAXCCADACD", "ACDAADCDBD", "DDCCCADADC",
    "CCCADCCACA", "DDADCADCAB", "AADBDACACC", "CCADCCBADC", "XBCBBBBDCC", "CDBDD",
  ]),
  C: compact([
    "DCXCCBBDDD", "CBABDCBCDC", "BBBADADBDD", "CCDBXCBDBD", "DDDCCABCAD",
    "CADACBABDD", "DADCCCABCC", "BCCDDDXBBC", "DDBDBBCCBD", "BBCBDAACDD", "DCACC",
  ]),
};

for (const [m, k] of Object.entries(ANSWER_KEYS)) {
  if (k.length !== 105) throw new Error(`Clau del model ${m}: ${k.length} lletres (s'esperaven 105)`);
}
