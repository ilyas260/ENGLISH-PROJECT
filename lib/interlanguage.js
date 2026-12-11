/**
 * lib/interlanguage.js — Linguistic Interlanguage Error Classifier (L1 -> L2)
 * Classifies learner errors into:
 *   - l1_transfer        : Negative transfer / calque from French or Arabic
 *   - overgeneralization : Applying regular rules to irregular forms (e.g. "goed", "must to")
 *   - fossilization      : Repeated identical/persistent error on the same item (>= 2 misses)
 *   - orthographic_slip  : Mechanical/spelling slip (result === 'close')
 *   - lexical_gap        : Vocabulary or idiomatic gap
 */

const INTERLANGUAGE_LABELS_BY_LANG = {
  en: {
    l1_transfer: 'Negative transfer L1 → L2 (Calque)',
    overgeneralization: 'Grammatical overgeneralization',
    fossilization: 'Fossilized error (repeated)',
    orthographic_slip: 'Orthographic / spelling slip',
    lexical_gap: 'Lexical / idiomatic gap'
  },
  fr: {
    l1_transfer: 'Transfert négatif L1 → L2 (Calque)',
    overgeneralization: 'Sur-généralisation grammaticale',
    fossilization: 'Erreur fossilisée (répétée)',
    orthographic_slip: 'Faute orthographique',
    lexical_gap: 'Lacune lexicale / idiomatique'
  }
};
const INTERLANGUAGE_LABELS = INTERLANGUAGE_LABELS_BY_LANG.en;

const L1_CALQUE_PATTERNS = [
  /\b(have|has)\s+\d+\s+years?\b/i,
  /\bdepends?\s+of\b/i,
  /\bexplain\s+me\b/i,
  /\bmarried\s+with\b/i,
  /\blisten\s+music\b/i,
  /\bi\s+am\s+agree\b/i,
  /\b(informations|advices|furnitures|homeworks|knowledges)\b/i,
  /\b(actually|sensible|eventually|library|deception|attend)\b/i
];

const OVERGENERALIZATION_PATTERNS = [
  /\b(goed|eated|writed|catched|teached|buyed|drived|sitted|cutted|winned|runned|flyed|breaked|speaked|spended|loosed)\b/i,
  /\b(can|could|must|should|would|might|may|will)\s+to\s+/i,
  /\bdoesn['’]?t\s+[a-z]+s\b/i,
  /\bmore\s+(better|easier|faster|bigger|smaller)\b/i
];

function classifyInterlanguageError({ userAnswer = '', skillTag = '', result = 'wrong', priorMissCount = 0 }) {
  if (result === 'correct') {
    return { type: null, detail: null };
  }
  if (result === 'close') {
    return {
      type: 'orthographic_slip',
      detail: 'Écart orthographique mineur (faute de frappe ou morphologie proche).'
    };
  }

  const ans = String(userAnswer || '').trim();

  if (priorMissCount >= 1) {
    return {
      type: 'fossilization',
      detail: 'Erreur répétée plusieurs fois sur cette même structure (risque de fossilisation).'
    };
  }

  if (L1_CALQUE_PATTERNS.some(rx => rx.test(ans)) || skillTag === 'false_friends' || skillTag === 'prepositions') {
    return {
      type: 'l1_transfer',
      detail: 'Calque probable de la langue maternelle (faux-ami, préposition ou structure L1 → L2).'
    };
  }

  if (OVERGENERALIZATION_PATTERNS.some(rx => rx.test(ans)) || skillTag === 'irregular_verbs' || skillTag === 'tenses' || skillTag === 'advanced_grammar') {
    return {
      type: 'overgeneralization',
      detail: 'Application d\'une règle régulière ou générale à une exception/structure complexe.'
    };
  }

  return {
    type: 'lexical_gap',
    detail: 'Méconnaissance du lexique ou de l\'expression idiomatique cible.'
  };
}

module.exports = {
  INTERLANGUAGE_LABELS,
  INTERLANGUAGE_LABELS_BY_LANG,
  classifyInterlanguageError
};
