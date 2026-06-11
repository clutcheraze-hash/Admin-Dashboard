const fs = require('fs');
const newBatch = JSON.parse(fs.readFileSync('scratch/new_batch.json', 'utf8'));
const newCoordsString = JSON.stringify(newBatch.coordinates, null, 2);

// Update engine.js
let engineCode = fs.readFileSync('src/app/engine.js', 'utf8');

// Find the start of the block
const startMarker = 'Object.assign(manualCoordinates, {';
const startIndex = engineCode.indexOf(startMarker);

if (startIndex !== -1) {
    // Find the end of this block by counting braces
    let openBraces = 0;
    let endIndex = -1;
    for (let i = startIndex + startMarker.length - 1; i < engineCode.length; i++) {
        if (engineCode[i] === '{') openBraces++;
        if (engineCode[i] === '}') {
            openBraces--;
            if (openBraces === 0) {
                endIndex = i;
                break;
            }
        }
    }

    if (endIndex !== -1) {
        const newBlock = `Object.assign(manualCoordinates, ${newCoordsString}`;
        engineCode = engineCode.substring(0, startIndex) + newBlock + engineCode.substring(endIndex + 1);
        fs.writeFileSync('src/app/engine.js', engineCode);
        console.log('Updated engine.js successfully!');
    } else {
        console.log('Could not find the end of the manualCoordinates block in engine.js');
    }
} else {
    console.log('Could not find manualCoordinates block in engine.js');
}

// Check mapper.html
if (fs.existsSync('public/mapper.html')) {
    let mapperCode = fs.readFileSync('public/mapper.html', 'utf8');
    const mapperStartMarker = 'let mappedData = {';
    const mapperStartIndex = mapperCode.indexOf(mapperStartMarker);
    if (mapperStartIndex !== -1) {
        let openBraces = 0;
        let mapperEndIndex = -1;
        for (let i = mapperStartIndex + mapperStartMarker.length - 1; i < mapperCode.length; i++) {
            if (mapperCode[i] === '{') openBraces++;
            if (mapperCode[i] === '}') {
                openBraces--;
                if (openBraces === 0) {
                    mapperEndIndex = i;
                    break;
                }
            }
        }
        if (mapperEndIndex !== -1) {
            const newBlock = `let mappedData = ${newCoordsString}`;
            mapperCode = mapperCode.substring(0, mapperStartIndex) + newBlock + mapperCode.substring(mapperEndIndex + 1);
            fs.writeFileSync('public/mapper.html', mapperCode);
            console.log('Updated mapper.html successfully!');
        } else {
            console.log('Could not find end of mappedData in mapper.html');
        }
    } else {
        console.log('Could not find mappedData block in mapper.html');
    }
} else {
    console.log('mapper.html does not exist');
}
