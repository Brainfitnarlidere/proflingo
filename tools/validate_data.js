// Load content.js into global context
global.window = global;
require('../js/content.js');

const chapters = global.CHAPTER_DATA;
console.log("Loaded CHAPTER_DATA from content.js.");
console.log(`Total chapters: ${Object.keys(chapters).length}`);

let errors = [];

for (const [chId, ch] of Object.entries(chapters)) {
  const id = parseInt(chId);

  // Bölüm sonu paragrafları (78+, tekrarlar): 'dinle' / 'oku', 2-5 cümle, 3 şıklı sorular
  (ch.sonParagraflar || []).forEach((p, pi) => {
    const yer = `Chapter ${id}: end paragraph ${pi + 1}`;
    if (!['dinle', 'oku'].includes(p.tur)) errors.push(`${yer} tur must be 'dinle' or 'oku'.`);
    if (!p.gorsel) errors.push(`${yer} has no image.`);
    if (!Array.isArray(p.cumleler) || p.cumleler.length < 2 || p.cumleler.length > 5) errors.push(`${yer} must have 2-5 sentences.`);
    if (!Array.isArray(p.sorular) || !p.sorular.length) errors.push(`${yer} has no questions.`);
    (p.sorular || []).forEach((q, qi) => {
      if (!q.soru || !Array.isArray(q.siklar) || q.siklar.length !== 3 || new Set(q.siklar).size !== 3 || !(q.dogru >= 0 && q.dogru < 3))
        errors.push(`${yer} question ${qi + 1} needs 3 unique options and a correct answer.`);
    });
  });

  if (ch.isReview) {
    // Review chapters have items as a getter that refers to allReviewItems
    try {
      const items = ch.items;
      if (!items || Object.keys(items).length === 0) {
        errors.push(`Chapter ${id} (Review): No items found.`);
      }
    } catch (e) {
      errors.push(`Chapter ${id} (Review): Error getting items: ${e.message}`);
    }
    continue;
  }

  // Normal chapters
  // Okuma bölümleri (71-77): paragraf + 3 şıklı sorular (js/game/paragraf.js)
  if (ch.paragrafMode) {
    if (!['program', 'kullanici'].includes(ch.okuyan)) errors.push(`Chapter ${id}: okuyan must be 'program' or 'kullanici'.`);
    (ch.paragraflar || []).forEach((p, pi) => {
      if (!p.gorsel) errors.push(`Chapter ${id}: paragraph ${pi + 1} has no image.`);
      if (!Array.isArray(p.cumleler) || p.cumleler.length < 2 || p.cumleler.length > 3) errors.push(`Chapter ${id}: paragraph ${pi + 1} must have 2-3 sentences.`);
      if (!Array.isArray(p.sorular) || !p.sorular.length) errors.push(`Chapter ${id}: paragraph ${pi + 1} has no questions.`);
      (p.sorular || []).forEach((q, qi) => {
        if (!q.soru || !Array.isArray(q.siklar) || q.siklar.length !== 3) errors.push(`Chapter ${id}: paragraph ${pi + 1} question ${qi + 1} needs 3 options.`);
        else if (!(q.dogru >= 0 && q.dogru < 3)) errors.push(`Chapter ${id}: paragraph ${pi + 1} question ${qi + 1} has no correct answer.`);
        else if (new Set(q.siklar).size !== 3) errors.push(`Chapter ${id}: paragraph ${pi + 1} question ${qi + 1} has duplicate options.`);
      });
    });
    if (!(ch.paragraflar || []).length) errors.push(`Chapter ${id}: no paragraphs.`);
    continue;
  }

  if (!ch.items) {
    errors.push(`Chapter ${id}: Missing 'items'.`);
    continue;
  }
  if (!ch.batches) {
    errors.push(`Chapter ${id}: Missing 'batches'.`);
    continue;
  }

  const itemKeys = Object.keys(ch.items);
  
  // Check if batches refer to existing items
  let batchKeys = [];
  ch.batches.forEach((batch, bIdx) => {
    if (!Array.isArray(batch)) {
      errors.push(`Chapter ${id}: Batch at index ${bIdx} is not an array.`);
      return;
    }
    batch.forEach(k => {
      batchKeys.push(k);
      if (!ch.items[k]) {
        errors.push(`Chapter ${id}: Batch at index ${bIdx} references missing item key '${k}'.`);
      }
    });
  });

  // Check if all items are included in batches
  itemKeys.forEach(k => {
    if (!batchKeys.includes(k)) {
      errors.push(`Chapter ${id}: Item '${k}' is defined in 'items' but not included in any batch.`);
    }
  });

  // Check transitions length
  if (ch.batches.length > 1) {
    if (!ch.transitions) {
      errors.push(`Chapter ${id}: Multiple batches (${ch.batches.length}) but 'transitions' is missing.`);
    } else if (ch.transitions.length !== ch.batches.length - 1) {
      errors.push(`Chapter ${id}: Has ${ch.batches.length} batches, but transitions count is ${ch.transitions.length} (should be ${ch.batches.length - 1}).`);
    }
  }
}

if (errors.length > 0) {
  console.log(`\nFound ${errors.length} structure errors in content.js:`);
  errors.forEach(e => console.log(` - ${e}`));
} else {
  console.log("\nSUCCESS: All chapter data structures are completely valid!");
}
