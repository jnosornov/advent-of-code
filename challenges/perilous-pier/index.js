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
  let targetWord = "";
  let sequenceFound = false;
  const barcode = barcodes[i];

  for (let j = 0; j < barcode.length; j++) {
    // > skip unknown barcode colors
    if (barcode[j] === "?") continue;
    colorIdx[j] = barcode[j];
  }

  const word = Object.values(colorIdx).join("");

  // > skip when barcode has less than 2 letters
  if (word.length <= 1) {
    console.log(`sequence length: ${1}`);
    counter++;
    continue;
  }

  // > run until I find a match
  // > increase word size when none of the word sequence match
  // > letters can be any out of the six colors

  while (!sequenceFound) {
    // > for each letter we are adding we do a for of colors - key idea
    for (let k = 0; k < colors.length; k++) {
      targetWord.length === 0 ? (targetWord = word) : (targetWord = `${targetWord}${colors[k]}`);

      console.log("target word", targetWord);
      const sequences = wordSequences(targetWord);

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
          break;
        }

        sequenceFound = Object.keys(colorIdx).every((el) => trialBarcode[el] === colorIdx[el]);
        if (!sequenceFound) continue;

        console.log(`sequence ${sequence}`);
        counter += sequence.length;
        console.log(`  sequence length: ${sequence.length}`);
        break;
      }

      // > skips ourfelves if we are checking word or sequence have been found
      const isFirstPass = targetWord.length === word.length;
      if (isFirstPass || sequenceFound) break;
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

console.log(counter);
