import { getDb } from '../store/store.js';

// Words that carry no meaning for matching ("the", "is", "how" ...)
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'be', 'do', 'does', 'did', 'can', 'could', 'should', 'would',
  'i', 'we', 'you', 'my', 'me', 'our', 'your', 'it', 'to', 'of', 'for', 'in', 'on', 'at', 'and', 'or',
  'how', 'what', 'when', 'where', 'why', 'who', 'which', 'there', 'this', 'that', 'with', 'about',
  'get', 'have', 'has', 'if', 'so', 'no', 'not', 'any',
]);

// Words people use that mean the same thing as the FAQ wording
const SAME_MEANING = {
  move: 'reschedule',
  postpone: 'reschedule',
  shift: 'reschedule',
  teacher: 'mentor',
  fee: 'payment',
  fees: 'payment',
  pay: 'payment',
  price: 'payment',
};

// "Sessions?" -> ["session"]. Lowercase, remove punctuation, drop stop words, trim endings.
function toWords(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word !== '' && !STOP_WORDS.has(word))
    .map((word) => SAME_MEANING[word] ?? word)
    .map(trimEnding);
}

function trimEnding(word) {
  if (word.length > 5 && word.endsWith('ed')) return word.slice(0, -2);
  if (word.length > 5 && word.endsWith('ing')) return word.slice(0, -3);
  if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1);
  if (word.length > 5 && word.endsWith('e')) return word.slice(0, -1);
  return word;
}

// Some questions appear twice (an old and a new version). Keep only the newest of each.
function keepNewestOfEachQuestion(faqs) {
  const newest = new Map();
  for (const faq of faqs) {
    const key = faq.question.trim().toLowerCase();
    const current = newest.get(key);
    if (!current || faq.updated_at > current.updated_at) newest.set(key, faq);
  }
  return [...newest.values()];
}

// Tool: search_faqs
export function searchFaqs(caller, args) {
  try {
    // Internal FAQs are for coaches only
    let faqs = getDb().faqs.filter((faq) => faq.audience === 'all' || caller.role === 'coach');
    faqs = keepNewestOfEachQuestion(faqs);

    const queryWords = new Set(toWords(args.query));

    const scored = [];
    for (const faq of faqs) {
      const questionWords = new Set(toWords(faq.question));
      const answerWords = new Set(toWords(faq.answer));

      let questionHits = 0;
      let answerHits = 0;
      for (const word of queryWords) {
        if (questionWords.has(word)) questionHits += 1;
        else if (answerWords.has(word)) answerHits += 1;
      }

      // A real match needs a word in the question, or two words in the answer.
      // Otherwise we return nothing rather than a weak guess.
      if (questionHits >= 1 || answerHits >= 2) {
        scored.push({ faq, score: questionHits * 3 + answerHits });
      }
    }

    // Best match first. If two are equal, the newer FAQ goes first.
    scored.sort((a, b) => b.score - a.score || b.faq.updated_at.localeCompare(a.faq.updated_at));

    // Drop entries that match far less than the best one (they only share a common word)
    const closeMatches = scored.filter((item) => item.score * 2 > scored[0].score);

    const results = closeMatches.slice(0, 5).map(({ faq }) => ({
      faq_id: faq.faq_id,
      question: faq.question,
      answer: faq.answer,
      updated_at: faq.updated_at,
    }));

    if (results.length === 0) {
      return { results, message: 'No FAQ answers this question. Do not guess; suggest asking the coach.' };
    }
    return { results };
  } catch (error) {
    throw error; // the controller catches it
  }
}
