const fs = require('fs');

let mapperHtml = fs.readFileSync('public/mapper.html', 'utf8');

// The 40 coords provided by user
const newCoords = {
  "01": [0.31559,0.31959,0.32578,0.31963,0.32584,0.33457,0.31562,0.33461],
  "02": [0.31562,0.33461,0.32584,0.33457,0.32586,0.34478,0.31572,0.34475],
  "03": [0.31572,0.34475,0.32586,0.34478,0.32585,0.35486,0.31573,0.35483],
  "04": [0.31573,0.35483,0.32585,0.35486,0.32586,0.36499,0.31575,0.36493],
  "05": [0.31575,0.36493,0.32586,0.36499,0.32583,0.37511,0.31569,0.37514],
  "06": [0.31569,0.37514,0.32583,0.37511,0.32576,0.38527,0.31575,0.38525],
  "07": [0.31575,0.38525,0.32576,0.38527,0.3258,0.39545,0.3157,0.39541],
  "08": [0.3157,0.39541,0.3258,0.39545,0.32578,0.40554,0.31566,0.40557],
  "09": [0.31566,0.40557,0.32578,0.40554,0.32582,0.41571,0.31561,0.41581],
  "010": [0.32582,0.41571,0.31561,0.41581,0.31561,0.42592,0.3258,0.42585],
  "011": [0.31561,0.42592,0.3258,0.42585,0.32582,0.43605,0.31574,0.43599],
  "012": [0.31574,0.43599,0.32582,0.43605,0.32582,0.44616,0.31575,0.44615],
  "013": [0.31575,0.44615,0.32582,0.44616,0.32585,0.45634,0.31573,0.45623],
  "014": [0.31573,0.45623,0.32585,0.45634,0.32584,0.46644,0.31575,0.46641],
  "015": [0.31575,0.46641,0.32584,0.46644,0.32586,0.47661,0.31572,0.4765],
  "016": [0.31572,0.4765,0.32586,0.47661,0.32582,0.48671,0.31573,0.48664],
  "017": [0.31573,0.48664,0.32582,0.48671,0.32582,0.49678,0.31581,0.49675],
  "018": [0.31581,0.49675,0.32582,0.49678,0.32584,0.50693,0.31584,0.50682],
  "019": [0.31584,0.50682,0.32584,0.50693,0.32586,0.52032,0.31579,0.52019],
  "020": [0.30555,0.50694,0.31584,0.50682,0.31579,0.52019,0.30555,0.52026],
  "021": [0.30565,0.4968,0.31581,0.49675,0.31584,0.50682,0.30555,0.50694],
  "022": [0.30553,0.48664,0.31573,0.48664,0.31581,0.49675,0.30565,0.4968],
  "023": [0.30562,0.47662,0.31572,0.4765,0.31573,0.48664,0.30553,0.48664],
  "024": [0.30567,0.46645,0.31575,0.46641,0.31572,0.4765,0.30562,0.47662],
  "025": [0.30558,0.45627,0.31573,0.45623,0.31575,0.46641,0.30567,0.46645],
  "026": [0.30561,0.4462,0.31575,0.44615,0.31573,0.45623,0.30558,0.45627],
  "027": [0.30557,0.436,0.31574,0.43599,0.31575,0.44615,0.30561,0.4462],
  "028": [0.30563,0.4259,0.31561,0.42592,0.31574,0.43599,0.30557,0.436],
  "029": [0.30558,0.4158,0.31561,0.41581,0.31561,0.42592,0.30563,0.4259],
  "030": [0.30551,0.40557,0.31566,0.40557,0.31561,0.41581,0.30558,0.4158],
  "031": [0.30555,0.39544,0.3157,0.39541,0.31566,0.40557,0.30551,0.40557],
  "032": [0.30555,0.38533,0.31575,0.38525,0.3157,0.39541,0.30555,0.39544],
  "033": [0.30558,0.37525,0.31569,0.37514,0.31575,0.38525,0.30555,0.38533],
  "034": [0.31575,0.36493,0.30556,0.36502,0.30558,0.37525,0.31569,0.37514],
  "035": [0.31573,0.35483,0.30553,0.35474,0.30556,0.36502,0.31575,0.36493],
  "036": [0.30558,0.34466,0.31572,0.34475,0.31573,0.35483,0.30553,0.35474],
  "037": [0.30556,0.3346,0.31562,0.33461,0.31572,0.34475,0.30558,0.34466],
  "038": [0.30539,0.31962,0.31559,0.31959,0.31562,0.33461,0.30556,0.3346],
  "039": [0.28775,0.3196,0.29786,0.3196,0.29797,0.33478,0.28774,0.33466],
  "076": [0.27764,0.31961,0.28772,0.31961,0.28774,0.33462,0.2777,0.3346]
};

const formattedCoords = {};
for (const id of Object.keys(newCoords)) {
  const arr = newCoords[id];
  formattedCoords[id] = [
    {nx: arr[0], ny: arr[1]},
    {nx: arr[2], ny: arr[3]},
    {nx: arr[4], ny: arr[5]},
    {nx: arr[6], ny: arr[7]}
  ];
}

const seedDataScript = `
    const defaultData = ${JSON.stringify(formattedCoords, null, 2)};
    let mappedData = JSON.parse(localStorage.getItem('mappedData') || 'null');
    if (!mappedData || Object.keys(mappedData).length === 0) {
        mappedData = defaultData;
        localStorage.setItem('mappedData', JSON.stringify(mappedData));
    }
    
    function saveMappedData() {
        localStorage.setItem('mappedData', JSON.stringify(mappedData));
    }

    // Set currentIndex automatically based on mappedData
    // We want the cursor to start at the NEXT available unmapped plot
    let currentIndex = 0;
    while(targets[currentIndex] && mappedData[targets[currentIndex]]) {
        currentIndex++;
    }
`;

const match = mapperHtml.match(/const mappedData = \{[\s\S]*?\};\n    currentIndex = \d+;/);
if (match) {
    mapperHtml = mapperHtml.replace(match[0], seedDataScript.trim());
} else {
    mapperHtml = mapperHtml.replace(/const mappedData = \{\};/, seedDataScript.trim());
}

mapperHtml = mapperHtml.replace(/mappedData\[t\] = \[\.\.\.currentPoly\];(?=\s*currentPoly = \[\];)/g, 'mappedData[t] = [...currentPoly]; saveMappedData();');
mapperHtml = mapperHtml.replace(/delete mappedData\[targets\[currentIndex\]\];(?=\s*updateUI\(\);)/g, 'delete mappedData[targets[currentIndex]]; saveMappedData();');
mapperHtml = mapperHtml.replace(/delete mappedData\[targets\[currentIndex\]\];(?=\s*currentPoly = \[\];)/g, 'delete mappedData[targets[currentIndex]]; saveMappedData();');
mapperHtml = mapperHtml.replace(/mappedData\[targets\[currentIndex\]\] = \[\.\.\.currentPoly\];(?=\s*currentPoly = \[\];)/g, 'mappedData[targets[currentIndex]] = [...currentPoly]; saveMappedData();');

fs.writeFileSync('public/mapper.html', mapperHtml);
console.log('mapper.html updated with localStorage persistence and default 40 plots!');
