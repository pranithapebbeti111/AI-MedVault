const chunkText = require("./utils/textChunker");

const sampleText = `
Hemoglobin: 14.5 g/dL
RBC Count: 4.79 million/cmm
Hematocrit: 43.3%
MCV: 90.3 fL
MCH: 30.2 pg
MCHC: 33.4 g/dL
RDW: 13.60%
WBC Count: 10570 /cmm
Neutrophils: 73%
Lymphocytes: 19%
Eosinophils: 2%
Monocytes: 6%
Platelet Count: 250000 /cmm
`;

const chunks = chunkText(sampleText, 100, 20);

console.log("TOTAL CHUNKS:", chunks.length);

chunks.forEach((chunk, index) => {
    console.log(`\nCHUNK ${index + 1}`);
    console.log("--------------------------------");
    console.log(chunk);
});