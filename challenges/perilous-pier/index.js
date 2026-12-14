import { readLines } from "../../file-reader.js";

let counter = 0; // > barcode instructions counter
const barcodes = [];
const colors = "roygbv"; // > barcode colors - r(red), o(orange), y(yellow), g(green), b(blue), v(violet)

const lines = readLines("./puzzle");

while (true) {
  const { value: line, done } = await lines.next();
  if (done) break;

  barcodes.push(line);
}

for (let i = 0; i < barcodes.length; i++) {
  console.log(`${i} ${barcodes[i]} ${counter}`);

  let nColor = 0;
  let colorIdx = {};
  let sequenceFound = false;
  const barcode = barcodes[i];

  for (let j = 0; j < barcode.length; j++) {
    // > skip unknown barcode colors
    if (barcode[j] === "?") continue;
    colorIdx[j] = barcode[j];
  }

  const word = Object.values(colorIdx).join("");
  nColor += word.length;

  while (!sequenceFound) {
    if (nColor <= 1) {
      nColor++;
      counter++;
      sequenceFound = true;

      continue;
    }

    const sequences = colorSequences(colors, nColor);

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

      counter += sequence.length;
      break;
    }

    if (sequenceFound) break;
    nColor++;
  }
}

function colorSequences(colors, n) {
  if (n === 0) return [""];

  let sequences = [];

  for (let i = 0; i < colors.length; i++) {
    const current = colors[i];
    const subSequences = colorSequences(colors, n - 1);

    for (let sub of subSequences) {
      sequences.push(`${current}${sub}`);
    }
  }

  return sequences;
}

console.log(counter);
