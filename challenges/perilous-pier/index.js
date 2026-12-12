import { readLines } from "../../file-reader.js";

let counter = 0; // > barcode instructions counter
const barcodes = [];
const colors = "roygbv"; // > barcode colors - r(red), o(orange), y(yellow), g(green), b(blue), v(violet)

const lines = readLines("./sample");

while (true) {
  const { value: line, done } = await lines.next();
  if (done) break;

  barcodes.push(line);
}

for (let i = 0; i < barcodes.length; i++) {
  let colorIdx = {};
  const barcode = barcodes[i];

  for (let j = 0; j < barcode.length; j++) {
    // > skip unknown barcode colors
    if (barcode[j] === "?") continue;

    colorIdx[j] = barcode[j];
    if (j !== barcode.length - 1) continue;

    const word = Object.values(colorIdx).join("");

    // > run until I find a match
    // > increase word size when none of the word sequence match
    // > letters can be any out of six
    const sequences = wordSequences(word);

    // > test each of the sequences for a barcode match
    // > we should be able to proccess each sequence on the fly
    for (let i = 0; i < sequences.length; i++) {
      let trialBarcode = "";
      const sequence = sequences[i];

      while (true) {
        trialBarcode = `${trialBarcode}${sequence}`;
        const gap = barcode.length - trialBarcode.length;

        if (gap === 0) break;
        if (gap > sequence.length) continue;

        trialBarcode = `${trialBarcode}${sequence.slice(0, gap)}`;
      }

      const isMatch = Object.keys(colorIdx).some((el) => trialBarcode[el] !== colorIdx[el]);
      if (!isMatch) continue;

      counter += sequence.length;
      break;
    }
  }
}

function wordSequences(word) {
  let sequences = [];

  for (let i = 0; i < word.length; i++) {
    const current = word[i];
    const missing = `${word.slice(0, i)}${word.slice(i + 1)}`;

    sequences.push(`${current}${missing}`);
    wordSequences(missing);
  }

  return sequences;
}
