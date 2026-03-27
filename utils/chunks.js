export const chunkByWords = (text, size = 300, overlap = 20) => {
  const words = text.split(' ');
  const chunks = [];

  let start = 0;

  while (start < words.length) {
    const end = start + size;

    const chunk = words.slice(start, end).join(' ');
    chunks.push(chunk);

    start += size - overlap;
  }

  return chunks;
};