// Collects the text of a page in reading order, so it can be read aloud.

// We skip the map, because everything on it is also in a list.
// Of a drop-down list we read only the chosen option.
function shouldSkip(element: Element) {
  if (element.closest('.leaflet-container')) return true;
  const option = element.closest('option');
  return option !== null && !option.selected;
}

// Finds the paragraph, heading, button or other box that a piece of text belongs to.
function findBlock(element: Element): Element {
  const isInline = getComputedStyle(element).display === 'inline';
  return isInline && element.parentElement ? findBlock(element.parentElement) : element;
}

export function getPageText(page: Element) {
  const sentences: { block: Element; text: string }[] = [];
  const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);

  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement!;
    const text = walker.currentNode.textContent ?? '';
    if (shouldSkip(element)) continue;

    // Text in the same block is one sentence. A new block starts a new sentence.
    const block = findBlock(element);
    const last = sentences.at(-1);
    if (last?.block === block) last.text += text;
    else sentences.push({ block, text });
  }

  return sentences
    .map((sentence) => sentence.text.trim())
    .filter(Boolean)
    .map((text) => (/[.!?:]$/.test(text) ? text : `${text}.`)) // makes the voice pause
    .join(' ');
}
