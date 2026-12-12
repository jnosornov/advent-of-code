import { readLines } from "../../file-reader.js";

const barcodes = [];
const availableColors = "roygbv";
const lines = readLines("./sample");

while (true) {
  const { value: line, done } = await lines.next();
  if (done) break;

  barcodes.push(line);
}

let instructionsCounter = 0;

for (let i = 0; i < barcodes.length; i++) {
  let colorIdx = {};
  const barcode = barcodes[i];

  for (let j = 0; j < barcode.length; j++) {
    // > skip unknown barcode colors
    if (barcode[j] === "?") continue;

    colorIdx[j] = barcode[j];

    if (j === barcode.length - 1) {
      const colors = Object.values(colorIdx).join("");
      const n = barcodeInstructions(barcode, colorIdx, colors);
      instructionsCounter += n;
    }
  }
}

function barcodeInstructions(barcode, colorIdx, colors) {
  console.log("variables", barcode, colorIdx, colors);
  const indexes = Object.keys(colorIdx);

  if (colors.length <= 1) return 1;

  for (let i = 0; i < colors.length; i++) {
    const color = colors[0];
    const missingColors = `${colors.slice(0, i)}${colors.slice(i + 1)}`;
    const innerSequence = barcodeInstructions(barcode, colorIdx, missingColors);

    for (const sequence in innerSequence) {
      let trialBarcode = "";
      let word = `${color}${sequence}`;
      let times = Math.floor(barcode.length / word);

      console.log(trialBarcode);

      for (let j = 1; j <= times; j++) {
        trialBarcode = `${trialBarcode}`;

        if (j === times && barcode.length > trialBarcode.length) {
          trialBarcode = `${trialBarcode}${barcode.slice(trialBarcode.length + 1)}`;
        }
      }

      for (let k = 0; k < indexes.length; k++) {
        const idx = indexes[k];

        if (trialBarcode[idx] !== colorIdx[idx]) {
          for (const color of availableColors) {
            const nextColors = `${colors}${color}`;
            return barcodeInstructions(barcode, colorIdx, nextColors);
          }
        }

        if (k !== indexes.length - 1) continue;
        return trialBarcode.length;
      }
    }
  }
}

console.log(instructionsCounter);
