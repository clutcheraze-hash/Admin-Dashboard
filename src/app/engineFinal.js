import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const lineMaterialsToUpdate = [];
const selectionMaterial = new LineMaterial({
  color: 0xffffff,
  linewidth: 5,
  dashed: true,
  dashSize: 3,
  gapSize: 1.5,
  dashScale: 1,
  resolution: new THREE.Vector2(window.innerWidth || 1920, window.innerHeight || 1080),
  transparent: true,
  opacity: 1.0,
  depthTest: false
});
lineMaterialsToUpdate.push(selectionMaterial);

// ════════════════════════════════════════════════════════
//  IMAGE-BASED SCENE
//  The actual render image is the ground texture.
//  Transparent clickable zones sit on top of each plot.
// ════════════════════════════════════════════════════════

// ─── Plot dimension data ───
const DIMS = {
  '9x18': { w: 9, d: 18 },
  '9x15': { w: 9, d: 15 },
  '9x12': { w: 9, d: 12 },
  '9xIrr': { w: 9, d: 15 },
  'irregular': { w: 9, d: 15 }
};

const dimGroupMap = {};
const groups = {
  '9x18': [13, 14, 15, 19, 20, 21, 24, 25, 26, 36, 37, 38, 48, 49, 50, 51, 55, 56, 57, 58],
  '9x15': [7, 8, 9, 10, 30, 31, 32, 33, 42, 43, 44, 45, 61, 62, 63, 64, 65, 66, 67, 68, 69],
  '9x12': [72, 73, 74, 75, 76, 77, 78, 79, 82, 83, 84, 85, 86, 87, 88, 89, 92, 93, 94, 95, 96, 97, 98, 99],
  '9xIrr': [2, 3, 102, 103, 104, 105, 106, 107, 108, 109],
  'irregular': [1, 4, 5, 6, 11, 12, 16, 17, 18, 22, 23, 27, 28, 29, 34, 35, 39, 40, 41, 46, 47, 52, 53, 54, 59, 60, 70, 71, 80, 81, 90, 91, 100, 101, 110, 111, 112, 113, 114]
};
for (const [type, ids] of Object.entries(groups)) {
  for (const id of ids) dimGroupMap[id] = type;
}



// Supabase data handles status and category dynamically

const STATUS_COLORS = {
  available: 0x5eba7d, sold: 0xff1744, not_for_sale: 0x3498db
};
const CATEGORY_COLORS = {
  commercial: 0xf59e0b, residential: 0x8ba1b5, amenity: 0x27ae60, road: 0x7f8c8d
};

let PLANE_W = 300;
let PLANE_H = 139;

const INTERNAL_ROAD_W = 6;
const BLOCK_ROAD_W = 6.5;
const PLOT_GAP = 0.3;

const plotData = {};
const plotLabelMeshMap = {};

// ─── Precise plot measurements from client ───
let PLOT_AREAS = {
  "1": {
    "sqft": 1627.5,
    "sqm": 151.2
  },
  "2": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "3": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "4": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "5": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "6": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "7": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "8": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "9": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "10": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "11": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "12": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "13": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "14": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "15": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "16": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "17": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "18": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "19": {
    "sqft": 1550,
    "sqm": 144
  },
  "20": {
    "sqft": 1550,
    "sqm": 144
  },
  "21": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "22": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "23": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "24": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "25": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "26": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "27": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "28": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "29": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "30": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "31": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "32": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "33": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "34": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "35": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "36": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "37": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "38": {
    "sqft": 1627.5,
    "sqm": 151.2
  },
  "39": {
    "sqft": 1627.5,
    "sqm": 151.2
  },
  "40": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "41": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "42": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "43": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "44": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "45": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "46": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "47": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "48": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "49": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "50": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "51": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "52": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "53": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "54": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "55": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "56": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "57": {
    "sqft": 1550,
    "sqm": 144
  },
  "58": {
    "sqft": 1550,
    "sqm": 144
  },
  "59": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "60": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "61": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "62": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "63": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "64": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "65": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "66": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "67": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "68": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "69": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "70": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "71": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "72": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "73": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "74": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "75": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "76": {
    "sqft": 1627.5,
    "sqm": 151.2
  },
  "77": {
    "sqft": 1627.5,
    "sqm": 151.2
  },
  "78": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "79": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "80": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "81": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "82": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "83": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "84": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "85": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "86": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "87": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "88": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "89": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "90": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "91": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "92": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "93": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "94": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "95": {
    "sqft": 1550,
    "sqm": 144
  },
  "96": {
    "sqft": 1550,
    "sqm": 144
  },
  "97": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "98": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "99": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "100": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "101": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "102": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "103": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "104": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "105": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "106": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "107": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "108": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "109": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "110": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "111": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "112": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "113": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "114": {
    "sqft": 1627.5,
    "sqm": 151.2
  },
  "115": {
    "sqft": 1264.54,
    "sqm": 117.48
  },
  "116": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "117": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "118": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "119": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "120": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "121": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "122": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "123": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "124": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "125": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "126": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "127": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "128": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "129": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "130": {
    "sqft": 1705,
    "sqm": 158.4
  },
  "131": {
    "sqft": 1550,
    "sqm": 144
  },
  "132": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "133": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "134": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "135": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "136": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "137": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "138": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "139": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "140": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "141": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "142": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "143": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "144": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "145": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "146": {
    "sqft": 1149.58,
    "sqm": 106.8
  },
  "147": {
    "sqft": 1149.58,
    "sqm": 106.8
  },
  "148": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "149": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "150": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "151": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "152": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "153": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "154": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "155": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "156": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "157": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "158": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "159": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "160": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "161": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "162": {
    "sqft": 1550,
    "sqm": 144
  },
  "163": {
    "sqft": 1550,
    "sqm": 144
  },
  "164": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "165": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "166": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "167": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "168": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "169": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "170": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "171": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "172": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "173": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "174": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "175": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "176": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "177": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "178": {
    "sqft": 1149.58,
    "sqm": 106.8
  },
  "179": {
    "sqft": 1149.58,
    "sqm": 106.8
  },
  "180": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "181": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "182": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "183": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "184": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "185": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "186": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "187": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "188": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "189": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "190": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "191": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "192": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "193": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "194": {
    "sqft": 1550,
    "sqm": 144
  },
  "195": {
    "sqft": 1653.34,
    "sqm": 153.6
  },
  "196": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "197": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "198": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "199": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "200": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "201": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "202": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "203": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "204": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "205": {
    "sqft": 1240,
    "sqm": 115.2
  },
  "206": {
    "sqft": 1430.09,
    "sqm": 132.86
  },
  "207": {
    "sqft": 935.81,
    "sqm": 86.94
  },
  "208": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "209": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "210": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "211": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "212": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "213": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "214": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "215": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "216": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "217": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "218": {
    "sqft": 1550,
    "sqm": 144
  },
  "219": {
    "sqft": 1550,
    "sqm": 144
  },
  "220": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "221": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "222": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "223": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "224": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "225": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "226": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "227": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "228": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "229": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "230": {
    "sqft": 731.08,
    "sqm": 67.92
  },
  "231": {
    "sqft": 1338.71,
    "sqm": 124.37
  },
  "232": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "233": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "234": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "235": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "236": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "237": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "238": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "239": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "240": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "241": {
    "sqft": 1550,
    "sqm": 144
  },
  "242": {
    "sqft": 1550,
    "sqm": 144
  },
  "243": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "244": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "245": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "246": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "247": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "248": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "249": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "250": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "251": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "252": {
    "sqft": 1059.28,
    "sqm": 98.41
  },
  "253": {
    "sqft": 1787.13,
    "sqm": 166.03
  },
  "254": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "255": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "256": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "257": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "258": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "259": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "260": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "261": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "262": {
    "sqft": 1550,
    "sqm": 144
  },
  "263": {
    "sqft": 1550,
    "sqm": 144
  },
  "264": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "265": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "266": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "267": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "268": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "269": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "270": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "271": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "272": {
    "sqft": 1507.7,
    "sqm": 140.07
  },
  "273": {
    "sqft": 1073.7,
    "sqm": 99.75
  },
  "274": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "275": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "276": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "277": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "278": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "279": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "280": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "281": {
    "sqft": 1278.75,
    "sqm": 118.8
  },
  "282": {
    "sqft": 1550,
    "sqm": 144
  },
  "283": {
    "sqft": 1550,
    "sqm": 144
  },
  "284": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "285": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "286": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "287": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "288": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "289": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "290": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "291": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "292": {
    "sqft": 923.33,
    "sqm": 85.78
  },
  "293": {
    "sqft": 1416.74,
    "sqm": 131.62
  },
  "294": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "295": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "296": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "297": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "298": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "299": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "300": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "301": {
    "sqft": 1550,
    "sqm": 144
  },
  "302": {
    "sqft": 1550,
    "sqm": 144
  },
  "303": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "304": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "305": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "306": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "307": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "308": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "309": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "310": {
    "sqft": 1124.29,
    "sqm": 104.45
  },
  "311": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "312": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "313": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "314": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "315": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "316": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "317": {
    "sqft": 1162.5,
    "sqm": 108
  },
  "318": {
    "sqft": 1769.8,
    "sqm": 164.42
  }
};
  let PLOT_DIMENSIONS = {
  "1": {
    "left": 12.6,
    "right": 12.6,
    "top": 12,
    "bottom": 12
  },
  "2": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "3": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "4": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "5": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "6": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "7": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "8": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "9": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "10": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "11": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "12": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "13": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "14": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "15": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "16": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "17": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "18": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "19": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "20": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "21": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "22": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "23": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "24": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "25": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "26": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "27": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "28": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "29": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "30": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "31": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "32": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "33": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "34": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "35": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "36": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "37": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "38": {
    "left": 12.6,
    "right": 12.6,
    "top": 12,
    "bottom": 12
  },
  "39": {
    "left": 12.6,
    "right": 12.6,
    "top": 12,
    "bottom": 12
  },
  "40": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "41": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "42": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "43": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "44": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "45": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "46": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "47": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "48": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "49": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "50": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "51": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "52": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "53": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "54": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "55": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "56": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "57": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "58": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "59": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "60": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "61": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "62": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "63": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "64": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "65": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "66": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "67": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "68": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "69": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "70": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "71": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "72": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "73": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "74": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "75": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "76": {
    "left": 12.6,
    "right": 12.6,
    "top": 12,
    "bottom": 12
  },
  "77": {
    "left": 12.6,
    "right": 12.6,
    "top": 12,
    "bottom": 12
  },
  "78": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "79": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "80": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "81": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "82": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "83": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "84": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "85": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "86": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "87": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "88": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "89": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "90": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "91": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "92": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "93": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "94": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "95": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "96": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "97": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "98": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "99": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "100": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "101": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "102": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "103": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "104": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "105": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "106": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "107": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "108": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "109": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "110": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "111": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "112": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "113": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "114": {
    "left": 12.6,
    "right": 12.6,
    "top": 12,
    "bottom": 12
  },
  "115": {
    "left": 8.9,
    "right": 8.9,
    "top": 13.2,
    "bottom": 13.2
  },
  "116": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "117": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "118": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "119": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "120": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "121": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "122": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "123": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "124": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "125": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "126": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "127": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "128": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "129": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "130": {
    "left": 12,
    "right": 12,
    "top": 13.2,
    "bottom": 13.2
  },
  "131": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "132": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "133": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "134": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "135": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "136": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "137": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "138": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "139": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "140": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "141": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "142": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "143": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "144": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "145": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "146": {
    "left": 8.9,
    "right": 8.9,
    "top": 12,
    "bottom": 12
  },
  "147": {
    "left": 8.9,
    "right": 8.9,
    "top": 12,
    "bottom": 12
  },
  "148": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "149": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "150": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "151": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "152": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "153": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "154": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "155": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "156": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "157": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "158": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "159": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "160": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "161": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "162": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "163": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "164": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "165": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "166": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "167": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "168": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "169": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "170": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "171": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "172": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "173": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "174": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "175": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "176": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "177": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "178": {
    "left": 8.9,
    "right": 8.9,
    "top": 12,
    "bottom": 12
  },
  "179": {
    "left": 8.9,
    "right": 8.9,
    "top": 12,
    "bottom": 12
  },
  "180": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "181": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "182": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "183": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "184": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "185": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "186": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "187": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "188": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "189": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "190": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "191": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "192": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "193": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "194": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "195": {
    "left": 12,
    "right": 12,
    "top": 12.8,
    "bottom": 12.8
  },
  "196": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "197": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "198": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "199": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "200": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "201": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "202": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "203": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "204": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "205": {
    "left": 9,
    "right": 9,
    "top": 12.8,
    "bottom": 12.8
  },
  "206": {
    "left": 9.8,
    "right": 11.5,
    "top": 12.8,
    "bottom": 12.15
  },
  "207": {
    "left": 6.1,
    "right": 8.3,
    "top": 12,
    "bottom": 12.15
  },
  "208": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "209": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "210": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "211": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "212": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "213": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "214": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "215": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "216": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "217": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "218": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "219": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "220": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "221": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "222": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "223": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "224": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "225": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "226": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "227": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "228": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "229": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "230": {
    "left": 5.15,
    "right": 6.1,
    "top": 12,
    "bottom": 12.15
  },
  "231": {
    "left": 9.1,
    "right": 11.5,
    "top": 12,
    "bottom": 12.15
  },
  "232": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "233": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "234": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "235": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "236": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "237": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "238": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "239": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "240": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "241": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "242": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "243": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "244": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "245": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "246": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "247": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "248": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "249": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "250": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "251": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "252": {
    "left": 7.2,
    "right": 9.1,
    "top": 12,
    "bottom": 12.15
  },
  "253": {
    "left": 12.5,
    "right": 15,
    "top": 12,
    "bottom": 12.15
  },
  "254": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "255": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "256": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "257": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "258": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "259": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "260": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "261": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "262": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "263": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "264": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "265": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "266": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "267": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "268": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "269": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "270": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "271": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "272": {
    "left": 10.7,
    "right": 12.5,
    "top": 12,
    "bottom": 12.15
  },
  "273": {
    "left": 6.3,
    "right": 8.7,
    "top": 13.2,
    "bottom": 13.4
  },
  "274": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "275": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "276": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "277": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "278": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "279": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "280": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "281": {
    "left": 9,
    "right": 9,
    "top": 13.2,
    "bottom": 13.2
  },
  "282": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "283": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "284": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "285": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "286": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "287": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "288": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "289": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "290": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "291": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "292": {
    "left": 4.2,
    "right": 8.7,
    "top": 13.2,
    "bottom": 13.4
  },
  "293": {
    "left": 9.8,
    "right": 12,
    "top": 12,
    "bottom": 12.15
  },
  "294": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "295": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "296": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "297": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "298": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "299": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "300": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "301": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "302": {
    "left": 12,
    "right": 12,
    "top": 12,
    "bottom": 12
  },
  "303": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "304": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "305": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "306": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "307": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "308": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "309": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "310": {
    "left": 7.5,
    "right": 9.8,
    "top": 12,
    "bottom": 12.15
  },
  "311": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "312": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "313": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "314": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "315": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "316": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "317": {
    "left": 9,
    "right": 9,
    "top": 12,
    "bottom": 12
  },
  "318": {
    "left": 12.7,
    "right": 14.5,
    "top": 12,
    "bottom": 12.18
  }
};

  function createPlotData(id) {
  const isRoad = id.includes('Road') || id.includes('Meter');
  const isAmenity = isRoad || isNaN(parseInt(id));

  let displayName = id;
  if (id.startsWith('9 Meter Road')) displayName = '9 Meter Road';


  let cat = 'residential';
  if (isAmenity) {
    if (isRoad) cat = 'road';
    else if (id === 'ENTRANCE') cat = 'commercial';
    else if (id === 'Common Area') cat = 'common';
    else cat = 'amenity';
  } else {
    cat = getCategory(parseInt(id));
  }

  const idNum = parseInt(id);
  const area = PLOT_AREAS[idNum];
  plotData[id] = {
    id: id, displayName: displayName, x: 0, z: 0, plotW: 10, plotH: 10,
    area_sqm: area ? area.sqm : 0, area_sqft: area ? area.sqft : 0, dimLabel: null,
    irregular: isAmenity || cat === 'corner',
    status: isAmenity ? 'not_for_sale' : getStatus(parseInt(id)),
    category: cat
  };
}

import { supabase } from '@/lib/supabase';

// Extract slug from URL (e.g. /view/sri-lakshmi)
const pathSegments = window.location.pathname.split('/');
const slug = pathSegments[pathSegments.length - 1] || 'sri-lakshmi';

let project = null;

if (supabase) {
  const { data: fetchedProject, error: projError } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single();

  if (fetchedProject) {
    project = fetchedProject;
  }
}

if (!project) {
  // Ultra-robust multi-tenant fallback if projects table is empty or RLS is blocking
  if (slug === 'gvk-enclave' || slug === 'gvk') {
    project = {
      id: '22222222-2222-2222-2222-222222222222', // Unique ID for GVK Enclave
      slug: 'gvk-enclave',
      name: 'GVK Enclave',
      layout_image_url: '/blueprint.svg',
      plane_w: 300,
      plane_h: 139
    };
  } else {
    // Default to Sri Lakshmi
    project = {
      id: '13d58832-b884-470f-9b22-9fa72fdb59bf', // Correct project_id of Sri Lakshmi in Supabase
      slug: 'sri-lakshmi',
      name: 'Sri Lakshmi Anjaneya Gardens',
      layout_image_url: '/blueprint_old.svg',
      plane_w: 300,
      plane_h: 139
    };
  }
}

window.CURRENT_PROJECT_ID = project?.id;
window.CURRENT_PROJECT_NAME = project?.name;


  let themeConfig = {};
  if (project?.theme_config) {
    try {
      themeConfig = typeof project.theme_config === 'string' ? JSON.parse(project.theme_config) : project.theme_config;
    } catch(e) {}
  }
  
  // Apply theme color dynamically via CSS variables
  if (themeConfig.theme_color) {
    document.documentElement.style.setProperty('--brand-color', themeConfig.theme_color);
    document.documentElement.style.setProperty('--accent-color', themeConfig.theme_color);
  }

  if (project?.id) {
  if (project.plane_w) PLANE_W = Number(project.plane_w);
  if (project.plane_h) PLANE_H = Number(project.plane_h);

  if (supabase) {
    const { data: files } = await supabase.storage.from('project_media').list(project.id);
    if (files && files.length > 0) {
      const validFiles = files.filter(f => !f.name.startsWith('.'));
      if (validFiles.length > 0) {
        const grid = document.getElementById('gallery-grid');
        if (grid) {
          grid.innerHTML = '';
          validFiles.forEach(f => {
            const img = document.createElement('img');
            img.src = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project_media/${project.id}/${f.name}`;
            img.alt = f.name;
            img.loading = "lazy";
            img.decoding = "async";
            grid.appendChild(img);
          });
        }
      }
    }
  }
}

let rawPlots = null;
if (supabase) {
  const { data, error } = await supabase
    .from('plots')
    .select('*')
    .eq('project_id', project?.id);
    
  if (error) console.error("Error fetching plots:", error);
  rawPlots = data;
}

const manualCoordinates = {};
if (slug === 'gvk-enclave' || slug === 'gvk') {
  Object.assign(manualCoordinates, {
  "100": [
    0.24976,
    0.46638,
    0.25987,
    0.46643,
    0.25992,
    0.4764,
    0.24982,
    0.47647
  ],
  "101": [
    0.24977,
    0.4563,
    0.25988,
    0.45625,
    0.2599,
    0.46637,
    0.24978,
    0.4663
  ],
  "102": [
    0.24975,
    0.44619,
    0.25989,
    0.44614,
    0.25988,
    0.45623,
    0.24976,
    0.45625
  ],
  "103": [
    0.24978,
    0.43607,
    0.25986,
    0.43609,
    0.25988,
    0.44607,
    0.24976,
    0.44613
  ],
  "104": [
    0.24977,
    0.42588,
    0.25986,
    0.42592,
    0.25989,
    0.43601,
    0.24977,
    0.43599
  ],
  "105": [
    0.2498,
    0.41575,
    0.2599,
    0.41583,
    0.25986,
    0.42588,
    0.24978,
    0.4258
  ],
  "106": [
    0.24979,
    0.40566,
    0.25989,
    0.40568,
    0.25994,
    0.4158,
    0.24981,
    0.41568
  ],
  "107": [
    0.2498,
    0.39554,
    0.25988,
    0.39554,
    0.25989,
    0.4056,
    0.24977,
    0.40559
  ],
  "108": [
    0.24977,
    0.38539,
    0.25986,
    0.38546,
    0.2599,
    0.39549,
    0.24982,
    0.39547
  ],
  "109": [
    0.24975,
    0.37524,
    0.25985,
    0.3753,
    0.25985,
    0.38536,
    0.24979,
    0.38533
  ],
  "110": [
    0.24978,
    0.36512,
    0.25989,
    0.36508,
    0.25987,
    0.37523,
    0.24975,
    0.37517
  ],
  "111": [
    0.24977,
    0.35493,
    0.25988,
    0.35494,
    0.25989,
    0.36503,
    0.24979,
    0.36503
  ],
  "112": [
    0.24977,
    0.34489,
    0.25983,
    0.34484,
    0.25988,
    0.35491,
    0.24976,
    0.35489
  ],
  "113": [
    0.24979,
    0.33473,
    0.25987,
    0.33471,
    0.25986,
    0.34475,
    0.24976,
    0.34488
  ],
  "114": [
    0.24974,
    0.31961,
    0.2599,
    0.31964,
    0.25989,
    0.33465,
    0.24977,
    0.33465
  ],
  "115": [
    0.22843,
    0.35454,
    0.23964,
    0.35452,
    0.23969,
    0.36507,
    0.22848,
    0.36507
  ],
  "116": [
    0.22845,
    0.36513,
    0.23973,
    0.36513,
    0.23969,
    0.37525,
    0.22856,
    0.37525
  ],
  "117": [
    0.22856,
    0.37527,
    0.23969,
    0.37528,
    0.2397,
    0.38537,
    0.2285,
    0.38531
  ],
  "118": [
    0.2285,
    0.38536,
    0.2397,
    0.3854,
    0.23969,
    0.39545,
    0.22855,
    0.39536
  ],
  "119": [
    0.22854,
    0.39548,
    0.23967,
    0.39548,
    0.23968,
    0.40562,
    0.22851,
    0.40564
  ],
  "120": [
    0.22849,
    0.40567,
    0.23968,
    0.40567,
    0.23968,
    0.41569,
    0.22851,
    0.41565
  ],
  "121": [
    0.2285,
    0.41568,
    0.23964,
    0.41573,
    0.23968,
    0.42579,
    0.22847,
    0.42581
  ],
  "122": [
    0.22847,
    0.42583,
    0.23966,
    0.42583,
    0.23966,
    0.43595,
    0.2285,
    0.43592
  ],
  "123": [
    0.22849,
    0.43596,
    0.23965,
    0.436,
    0.2397,
    0.44616,
    0.22852,
    0.44613
  ],
  "124": [
    0.2285,
    0.44615,
    0.23969,
    0.44619,
    0.2397,
    0.45631,
    0.22853,
    0.45623
  ],
  "125": [
    0.22853,
    0.45627,
    0.2397,
    0.45636,
    0.23973,
    0.46644,
    0.22855,
    0.46639
  ],
  "126": [
    0.22854,
    0.46644,
    0.23972,
    0.46649,
    0.23971,
    0.47645,
    0.22852,
    0.47645
  ],
  "127": [
    0.22852,
    0.4765,
    0.2397,
    0.47647,
    0.23968,
    0.48667,
    0.22853,
    0.48664
  ],
  "128": [
    0.22853,
    0.48666,
    0.23968,
    0.48669,
    0.23971,
    0.49678,
    0.22852,
    0.4968
  ],
  "129": [
    0.22852,
    0.49682,
    0.23968,
    0.49683,
    0.23971,
    0.50701,
    0.22849,
    0.50684
  ],
    "130": [
      0.22849,
      0.50689,
      0.2397,
      0.50704,
      0.23973,
      0.52048,
      0.22849,
      0.52035
    ],
  "131": [
    0.21836,
    0.50688,
    0.22849,
    0.50688,
    0.22847,
    0.52039,
    0.21832,
    0.52029
  ],
  "132": [
    0.21835,
    0.4967,
    0.22847,
    0.4968,
    0.22846,
    0.50686,
    0.21837,
    0.5069,
  ],
  "133": [
    0.21836,
    0.48655,
    0.22846,
    0.48661,
    0.22847,
    0.49678,
    0.21838,
    0.49675
  ],
  "134": [
    0.21834,
    0.47642,
    0.22848,
    0.47642,
    0.22848,
    0.48655,
    0.21838,
    0.48654
  ],
  "135": [
    0.21836,
    0.46633,
    0.22847,
    0.4664,
    0.22847,
    0.47633,
    0.21832,
    0.47638
  ],
  "136": [
    0.21836,
    0.4562,
    0.22848,
    0.45622,
    0.22848,
    0.46625,
    0.21842,
    0.4663
  ],
  "137": [
    0.2184,
    0.44604,
    0.22846,
    0.44607,
    0.22848,
    0.45619,
    0.21839,
    0.45619
  ],
  "138": [
    0.21836,
    0.43592,
    0.22847,
    0.43592,
    0.22844,
    0.44598,
    0.21834,
    0.44607
  ],
  "139": [
    0.21832,
    0.4258,
    0.2284,
    0.4258,
    0.22842,
    0.43585,
    0.21837,
    0.43588
  ],
  "140": [
    0.21841,
    0.41577,
    0.22845,
    0.41573,
    0.2284,
    0.42574,
    0.21832,
    0.42576
  ],
  "141": [
    0.2184,
    0.40556,
    0.22845,
    0.40565,
    0.22845,
    0.41565,
    0.21837,
    0.41571
  ],
  "142": [
    0.21837,
    0.39545,
    0.2285,
    0.39545,
    0.22848,
    0.40558,
    0.21838,
    0.40551
  ],
  "143": [
    0.21835,
    0.3853,
    0.22847,
    0.38532,
    0.22846,
    0.39533,
    0.21838,
    0.39545
  ],
  "144": [
    0.21838,
    0.37518,
    0.22851,
    0.3752,
    0.22848,
    0.38523,
    0.21835,
    0.38527
  ],
  "145": [
    0.21835,
    0.36502,
    0.22844,
    0.36504,
    0.22848,
    0.37513,
    0.2184,
    0.37519
  ],
  "146": [
    0.21837,
    0.35459,
    0.22834,
    0.35455,
    0.22844,
    0.36501,
    0.21839,
    0.36498
  ],
  "147": [
    0.2006,
    0.35462,
    0.21072,
    0.35462,
    0.21081,
    0.36507,
    0.2006,
    0.36501
  ],
  "148": [
    0.20061,
    0.36509,
    0.2108,
    0.36509,
    0.21084,
    0.37522,
    0.20066,
    0.37513
  ],
  "149": [
    0.20065,
    0.37518,
    0.21084,
    0.37524,
    0.2108,
    0.38532,
    0.20064,
    0.38526
  ],
  "150": [
    0.20062,
    0.3853,
    0.21079,
    0.38536,
    0.21085,
    0.39548,
    0.20064,
    0.39539
  ],
  "151": [
    0.20062,
    0.39545,
    0.21083,
    0.39553,
    0.21077,
    0.40568,
    0.20069,
    0.40552
  ],
  "152": [
    0.20067,
    0.40559,
    0.21079,
    0.40575,
    0.21078,
    0.41572,
    0.20058,
    0.41574
  ],
  "153": [
    0.20055,
    0.41575,
    0.21076,
    0.41576,
    0.2108,
    0.42585,
    0.20057,
    0.42583
  ],
  "154": [
    0.20055,
    0.42587,
    0.2108,
    0.4259,
    0.21082,
    0.43594,
    0.20065,
    0.43597
  ],
  "155": [
    0.20065,
    0.43602,
    0.21081,
    0.436,
    0.21085,
    0.44621,
    0.20063,
    0.44603
  ],
  "156": [
    0.20062,
    0.44612,
    0.21081,
    0.44627,
    0.21083,
    0.45632,
    0.20065,
    0.45624
  ],
  "157": [
    0.20066,
    0.45627,
    0.21082,
    0.4564,
    0.21085,
    0.46639,
    0.20067,
    0.4663
  ],
  "158": [
    0.20066,
    0.46632,
    0.21085,
    0.46642,
    0.21082,
    0.47648,
    0.20062,
    0.47645
  ],
  "159": [
    0.20063,
    0.47654,
    0.21081,
    0.47655,
    0.21082,
    0.48664,
    0.20064,
    0.4866
  ],
  "160": [
    0.20066,
    0.48664,
    0.21082,
    0.48669,
    0.21079,
    0.49678,
    0.20065,
    0.49675
  ],
  "161": [
    0.20065,
    0.49678,
    0.21079,
    0.49682,
    0.21082,
    0.50697,
    0.20062,
    0.50688
  ],
  "162": [
    0.20062,
    0.50692,
    0.21082,
    0.50699,
    0.21084,
    0.52041,
    0.20063,
    0.52039
  ],
  "163": [
    0.19049,
    0.50689,
    0.20059,
    0.5069,
    0.2006,
    0.52042,
    0.1905,
    0.52042
  ],
  "164": [
    0.19053,
    0.49687,
    0.20061,
    0.49682,
    0.20057,
    0.50686,
    0.19049,
    0.50685
  ],
  "165": [
    0.19054,
    0.48673,
    0.20056,
    0.4867,
    0.2006,
    0.49677,
    0.19053,
    0.49683
  ],
  "166": [
    0.19057,
    0.47647,
    0.20056,
    0.47647,
    0.20058,
    0.48661,
    0.19054,
    0.48667
  ],
  "167": [
    0.19048,
    0.46632,
    0.20057,
    0.46632,
    0.20051,
    0.4764,
    0.19058,
    0.47637
  ],
  "168": [
    0.19051,
    0.45621,
    0.20061,
    0.45625,
    0.20062,
    0.46628,
    0.19049,
    0.46628
  ],
  "169": [
    0.19054,
    0.44604,
    0.20058,
    0.4461,
    0.20056,
    0.45619,
    0.19053,
    0.45617
  ],
  "170": [
    0.19055,
    0.43592,
    0.20062,
    0.43594,
    0.20058,
    0.446,
    0.19053,
    0.44602
  ],
  "171": [
    0.19049,
    0.42588,
    0.20052,
    0.42587,
    0.2006,
    0.43588,
    0.19054,
    0.4359
  ],
  "172": [
    0.19047,
    0.41569,
    0.20052,
    0.41569,
    0.20054,
    0.42583,
    0.19049,
    0.42583
  ],
  "173": [
    0.1905,
    0.40557,
    0.20067,
    0.40557,
    0.2005,
    0.41562,
    0.19052,
    0.41573
  ],
  "174": [
    0.1905,
    0.39545,
    0.20057,
    0.39542,
    0.20062,
    0.40551,
    0.19049,
    0.40553
  ],
  "175": [
    0.1905,
    0.3853,
    0.20055,
    0.38529,
    0.20058,
    0.39537,
    0.19049,
    0.39541
  ],
  "176": [
    0.19053,
    0.37518,
    0.20062,
    0.37522,
    0.2006,
    0.38528,
    0.19049,
    0.38528
  ],
  "177": [
    0.19054,
    0.36504,
    0.20052,
    0.36509,
    0.2006,
    0.37511,
    0.19049,
    0.37516
  ],
  "178": [
    0.19048,
    0.3546,
    0.2005,
    0.35462,
    0.20053,
    0.36495,
    0.19053,
    0.365
  ],
  "179": [
    0.17279,
    0.3546,
    0.18285,
    0.3546,
    0.1829,
    0.36512,
    0.17282,
    0.36508
  ],
  "180": [
    0.17281,
    0.36513,
    0.1829,
    0.3652,
    0.18293,
    0.37521,
    0.17285,
    0.37515
  ],
  "181": [
    0.17284,
    0.37522,
    0.18293,
    0.37532,
    0.18298,
    0.38534,
    0.1728,
    0.38534
  ],
  "182": [
    0.17281,
    0.38542,
    0.18295,
    0.38547,
    0.18295,
    0.39547,
    0.17279,
    0.39552
  ],
  "183": [
    0.17279,
    0.39556,
    0.18295,
    0.39553,
    0.18293,
    0.40557,
    0.17279,
    0.40554
  ],
  "184": [
    0.17279,
    0.40559,
    0.18292,
    0.4056,
    0.18294,
    0.41574,
    0.17278,
    0.41564
  ],
  "185": [
    0.17279,
    0.41572,
    0.18293,
    0.4158,
    0.18291,
    0.42581,
    0.17283,
    0.42576
  ],
  "186": [
    0.17283,
    0.42582,
    0.18289,
    0.42587,
    0.18296,
    0.43599,
    0.17284,
    0.43593
  ],
  "187": [
    0.17281,
    0.43603,
    0.18296,
    0.43608,
    0.18297,
    0.44614,
    0.17285,
    0.44614
  ],
  "188": [
    0.17285,
    0.44618,
    0.18296,
    0.44618,
    0.18297,
    0.45625,
    0.17284,
    0.45622
  ],
  "189": [
    0.17284,
    0.45631,
    0.18295,
    0.45635,
    0.18297,
    0.4665,
    0.17284,
    0.46637
  ],
  "190": [
    0.17285,
    0.46643,
    0.18294,
    0.46655,
    0.18296,
    0.47644,
    0.17282,
    0.47642
  ],
  "191": [
    0.17282,
    0.47654,
    0.18295,
    0.47654,
    0.18294,
    0.48678,
    0.17281,
    0.48659
  ],
  "192": [
    0.17282,
    0.48667,
    0.18291,
    0.48687,
    0.18292,
    0.49685,
    0.17286,
    0.49682
  ],
  "193": [
    0.17288,
    0.49689,
    0.18291,
    0.49694,
    0.18292,
    0.507,
    0.17279,
    0.50699
  ],
  "194": [
    0.1728,
    0.50706,
    0.18291,
    0.50706,
    0.18298,
    0.52043,
    0.17279,
    0.52031
  ],
  "195": [
    0.33338,
    0.53312,
    0.34335,
    0.5331,
    0.34341,
    0.5475,
    0.33333,
    0.54741
  ],
  "196": [
    0.33335,
    0.54747,
    0.3434,
    0.54757,
    0.34342,
    0.5576,
    0.33339,
    0.55757
  ],
  "197": [
    0.33341,
    0.55764,
    0.34344,
    0.55771,
    0.34344,
    0.56775,
    0.33338,
    0.56778
  ],
  "198": [
    0.33338,
    0.56786,
    0.34345,
    0.56778,
    0.34339,
    0.57785,
    0.33341,
    0.57793
  ],
  "199": [
    0.33341,
    0.57796,
    0.3434,
    0.57791,
    0.34339,
    0.588,
    0.33337,
    0.58805
  ],
  "200": [
    0.3334,
    0.58812,
    0.34339,
    0.58805,
    0.34339,
    0.5982,
    0.33334,
    0.59815
  ],
  "201": [
    0.33334,
    0.59817,
    0.3434,
    0.59824,
    0.3434,
    0.60826,
    0.33333,
    0.60826
  ],
  "202": [
    0.33332,
    0.60828,
    0.3434,
    0.60833,
    0.34339,
    0.61831,
    0.33335,
    0.61835
  ],
  "203": [
    0.33334,
    0.61839,
    0.3434,
    0.61836,
    0.34342,
    0.62853,
    0.33339,
    0.62849
  ],
  "204": [
    0.33339,
    0.62857,
    0.3434,
    0.62857,
    0.34341,
    0.6387,
    0.33334,
    0.63864
  ],
  "205": [
    0.33334,
    0.63872,
    0.34341,
    0.63875,
    0.34342,
    0.64885,
    0.33334,
    0.64877
  ],
  "206": [
    0.33335,
    0.64881,
    0.3434,
    0.64887,
    0.3434,
    0.6613,
    0.33339,
    0.65937
  ],
  "207": [
    0.31566,
    0.64883,
    0.32573,
    0.64866,
    0.32573,
    0.65724,
    0.31566,
    0.65488
  ],
  "208": [
    0.31569,
    0.6387,
    0.32575,
    0.63867,
    0.32571,
    0.64865,
    0.31567,
    0.64877
  ],
  "209": [
    0.3157,
    0.62857,
    0.32574,
    0.62856,
    0.32574,
    0.63864,
    0.31569,
    0.63868
  ],
  "210": [
    0.31567,
    0.61851,
    0.32572,
    0.61854,
    0.32572,
    0.6285,
    0.31568,
    0.62849
  ],
  "211": [
    0.3157,
    0.60828,
    0.32572,
    0.60829,
    0.32571,
    0.61843,
    0.31572,
    0.61845
  ],
  "212": [
    0.31567,
    0.59817,
    0.32573,
    0.59813,
    0.32572,
    0.60827,
    0.3157,
    0.60824
  ],
  "213": [
    0.31564,
    0.58804,
    0.32572,
    0.58801,
    0.32572,
    0.59811,
    0.31567,
    0.59816
  ],
  "214": [
    0.3157,
    0.57793,
    0.32574,
    0.57786,
    0.32575,
    0.58792,
    0.3157,
    0.58799
  ],
  "215": [
    0.31572,
    0.56774,
    0.32574,
    0.56774,
    0.32573,
    0.57777,
    0.31567,
    0.57784
  ],
  "216": [
    0.31569,
    0.55762,
    0.32575,
    0.55762,
    0.32574,
    0.56772,
    0.31566,
    0.5677
  ],
  "217": [
    0.31567,
    0.54749,
    0.32576,
    0.54745,
    0.32573,
    0.55754,
    0.31569,
    0.55759
  ],
  "218": [
    0.31566,
    0.53312,
    0.32574,
    0.53313,
    0.32576,
    0.54741,
    0.31567,
    0.54745
  ],
  "219": [
    0.30553,
    0.53309,
    0.31559,
    0.53307,
    0.3156,
    0.54741,
    0.30556,
    0.54743
  ],
  "220": [
    0.30557,
    0.54749,
    0.31563,
    0.54745,
    0.31564,
    0.55755,
    0.30557,
    0.55756
  ],
  "221": [
    0.30559,
    0.55762,
    0.31561,
    0.55764,
    0.31561,
    0.56765,
    0.30561,
    0.56776
  ],
  "222": [
    0.30559,
    0.56778,
    0.31561,
    0.56772,
    0.31563,
    0.5779,
    0.30556,
    0.57788
  ],
  "223": [
    0.30559,
    0.57797,
    0.31561,
    0.57799,
    0.31563,
    0.58802,
    0.30554,
    0.58804
  ],
  "224": [
    0.30555,
    0.58809,
    0.31562,
    0.58806,
    0.31564,
    0.59815,
    0.30554,
    0.59816
  ],
  "225": [
    0.30555,
    0.59818,
    0.31564,
    0.59817,
    0.31567,
    0.60826,
    0.30554,
    0.6083
  ],
  "226": [
    0.30555,
    0.60833,
    0.31563,
    0.6083,
    0.31567,
    0.61841,
    0.30556,
    0.61835
  ],
  "227": [
    0.30557,
    0.61844,
    0.31562,
    0.6185,
    0.31566,
    0.62847,
    0.30552,
    0.62858
  ],
  "228": [
    0.30554,
    0.62866,
    0.31563,
    0.62855,
    0.31565,
    0.63868,
    0.30556,
    0.63871
  ],
  "229": [
    0.30556,
    0.63875,
    0.31565,
    0.63874,
    0.31565,
    0.64877,
    0.30553,
    0.64878
  ],
  "230": [
    0.30555,
    0.64884,
    0.31563,
    0.64882,
    0.31565,
    0.65487,
    0.30551,
    0.65266
  ],
  "231": [
    0.28778,
    0.63866,
    0.29789,
    0.63868,
    0.29793,
    0.65089,
    0.2878,
    0.64871
  ],
  "232": [
    0.28779,
    0.62852,
    0.29787,
    0.62851,
    0.29791,
    0.63865,
    0.28779,
    0.63864
  ],
  "233": [
    0.28777,
    0.61834,
    0.2979,
    0.61838,
    0.29788,
    0.62848,
    0.28779,
    0.6285
  ],
  "234": [
    0.28778,
    0.60824,
    0.29787,
    0.6082,
    0.29789,
    0.61834,
    0.28777,
    0.61832
  ],
  "235": [
    0.28775,
    0.59811,
    0.29788,
    0.59812,
    0.29789,
    0.60813,
    0.28778,
    0.6082
  ],
  "236": [
    0.28776,
    0.58801,
    0.29789,
    0.58796,
    0.29787,
    0.5981,
    0.28775,
    0.59807
  ],
  "237": [
    0.28778,
    0.57789,
    0.29785,
    0.57787,
    0.29788,
    0.58791,
    0.28778,
    0.58798
  ],
  "238": [
    0.28779,
    0.56772,
    0.29789,
    0.56768,
    0.29787,
    0.57785,
    0.28779,
    0.57785
  ],
  "239": [
    0.28785,
    0.55763,
    0.2979,
    0.55759,
    0.29789,
    0.56761,
    0.2878,
    0.56767
  ],
  "240": [
    0.28782,
    0.54752,
    0.29789,
    0.54746,
    0.29789,
    0.55758,
    0.28779,
    0.55757
  ],
  "241": [
    0.28776,
    0.53313,
    0.29786,
    0.53315,
    0.2979,
    0.54739,
    0.2878,
    0.54743
  ],
  "242": [
    0.27771,
    0.5332,
    0.28772,
    0.53316,
    0.28775,
    0.54746,
    0.27767,
    0.54741
  ],
  "243": [
    0.27769,
    0.54747,
    0.28773,
    0.54752,
    0.28775,
    0.55759,
    0.2777,
    0.55759
  ],
  "244": [
    0.27774,
    0.55772,
    0.28775,
    0.55772,
    0.28775,
    0.56767,
    0.2777,
    0.56776
  ],
  "245": [
    0.27771,
    0.56782,
    0.28775,
    0.56772,
    0.28778,
    0.57786,
    0.27767,
    0.57787
  ],
  "246": [
    0.27771,
    0.57796,
    0.28775,
    0.57796,
    0.28773,
    0.58799,
    0.27769,
    0.58798
  ],
  "247": [
    0.27772,
    0.58808,
    0.28773,
    0.58808,
    0.28769,
    0.5981,
    0.27773,
    0.5981
  ],
  "248": [
    0.27771,
    0.59815,
    0.28771,
    0.59814,
    0.28774,
    0.60825,
    0.2777,
    0.60825
  ],
  "249": [
    0.2777,
    0.60832,
    0.28772,
    0.6083,
    0.28772,
    0.6183,
    0.2777,
    0.61839
  ],
  "250": [
    0.2777,
    0.61843,
    0.28773,
    0.61834,
    0.28775,
    0.62852,
    0.27769,
    0.62857
  ],
  "251": [
    0.2777,
    0.62866,
    0.28772,
    0.6286,
    0.28774,
    0.63867,
    0.2777,
    0.63866
  ],
  "252": [
    0.27772,
    0.63873,
    0.28774,
    0.63871,
    0.28774,
    0.64861,
    0.27779,
    0.64626
  ],
  "253": [
    0.25997,
    0.62854,
    0.27003,
    0.62852,
    0.27008,
    0.6444,
    0.25994,
    0.64213
  ],
  "254": [
    0.25994,
    0.61836,
    0.27003,
    0.61837,
    0.27004,
    0.62846,
    0.25995,
    0.62846
  ],
  "255": [
    0.25994,
    0.60825,
    0.27003,
    0.60827,
    0.27003,
    0.61827,
    0.25996,
    0.61832
  ],
  "256": [
    0.25994,
    0.59805,
    0.27004,
    0.59809,
    0.27003,
    0.60819,
    0.25994,
    0.60818
  ],
  "257": [
    0.25994,
    0.58803,
    0.27004,
    0.58799,
    0.27004,
    0.59803,
    0.25995,
    0.59803
  ],
  "258": [
    0.25996,
    0.57783,
    0.27005,
    0.57784,
    0.27002,
    0.58796,
    0.25993,
    0.58797
  ],
  "259": [
    0.25998,
    0.56773,
    0.27007,
    0.56772,
    0.27003,
    0.57777,
    0.25996,
    0.57777
  ],
  "260": [
    0.25995,
    0.55759,
    0.27005,
    0.55763,
    0.27006,
    0.56766,
    0.25997,
    0.56766
  ],
  "261": [
    0.26,
    0.54751,
    0.27006,
    0.54753,
    0.27005,
    0.55757,
    0.25996,
    0.55756
  ],
  "262": [
    0.25987,
    0.53314,
    0.27007,
    0.53312,
    0.27004,
    0.54746,
    0.25995,
    0.54739
  ],
  "263": [
    0.24979,
    0.53317,
    0.25977,
    0.53315,
    0.25989,
    0.54737,
    0.24981,
    0.54742
  ],
  "264": [
    0.24982,
    0.54746,
    0.25992,
    0.54741,
    0.2599,
    0.55754,
    0.24978,
    0.55756
  ],
  "265": [
    0.2498,
    0.55761,
    0.25991,
    0.55759,
    0.2599,
    0.56772,
    0.24978,
    0.56774
  ],
  "266": [
    0.24981,
    0.5678,
    0.2599,
    0.56778,
    0.2599,
    0.57778,
    0.24981,
    0.57785
  ],
  "267": [
    0.24985,
    0.57792,
    0.2599,
    0.57787,
    0.25988,
    0.58797,
    0.24976,
    0.58798
  ],
  "268": [
    0.2498,
    0.58804,
    0.25989,
    0.58803,
    0.25991,
    0.59801,
    0.24974,
    0.5981
  ],
  "269": [
    0.24977,
    0.59818,
    0.25989,
    0.59807,
    0.25989,
    0.60815,
    0.24981,
    0.60826
  ],
  "270": [
    0.24982,
    0.60833,
    0.25987,
    0.60822,
    0.25989,
    0.61828,
    0.24979,
    0.61833
  ],
  "271": [
    0.24983,
    0.61838,
    0.25986,
    0.61832,
    0.25987,
    0.62841,
    0.2498,
    0.62839
  ],
  "272": [
    0.2498,
    0.62844,
    0.25988,
    0.62847,
    0.25988,
    0.64212,
    0.24978,
    0.63974
  ],
  "273": [
    0.22866,
    0.62852,
    0.23965,
    0.62847,
    0.23965,
    0.63743,
    0.22851,
    0.63495
  ],
  "274": [
    0.22855,
    0.61841,
    0.23963,
    0.61839,
    0.23964,
    0.62839,
    0.22859,
    0.62847
  ],
  "275": [
    0.22857,
    0.6083,
    0.23963,
    0.60823,
    0.23961,
    0.61828,
    0.22855,
    0.61832
  ],
  "276": [
    0.22861,
    0.59821,
    0.23968,
    0.59821,
    0.23965,
    0.6081,
    0.22858,
    0.60817
  ],
  "277": [
    0.22855,
    0.58807,
    0.23965,
    0.58807,
    0.23963,
    0.59817,
    0.22858,
    0.59803
  ],
  "278": [
    0.22856,
    0.57794,
    0.23965,
    0.57788,
    0.23965,
    0.58799,
    0.22856,
    0.58799
  ],
  "279": [
    0.22857,
    0.56774,
    0.23964,
    0.56777,
    0.23962,
    0.57775,
    0.22852,
    0.57776
  ],
  "280": [
    0.22859,
    0.55766,
    0.23965,
    0.55774,
    0.23962,
    0.56766,
    0.22858,
    0.56768
  ],
  "281": [
    0.22856,
    0.5475,
    0.23965,
    0.54747,
    0.23963,
    0.55764,
    0.22857,
    0.55757
  ],
  "282": [
    0.22847,
    0.53316,
    0.23967,
    0.5331,
    0.23965,
    0.54742,
    0.22856,
    0.54743
  ],
  "283": [
    0.21844,
    0.53315,
    0.22841,
    0.53313,
    0.22849,
    0.54744,
    0.21839,
    0.54743
  ],
  "284": [
    0.21838,
    0.5475,
    0.22848,
    0.54748,
    0.22849,
    0.55757,
    0.21837,
    0.55762
  ],
  "285": [
    0.21837,
    0.55764,
    0.2285,
    0.55765,
    0.22851,
    0.56768,
    0.21835,
    0.56766
  ],
  "286": [
    0.21837,
    0.56769,
    0.22851,
    0.56773,
    0.22847,
    0.57781,
    0.21842,
    0.57784
  ],
  "287": [
    0.21843,
    0.57796,
    0.22847,
    0.57791,
    0.2285,
    0.58795,
    0.21837,
    0.58797
  ],
  "288": [
    0.21838,
    0.58802,
    0.22849,
    0.58801,
    0.22848,
    0.5981,
    0.2184,
    0.59809
  ],
  "289": [
    0.21839,
    0.59817,
    0.22848,
    0.59817,
    0.22849,
    0.6082,
    0.21838,
    0.60827
  ],
  "290": [
    0.21839,
    0.60838,
    0.22847,
    0.60828,
    0.22851,
    0.61837,
    0.2184,
    0.61837
  ],
  "291": [
    0.21842,
    0.61849,
    0.22847,
    0.61847,
    0.22849,
    0.62852,
    0.21834,
    0.62853
  ],
  "292": [
    0.21833,
    0.62861,
    0.2285,
    0.6286,
    0.22847,
    0.63489,
    0.21837,
    0.63257
  ],
  "293": [
    0.20059,
    0.61831,
    0.21075,
    0.61836,
    0.21074,
    0.63076,
    0.20068,
    0.62842
  ],
  "294": [
    0.2007,
    0.6083,
    0.21079,
    0.60825,
    0.21074,
    0.61829,
    0.2006,
    0.61828
  ],
  "295": [
    0.20057,
    0.59806,
    0.21073,
    0.59811,
    0.21076,
    0.60816,
    0.20069,
    0.60821
  ],
  "296": [
    0.20065,
    0.58803,
    0.21075,
    0.58801,
    0.21072,
    0.59805,
    0.20057,
    0.59802
  ],
  "297": [
    0.20067,
    0.57787,
    0.21078,
    0.57784,
    0.21074,
    0.58792,
    0.20066,
    0.58797
  ],
  "298": [
    0.20066,
    0.56771,
    0.21074,
    0.5677,
    0.21074,
    0.57776,
    0.20069,
    0.57781
  ],
  "299": [
    0.20064,
    0.55764,
    0.21078,
    0.5576,
    0.21071,
    0.56763,
    0.20067,
    0.56766
  ],
  "300": [
    0.20065,
    0.54749,
    0.21074,
    0.54744,
    0.21076,
    0.5575,
    0.20066,
    0.55756
  ],
  "301": [
    0.20066,
    0.53313,
    0.21076,
    0.53316,
    0.21072,
    0.54738,
    0.20068,
    0.5474
  ],
  "302": [
    0.19051,
    0.53316,
    0.20059,
    0.53314,
    0.2006,
    0.54739,
    0.19053,
    0.54744
  ],
  "303": [
    0.19053,
    0.5475,
    0.20059,
    0.54747,
    0.2006,
    0.55758,
    0.1905,
    0.55757
  ],
  "304": [
    0.19052,
    0.55765,
    0.20058,
    0.55763,
    0.20062,
    0.56768,
    0.19051,
    0.5677
  ],
  "305": [
    0.19052,
    0.56775,
    0.20061,
    0.56773,
    0.20064,
    0.57782,
    0.19052,
    0.57784
  ],
  "306": [
    0.19053,
    0.5779,
    0.20063,
    0.57788,
    0.2006,
    0.58794,
    0.1905,
    0.58797
  ],
  "307": [
    0.19051,
    0.58802,
    0.20061,
    0.58799,
    0.20053,
    0.59803,
    0.19053,
    0.59809
  ],
  "308": [
    0.19055,
    0.59816,
    0.20053,
    0.5981,
    0.20061,
    0.60822,
    0.19052,
    0.60823
  ],
  "309": [
    0.19054,
    0.60826,
    0.20063,
    0.60824,
    0.20053,
    0.6183,
    0.19056,
    0.61844
  ],
  "310": [
    0.19058,
    0.61851,
    0.20053,
    0.61835,
    0.2006,
    0.62842,
    0.1906,
    0.62617
  ],
  "311": [
    0.1728,
    0.53309,
    0.18288,
    0.53315,
    0.18293,
    0.54742,
    0.17287,
    0.54742
  ],
  "312": [
    0.17288,
    0.54748,
    0.1829,
    0.5475,
    0.18293,
    0.55759,
    0.17283,
    0.55758
  ],
  "313": [
    0.17284,
    0.5576,
    0.18292,
    0.55765,
    0.18293,
    0.56772,
    0.17282,
    0.56773
  ],
  "314": [
    0.17281,
    0.56777,
    0.1829,
    0.56775,
    0.18293,
    0.57784,
    0.17283,
    0.57786
  ],
  "315": [
    0.17285,
    0.57796,
    0.18289,
    0.57794,
    0.18291,
    0.58804,
    0.17286,
    0.588
  ],
  "316": [
    0.17284,
    0.58805,
    0.18291,
    0.58809,
    0.18293,
    0.59823,
    0.17285,
    0.59811
  ],
  "317": [
    0.17285,
    0.59816,
    0.18292,
    0.59823,
    0.1829,
    0.60824,
    0.17278,
    0.60824
  ],
  "318": [
    0.1728,
    0.60831,
    0.17282,
    0.62186,
    0.18287,
    0.62398,
    0.1829,
    0.60834
  ],
  "02": [
    0.31562,
    0.33461,
    0.32584,
    0.33457,
    0.32586,
    0.34478,
    0.31572,
    0.34475
  ],
  "03": [
    0.31572,
    0.34475,
    0.32586,
    0.34478,
    0.32585,
    0.35486,
    0.31573,
    0.35483
  ],
  "04": [
    0.31573,
    0.35483,
    0.32585,
    0.35486,
    0.32586,
    0.36499,
    0.31575,
    0.36493
  ],
  "05": [
    0.31575,
    0.36493,
    0.32586,
    0.36499,
    0.32583,
    0.37511,
    0.31569,
    0.37514
  ],
  "06": [
    0.31569,
    0.37514,
    0.32583,
    0.37511,
    0.32576,
    0.38527,
    0.31575,
    0.38525
  ],
  "07": [
    0.31575,
    0.38525,
    0.32576,
    0.38527,
    0.3258,
    0.39545,
    0.3157,
    0.39541
  ],
  "08": [
    0.3157,
    0.39541,
    0.3258,
    0.39545,
    0.32578,
    0.40554,
    0.31566,
    0.40557
  ],
  "09": [
    0.31566,
    0.40557,
    0.32578,
    0.40554,
    0.32582,
    0.41571,
    0.31561,
    0.41581
  ],
  "010": [
    0.32582,
    0.41571,
    0.31561,
    0.41581,
    0.31561,
    0.42592,
    0.3258,
    0.42585
  ],
  "011": [
    0.31561,
    0.42592,
    0.3258,
    0.42585,
    0.32582,
    0.43605,
    0.31574,
    0.43599
  ],
  "012": [
    0.31574,
    0.43599,
    0.32582,
    0.43605,
    0.32582,
    0.44616,
    0.31575,
    0.44615
  ],
  "013": [
    0.31575,
    0.44615,
    0.32582,
    0.44616,
    0.32585,
    0.45634,
    0.31573,
    0.45623
  ],
  "014": [
    0.31573,
    0.45623,
    0.32585,
    0.45634,
    0.32584,
    0.46644,
    0.31575,
    0.46641
  ],
  "015": [
    0.31575,
    0.46641,
    0.32584,
    0.46644,
    0.32586,
    0.47661,
    0.31572,
    0.4765
  ],
  "016": [
    0.31572,
    0.4765,
    0.32586,
    0.47661,
    0.32582,
    0.48671,
    0.31573,
    0.48664
  ],
  "017": [
    0.31573,
    0.48664,
    0.32582,
    0.48671,
    0.32582,
    0.49678,
    0.31581,
    0.49675
  ],
  "018": [
    0.31581,
    0.49675,
    0.32582,
    0.49678,
    0.32584,
    0.50693,
    0.31584,
    0.50682
  ],
  "019": [
    0.31584,
    0.50682,
    0.32584,
    0.50693,
    0.32586,
    0.52032,
    0.31579,
    0.52019
  ],
  "020": [
    0.30555,
    0.50694,
    0.31584,
    0.50682,
    0.31579,
    0.52019,
    0.30555,
    0.52026
  ],
  "021": [
    0.30565,
    0.4968,
    0.31581,
    0.49675,
    0.31584,
    0.50682,
    0.30555,
    0.50694
  ],
  "022": [
    0.30553,
    0.48664,
    0.31573,
    0.48664,
    0.31581,
    0.49675,
    0.30565,
    0.4968
  ],
  "023": [
    0.30562,
    0.47662,
    0.31572,
    0.4765,
    0.31573,
    0.48664,
    0.30553,
    0.48664
  ],
  "024": [
    0.30567,
    0.46645,
    0.31575,
    0.46641,
    0.31572,
    0.4765,
    0.30562,
    0.47662
  ],
  "025": [
    0.30558,
    0.45627,
    0.31573,
    0.45623,
    0.31575,
    0.46641,
    0.30567,
    0.46645
  ],
  "026": [
    0.30561,
    0.4462,
    0.31575,
    0.44615,
    0.31573,
    0.45623,
    0.30558,
    0.45627
  ],
  "027": [
    0.30557,
    0.436,
    0.31574,
    0.43599,
    0.31575,
    0.44615,
    0.30561,
    0.4462
  ],
  "028": [
    0.30563,
    0.4259,
    0.31561,
    0.42592,
    0.31574,
    0.43599,
    0.30557,
    0.436
  ],
  "029": [
    0.30558,
    0.4158,
    0.31561,
    0.41581,
    0.31561,
    0.42592,
    0.30563,
    0.4259
  ],
  "030": [
    0.30551,
    0.40557,
    0.31566,
    0.40557,
    0.31561,
    0.41581,
    0.30558,
    0.4158
  ],
  "031": [
    0.30555,
    0.39544,
    0.3157,
    0.39541,
    0.31566,
    0.40557,
    0.30551,
    0.40557
  ],
  "032": [
    0.30555,
    0.38533,
    0.31575,
    0.38525,
    0.3157,
    0.39541,
    0.30555,
    0.39544
  ],
  "033": [
    0.30558,
    0.37525,
    0.31569,
    0.37514,
    0.31575,
    0.38525,
    0.30555,
    0.38533
  ],
  "034": [
    0.31575,
    0.36493,
    0.30556,
    0.36502,
    0.30558,
    0.37525,
    0.31569,
    0.37514
  ],
  "035": [
    0.31573,
    0.35483,
    0.30553,
    0.35474,
    0.30556,
    0.36502,
    0.31575,
    0.36493
  ],
  "036": [
    0.30558,
    0.34466,
    0.31572,
    0.34475,
    0.31573,
    0.35483,
    0.30553,
    0.35474
  ],
  "037": [
    0.30556,
    0.3346,
    0.31562,
    0.33461,
    0.31572,
    0.34475,
    0.30558,
    0.34466
  ],
  "038": [
    0.30539,
    0.31962,
    0.31559,
    0.31959,
    0.31562,
    0.33461,
    0.30556,
    0.3346
  ],
  "076": [
    0.27764,
    0.31961,
    0.28772,
    0.31961,
    0.28774,
    0.33462,
    0.2777,
    0.3346
  ],
  "040": [
    0.28774,
    0.33469,
    0.28776,
    0.34476,
    0.2979,
    0.34485,
    0.29788,
    0.33483
  ],
  "075": [
    0.2777,
    0.33465,
    0.28772,
    0.33466,
    0.28773,
    0.34475,
    0.27769,
    0.34478
  ],
  "041": [
    0.28777,
    0.3448,
    0.29789,
    0.34492,
    0.2979,
    0.35488,
    0.28777,
    0.3549
  ],
  "074": [
    0.2777,
    0.3448,
    0.28774,
    0.3448,
    0.28776,
    0.35491,
    0.27768,
    0.35493
  ],
  "073": [
    0.27768,
    0.35495,
    0.28773,
    0.35494,
    0.28771,
    0.36501,
    0.27768,
    0.36502
  ],
  "042": [
    0.28777,
    0.35495,
    0.29789,
    0.35491,
    0.2979,
    0.36506,
    0.28778,
    0.36506
  ],
  "043": [
    0.28778,
    0.36508,
    0.29788,
    0.3651,
    0.29797,
    0.37525,
    0.28781,
    0.37523
  ],
  "072": [
    0.2777,
    0.3651,
    0.28771,
    0.36508,
    0.28777,
    0.37524,
    0.27767,
    0.37514
  ],
  "039": [
    0.28773,
    0.31963,
    0.29789,
    0.3196,
    0.29791,
    0.33477,
    0.28779,
    0.33459
  ],
  "044": [
    0.28781,
    0.37524,
    0.29796,
    0.37529,
    0.29793,
    0.38538,
    0.28783,
    0.38531
  ],
  "071": [
    0.27768,
    0.37519,
    0.28776,
    0.37526,
    0.2878,
    0.38531,
    0.2777,
    0.3853
  ],
  "045": [
    0.28782,
    0.38533,
    0.29792,
    0.38541,
    0.29792,
    0.39546,
    0.28776,
    0.39545
  ],
  "070": [
    0.2777,
    0.38534,
    0.28778,
    0.38535,
    0.28775,
    0.39542,
    0.27767,
    0.39544
  ],
  "046": [
    0.28775,
    0.39548,
    0.29791,
    0.39551,
    0.29792,
    0.4056,
    0.28779,
    0.40553
  ],
  "069": [
    0.27768,
    0.39547,
    0.28773,
    0.39547,
    0.28773,
    0.40551,
    0.27766,
    0.40559
  ],
  "047": [
    0.28779,
    0.40559,
    0.29792,
    0.40564,
    0.29791,
    0.41576,
    0.28772,
    0.41575
  ],
  "068": [
    0.27765,
    0.40564,
    0.28774,
    0.40556,
    0.28769,
    0.41573,
    0.27768,
    0.41571
  ],
  "048": [
    0.28771,
    0.41576,
    0.29789,
    0.41576,
    0.29791,
    0.42584,
    0.28779,
    0.42589
  ],
  "067": [
    0.27768,
    0.41578,
    0.28769,
    0.41578,
    0.28772,
    0.42587,
    0.27769,
    0.42581
  ],
  "049": [
    0.28777,
    0.42592,
    0.29791,
    0.42588,
    0.29794,
    0.43597,
    0.2878,
    0.43599
  ],
  "066": [
    0.27769,
    0.42586,
    0.28774,
    0.42589,
    0.28777,
    0.43597,
    0.27763,
    0.43596
  ],
  "050": [
    0.28777,
    0.43602,
    0.29794,
    0.43599,
    0.29794,
    0.44618,
    0.28774,
    0.44612
  ],
  "065": [
    0.27762,
    0.43601,
    0.28772,
    0.43603,
    0.2877,
    0.44614,
    0.2777,
    0.4461
  ],
  "051": [
    0.28772,
    0.44617,
    0.29793,
    0.4462,
    0.29794,
    0.45633,
    0.28779,
    0.45627
  ],
  "064": [
    0.27768,
    0.44617,
    0.28769,
    0.44619,
    0.28773,
    0.45629,
    0.27766,
    0.45636
  ],
  "052": [
    0.28778,
    0.4563,
    0.29792,
    0.45639,
    0.29792,
    0.46637,
    0.28775,
    0.46635
  ],
  "053": [
    0.28776,
    0.46638,
    0.2979,
    0.46642,
    0.29792,
    0.47654,
    0.2878,
    0.47647
  ],
  "054": [
    0.2878,
    0.47649,
    0.2979,
    0.47657,
    0.29792,
    0.48668,
    0.28778,
    0.48664
  ],
  "055": [
    0.28777,
    0.48673,
    0.29788,
    0.48673,
    0.2979,
    0.49684,
    0.28778,
    0.4968
  ],
  "056": [
    0.28777,
    0.49684,
    0.2979,
    0.49691,
    0.29793,
    0.50696,
    0.28779,
    0.50693
  ],
  "057": [
    0.2878,
    0.50696,
    0.29793,
    0.507,
    0.29796,
    0.52045,
    0.28778,
    0.52037
  ],
  "063": [
    0.27765,
    0.4564,
    0.28774,
    0.45635,
    0.2877,
    0.4664,
    0.27766,
    0.46638
  ],
  "062": [
    0.28769,
    0.46645,
    0.28774,
    0.47642,
    0.27765,
    0.4765,
    0.27767,
    0.46642
  ],
  "061": [
    0.27765,
    0.47652,
    0.28772,
    0.47645,
    0.28771,
    0.48662,
    0.27772,
    0.48664
  ],
  "060": [
    0.27771,
    0.48674,
    0.2877,
    0.48672,
    0.28773,
    0.49679,
    0.27765,
    0.49675
  ],
  "059": [
    0.27767,
    0.4968,
    0.28772,
    0.49682,
    0.28771,
    0.50695,
    0.27766,
    0.50688
  ],
  "058": [
    0.27766,
    0.50696,
    0.2877,
    0.50696,
    0.28768,
    0.52035,
    0.27761,
    0.52034
  ],
  "077": [
    0.25991,
    0.31961,
    0.27003,
    0.31964,
    0.27003,
    0.33467,
    0.25993,
    0.33467
  ],
  "078": [
    0.25991,
    0.33471,
    0.27004,
    0.33476,
    0.27008,
    0.34486,
    0.25993,
    0.34471
  ],
  "079": [
    0.25996,
    0.34478,
    0.27004,
    0.34488,
    0.27007,
    0.35496,
    0.25998,
    0.35499
  ],
  "080": [
    0.25998,
    0.35503,
    0.27007,
    0.35507,
    0.27007,
    0.36498,
    0.25995,
    0.36498
  ],
  "081": [
    0.25994,
    0.36506,
    0.27005,
    0.36507,
    0.27009,
    0.37526,
    0.2599,
    0.37522
  ],
  "082": [
    0.25992,
    0.37531,
    0.27006,
    0.37538,
    0.27006,
    0.3853,
    0.25994,
    0.3854
  ],
  "083": [
    0.25994,
    0.38543,
    0.27005,
    0.38533,
    0.27005,
    0.39553,
    0.25994,
    0.39549
  ],
  "084": [
    0.25994,
    0.39555,
    0.27004,
    0.39557,
    0.27007,
    0.40571,
    0.25999,
    0.40558
  ],
  "085": [
    0.25996,
    0.40561,
    0.27004,
    0.40573,
    0.27004,
    0.41573,
    0.25994,
    0.41579
  ],
  "086": [
    0.25993,
    0.41585,
    0.27002,
    0.41577,
    0.27005,
    0.42592,
    0.25987,
    0.42588
  ],
  "087": [
    0.25988,
    0.42594,
    0.27001,
    0.42597,
    0.27007,
    0.43598,
    0.25996,
    0.43606
  ],
  "088": [
    0.25999,
    0.43612,
    0.27004,
    0.43612,
    0.27004,
    0.44604,
    0.25992,
    0.44607
  ],
  "089": [
    0.25993,
    0.44615,
    0.27002,
    0.44613,
    0.27005,
    0.45632,
    0.25995,
    0.45627
  ],
  "090": [
    0.25995,
    0.45634,
    0.27003,
    0.45639,
    0.27003,
    0.46653,
    0.25993,
    0.46645
  ],
  "091": [
    0.25993,
    0.46647,
    0.27003,
    0.46655,
    0.27006,
    0.47658,
    0.25995,
    0.47642
  ],
  "092": [
    0.2599,
    0.47651,
    0.27007,
    0.4766,
    0.27007,
    0.48669,
    0.25994,
    0.48659
  ],
  "093": [
    0.25995,
    0.48665,
    0.27006,
    0.48673,
    0.27006,
    0.49682,
    0.25993,
    0.49672
  ],
  "094": [
    0.25993,
    0.49679,
    0.27003,
    0.49689,
    0.27005,
    0.50695,
    0.25993,
    0.50688
  ],
  "095": [
    0.25992,
    0.50689,
    0.27004,
    0.50698,
    0.27008,
    0.52042,
    0.25986,
    0.52037
  ],
  "096": [
    0.24977,
    0.50692,
    0.25983,
    0.50694,
    0.2598,
    0.52039,
    0.24977,
    0.52035
  ],
  "097": [
    0.24975,
    0.49673,
    0.25983,
    0.49678,
    0.25987,
    0.50682,
    0.24979,
    0.50692
  ],
  "098": [
    0.24983,
    0.48656,
    0.25985,
    0.48664,
    0.25991,
    0.49679,
    0.24976,
    0.49667
  ],
  "099": [
    0.24982,
    0.4766,
    0.25992,
    0.47647,
    0.2599,
    0.48654,
    0.24982,
    0.48654
  ],
  "Road": [
    0.29791,
    0.31961,
    0.3053,
    0.31963,
    0.30526,
    0.52027,
    0.29806,
    0.52035
  ],
  "01": [
    0.31559,
    0.31959,
    0.32578,
    0.31963,
    0.32584,
    0.33457,
    0.31562,
    0.33461
  ],
  "Park R-U": [
    0.33343,
    0.30703,
    0.35749,
    0.31149,
    0.3573,
    0.39103,
    0.33344,
    0.39111
  ],
  "Park R-D": [
    0.34593,
    0.53312,
    0.35705,
    0.53307,
    0.3567,
    0.66429,
    0.34603,
    0.6619
  ],
  "Common Area": [
    0.33345,
    0.392,
    0.35728,
    0.39203,
    0.35706,
    0.5204,
    0.33344,
    0.52043
  ],
  "Road 76-77": [
    0.27007,
    0.31966,
    0.27759,
    0.31962,
    0.27755,
    0.5203,
    0.27012,
    0.52044
  ],
  "Road 114-115": [
    0.23962,
    0.33167,
    0.24699,
    0.31035,
    0.24945,
    0.31048,
    0.24956,
    0.52024,
    0.23985,
    0.52036
  ],
  "Park T-L": [
    0.17279,
    0.32286,
    0.23953,
    0.33165,
    0.23954,
    0.35193,
    0.17284,
    0.352
  ],
  "Road 1-114": [
    0.24952,
    0.31043,
    0.32573,
    0.31035,
    0.32576,
    0.31957,
    0.24954,
    0.31954
  ],
  "Road146-147": [
    0.21075,
    0.35465,
    0.21832,
    0.35459,
    0.21825,
    0.52025,
    0.21089,
    0.52039
  ],
  "Road 178-179": [
    0.18292,
    0.35464,
    0.19045,
    0.35461,
    0.19043,
    0.52033,
    0.183,
    0.52042
  ],
  "Middle Long Road": [
    0.17281,
    0.52039,
    0.35704,
    0.52053,
    0.35703,
    0.53303,
    0.1729,
    0.53299
  ],
  "Road 195-218": [
    0.32579,
    0.53315,
    0.33332,
    0.53313,
    0.3333,
    0.65913,
    0.32579,
    0.65727
  ],
  "Road 219-241": [
    0.29795,
    0.53318,
    0.30547,
    0.53312,
    0.30541,
    0.65253,
    0.29799,
    0.65085
  ],
  "Road 242-262": [
    0.27014,
    0.53313,
    0.27765,
    0.53311,
    0.27773,
    0.64617,
    0.27012,
    0.64437
  ],
  "Road 263-282": [
    0.23969,
    0.53308,
    0.24967,
    0.5331,
    0.2497,
    0.63968,
    0.23972,
    0.63742
  ],
  "Road 282-301": [
    0.21082,
    0.53314,
    0.21836,
    0.53314,
    0.21829,
    0.63247,
    0.2108,
    0.63073
  ],
  "Road 302-311": [
    0.18293,
    0.53315,
    0.19045,
    0.53316,
    0.19055,
    0.62609,
    0.1829,
    0.62397
  ],
  "Small Road U": [
    0.17284,
    0.35206,
    0.23956,
    0.35199,
    0.23959,
    0.35447,
    0.17281,
    0.35452
  ],
  "Small Road D": [
    0.34338,
    0.53311,
    0.34589,
    0.53311,
    0.34588,
    0.66179,
    0.34348,
    0.66124
  ],
  "Entrance": [
    0.34938,
    0.52051,
    0.35701,
    0.52047,
    0.35703,
    0.53298,
    0.34958,
    0.53296
  ],
  "Entrance Road": [
    0.32579,
    0.30562,
    0.33332,
    0.306,
    0.3334,
    0.52042,
    0.32589,
    0.5203
  ],
  "Park T-R": [
    0.24694,
    0.31031,
    0.25135,
    0.28782,
    0.32564,
    0.30568,
    0.32565,
    0.3102,
    0.24715,
    0.31024
  ]
});
}
const fetchedStatus = {};
const fetchedCategory = {};
const fetchedPlotIds = {};

if (rawPlots) {
  for (const row of rawPlots) {
    const parsedCoords = typeof row.coordinates === 'string' 
      ? JSON.parse(row.coordinates) 
      : row.coordinates;
      
    if (parsedCoords && ((Array.isArray(parsedCoords) && parsedCoords.length > 0) || Object.keys(parsedCoords).length > 0)) {
      manualCoordinates[row.plot_number] = parsedCoords;
    }
    
    fetchedStatus[row.plot_number] = row.status;
    fetchedCategory[row.plot_number] = row.category;
    fetchedPlotIds[row.plot_number] = row.id;

    if (row.area_sqft || row.area_sqm) {
      PLOT_AREAS[row.plot_number] = { sqft: row.area_sqft, sqm: row.area_sqm };
    }
    
    if (row.edge_dimensions_json) {
      PLOT_DIMENSIONS[row.plot_number] = typeof row.edge_dimensions_json === 'string' 
        ? JSON.parse(row.edge_dimensions_json) 
        : row.edge_dimensions_json;
    }
  }
}

window.PLOT_IDS = fetchedPlotIds;

// --- HARD ALIGNMENT FIX FOR PLOTS 21-38 & ROAD ---
// This permanently fixes the jagged "random lines" caused by microscopic misalignments in the manual mappings.
for (const id in manualCoordinates) {
  const coords = manualCoordinates[id];
  if (!coords) continue;
  for (let i = 0; i < coords.length; i += 2) {
    if (coords[i] >= 0.3051 && coords[i] <= 0.3058) {
      coords[i] = 0.30530; 
    }
  }
}

// Override the hardcoded functions to pull from our live Supabase DB state
function getStatus(id) {
  const stat = fetchedStatus[id.toString()];
  return stat === 'reserved' ? 'not_for_sale' : (stat || 'available');
}

function getCategory(id) {
  return fetchedCategory[id.toString()] || 'residential';
}

// Dynamically compute the exact mathematical center and size of the populated layout
let LAYOUT_CX = 0;
let LAYOUT_CZ = 0;
let LAYOUT_W = 300;
let LAYOUT_H = 139;

let _minX = 999, _maxX = -999, _minZ = 999, _maxZ = -999;
for (const coords of Object.values(manualCoordinates)) {
  if (!coords || !Array.isArray(coords)) continue;
  for (let i = 0; i < coords.length; i += 2) {
    if (isNaN(coords[i]) || isNaN(coords[i+1])) continue;
    _minX = Math.min(_minX, coords[i]);
    _maxX = Math.max(_maxX, coords[i]);
    _minZ = Math.min(_minZ, coords[i+1]);
    _maxZ = Math.max(_maxZ, coords[i+1]);
  }
}
if (_minX < 999) {
  LAYOUT_CX = ((_minX + _maxX) / 2) * PLANE_W - (PLANE_W / 2);
  LAYOUT_CZ = ((_minZ + _maxZ) / 2) * PLANE_H - (PLANE_H / 2);
  LAYOUT_W = (_maxX - _minX) * PLANE_W;
  LAYOUT_H = (_maxZ - _minZ) * PLANE_H;
}

console.log("LAYOUT BOUNDS:", {LAYOUT_CX, LAYOUT_CZ, LAYOUT_W, LAYOUT_H, _minX, _maxX, _minZ, _maxZ});

// Instantiate all plots directly from the mapped data
for (const id of Object.keys(manualCoordinates)) {
  createPlotData(id);
}

const allPlots = Object.values(plotData);

for (const p of allPlots) {
  const coords = manualCoordinates[p.id];
  if (coords) {
    let pts = [];
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;

    for (let i = 0; i < coords.length; i += 2) {
      const nx = coords[i];
      const ny = coords[i + 1];
      // Convert normalized (0..1) to 3D Plane coordinates
      const x3d = nx * PLANE_W - (PLANE_W / 2);
      const z3d = ny * PLANE_H - (PLANE_H / 2);

      pts.push(new THREE.Vector2(x3d, z3d));
      if (x3d < minX) minX = x3d;
      if (x3d > maxX) maxX = x3d;
      if (z3d < minZ) minZ = z3d;
      if (z3d > maxZ) maxZ = z3d;
    }

    // Find geometric center
    const cx = (minX + maxX) / 2;
    const cz = (minZ + maxZ) / 2;

    // Shift polygon points relative to center (invert Z for 3D geometric correctness during rotation)
    const localPts = pts.map(pt => new THREE.Vector2(pt.x - cx, -(pt.y - cz)));

    p.polygon = localPts;
    p.x = cx;
    p.z = cz;
    p.plotW = maxX - minX;
    p.plotH = maxZ - minZ;
  }
}


// ════════════════════════════════════════════════════════
//  THREE.JS SCENE
// ════════════════════════════════════════════════════════

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x3a5f0b); // dark green to match image edges

const W = window.innerWidth;
const H = window.innerHeight;
const aspect = W / H;

const perspCamera = new THREE.PerspectiveCamera(45, aspect, 0.1, 2000);
// Tighter zoom for 3D mode by default to fill screen
const startY = aspect < 1 ? 160 : 60;
const startZ = aspect < 1 ? LAYOUT_H * 1.6 : LAYOUT_H * 1.1;
// Center the camera mathematically exactly on the layout bounds
perspCamera.position.set(LAYOUT_CX, startY, LAYOUT_CZ + startZ);

const orthoCamera = new THREE.OrthographicCamera(
  -10, 10, 10, -10, 0.1, 2000 // Temporary frustum, will be immediately replaced by resize()
);
orthoCamera.position.set(LAYOUT_CX, 500, LAYOUT_CZ + 0.01);
orthoCamera.lookAt(LAYOUT_CX, 0, LAYOUT_CZ);

let is3D = false;
let activeCamera = orthoCamera;

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  alpha: false
});
renderer.setSize(W, H);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = false; // no shadows needed for image-based scene
document.getElementById('canvas-container').appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(W, H);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0';
labelRenderer.domElement.style.left = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
document.getElementById('canvas-container').appendChild(labelRenderer.domElement);

const controls = new OrbitControls(activeCamera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.15;    // High = silky glide-to-stop
controls.panSpeed = 1.2;          // Snappy 1-finger panning
controls.zoomSpeed = 1.0;
controls.rotateSpeed = 0.5;
controls.maxPolarAngle = 0.01;    // Start in 2D: top-down
controls.enableRotate = true;     // Rotation always available
controls.minDistance = 1;
controls.maxDistance = 2500;
controls.target.set(LAYOUT_CX, 0, LAYOUT_CZ);

// OrbitControls handles 1-finger pan only
// 2-finger gestures are handled by our custom simultaneous pinch+twist system below
controls.touches.ONE = THREE.TOUCH.PAN;
controls.touches.TWO = -1;  // Disable OrbitControls 2-finger (we handle it)

// ═══════════════════════════════════════════════════════
//  CUSTOM SIMULTANEOUS PINCH-ZOOM + TWIST-ROTATE
//  (Google Maps / Spacer-style smooth mobile gestures)
// ═══════════════════════════════════════════════════════

let pinchState = null;
let zoomMomentum = 0;    // For inertia after release
let rotateMomentum = 0;  // For inertia after release

function getTwoFingerData(touches) {
  const dx = touches[1].clientX - touches[0].clientX;
  const dy = touches[1].clientY - touches[0].clientY;
  return {
    dist: Math.hypot(dx, dy),
    angle: Math.atan2(dy, dx)
  };
}

const domEl = renderer.domElement;
// CRITICAL: natively prevents browser scrolling/zooming while keeping PointerEvents alive for OrbitControls
domEl.style.touchAction = 'none'; 

domEl.addEventListener('touchstart', (e) => {
  if (e.touches.length === 2) {
    pinchState = getTwoFingerData(e.touches);
    zoomMomentum = 0;
    rotateMomentum = 0;
  }
}, { passive: true });

domEl.addEventListener('touchmove', (e) => {
  if (e.touches.length === 2 && pinchState) {
    const curr = getTwoFingerData(e.touches);

    // ── ZOOM: distance ratio between frames ──
    const zoomRatio = pinchState.dist / curr.dist;
    if (!is3D) {
      orthoCamera.zoom /= zoomRatio;
      orthoCamera.zoom = Math.max(0.25, orthoCamera.zoom); // no upper cap — zoom in as far as you want
      orthoCamera.updateProjectionMatrix();
    } else {
      const dist = perspCamera.position.distanceTo(controls.target);
      const newDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, dist * zoomRatio));
      const dir = perspCamera.position.clone().sub(controls.target).normalize();
      perspCamera.position.copy(controls.target).addScaledVector(dir, newDist);
    }
    zoomMomentum = (zoomRatio - 1) * 0.5; // Inertia velocity

    // ── ROTATE: angle delta between frames ──
    let angleDelta = curr.angle - pinchState.angle;
    if (angleDelta > Math.PI) angleDelta -= 2 * Math.PI;
    if (angleDelta < -Math.PI) angleDelta += 2 * Math.PI;

    if (Math.abs(angleDelta) > 0.001) {
      const offset = activeCamera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      // Flipped sign to match natural Spacer rotation mapping
      spherical.theta += angleDelta;
      offset.setFromSpherical(spherical);
      activeCamera.position.copy(controls.target).add(offset);
      activeCamera.lookAt(controls.target);
    }
    rotateMomentum = angleDelta * 0.5; // Inertia velocity

    pinchState = curr;
  }
}, { passive: true });

domEl.addEventListener('touchend', (e) => {
  if (e.touches.length < 2) {
    pinchState = null;
    // Momentum decays in the animate loop
  }
}, { passive: true });

// Lighting (subtle, mostly to light overlay zones)
scene.add(new THREE.AmbientLight(0xffffff, 1.0));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.3);
dirLight.position.set(50, 100, 50);
scene.add(dirLight);


// ════════════════════════════════════════════════════════
//  HIGH-RES CANVAS LAYOUT TEXTURE (Master Plan Generator)
// ════════════════════════════════════════════════════════

scene.background = new THREE.Color('#0a0a1a');

// Spacer-matching colors
const CANVAS_COLORS = {
  ground: '#9c978b',  // warm earthy grey for the unmapped empty layout space
  road: '#4a4845',  // medium charcoal - clearly visible as road paths
  plot: '#e8e0c8',  // light creamy beige — matches Spacer
  garden: '#5f8c3a',  // vivid park green
  common: '#8b7a56',  // sandy brown (common plot)
  entrance: '#5ba8d4',  // sky blue
  border: '#1a1a1a',  // plot borders
};

let groundMesh = null; // store ref so we can rebuild if needed

function buildLayoutTexture() {
  // Ultra-HD resolution
  const CW = 8192;
  const CH = Math.round(CW * (PLANE_H / PLANE_W)); // maintain correct map aspect ratio

  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  const ctx = canvas.getContext('2d');

  // Clear background instead of filling it, so the layout has no rectangular box
  ctx.clearRect(0, 0, CW, CH);

  // Fixes the weird jagged spikes / overlays on corners
  ctx.lineJoin = 'bevel';

  function drawPolyPath(coords) {
    ctx.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      const cx = coords[i] * CW;
      const cy = coords[i + 1] * CH;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.closePath();
  }

  // PASS 1: FILLS ONLY (Prevents adjacent plot fills from covering half of each other's borders)
  for (const id of Object.keys(manualCoordinates)) {
    const coords = manualCoordinates[id];
    if (!coords) continue;
    const lowerId = id.toLowerCase();
    const p = plotData[id];

    let fill = null;
    if ((p && p.category === 'road') || lowerId.includes('road')) fill = CANVAS_COLORS.road;
    else if (lowerId.includes('park') || lowerId.includes('garden')) fill = CANVAS_COLORS.garden;
    else if (lowerId.includes('common')) fill = CANVAS_COLORS.common;
    else if (lowerId.includes('entrance') || lowerId.includes('exit')) fill = CANVAS_COLORS.entrance;
    else if (/^\d+$/.test(id)) fill = CANVAS_COLORS.plot;

    if (fill) {
      drawPolyPath(coords);
      if (id === 'Entrance') {
        // Create a beautiful vertical gradient for the entrance to make it look like a glowing light beam
        let minY = Infinity, maxY = -Infinity;
        for (let i = 1; i < coords.length; i += 2) {
          minY = Math.min(minY, coords[i] * CH);
          maxY = Math.max(maxY, coords[i] * CH);
        }
        const grad = ctx.createLinearGradient(0, minY, 0, maxY);
        grad.addColorStop(0, 'rgba(59, 126, 159, 0.8)'); // subtle transparent top blue
        grad.addColorStop(1, 'rgba(79, 172, 254, 0.9)'); // vibrant neon cyan/blue bottom
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = fill;
      }
      ctx.fill();
    }
  }

  // PASS 2: STROKES ONLY (Guarantees crisp borders perfectly overlaying all fills)
  for (const id of Object.keys(manualCoordinates)) {
    const coords = manualCoordinates[id];
    if (!coords) continue;
    const lowerId = id.toLowerCase();
    
    let stroke = null;
    let lineW = 0;

    if (lowerId.includes('road')) {
      stroke = null;
    } else if (/^\d+$/.test(id)) {
      stroke = CANVAS_COLORS.border;
      lineW = 1.5; 
    } else if (id === 'Entrance' || lowerId.includes('exit')) {
      stroke = null; // No border to make it float like a neon light
      lineW = 0; 

    } else if (lowerId.includes('park') || lowerId.includes('garden') || lowerId.includes('common')) {
      stroke = CANVAS_COLORS.border;
      lineW = 2.0; 
    }

    if (stroke) {
      drawPolyPath(coords);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW * 2;
      ctx.stroke();
    }
  }

  // ── Draw road & zone labels ──
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  // Scale font size up to match 12K canvas
  ctx.font = `bold ${Math.round(56 * (CW/8192))}px Inter, Arial, sans-serif`;

  for (const id of Object.keys(manualCoordinates)) {
    const p = plotData[id];
    const coords = manualCoordinates[id];
    if (!p || !coords) continue;
    
    // Skip numbered plots
    if (/^\d+$/.test(id)) continue;
    if (id === 'Small Road U' || id === 'Small Road D') continue;

    let labelText = p.displayName || p.id;
    let isLabelValid = false;

    if (id.toLowerCase().includes('road')) {
      labelText = 'Road';
      isLabelValid = true;
    } else if (id.toLowerCase().includes('park') || id.toLowerCase().includes('garden')) {
      labelText = 'Park';
      isLabelValid = true;
    } else if (id === 'Entrance') {
      labelText = 'ENTRY';
      isLabelValid = true;
    } else if (id.toLowerCase().includes('common')) {
      labelText = 'Common Area';
      isLabelValid = true;
    }

    if (!isLabelValid) continue;

    // Use bounding box center instead of vertex average to prevent skewed centroids
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < coords.length; i += 2) {
      const x = coords[i] * CW;
      const y = coords[i + 1] * CH;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const cx3 = (minX + maxX) / 2;
    const cy3 = (minY + maxY) / 2;

    ctx.save();
    
    // Determine font size
    let fontSize = 56;
    if (id === 'Entrance') {
      fontSize = 65; // Clear ENTRY text, vertical
    } else if (/^\d+$/.test(id)) {
      fontSize = 52; // Unused for now, but kept for consistency
    } else if (!id.toLowerCase().includes('road')) {
      fontSize = 40; // Slightly smaller for parks and common areas to ensure fit
    }
    ctx.font = `bold ${Math.round(fontSize * (CW/8192))}px Inter, Arial, sans-serif`;

// Rotate vertical roads 90
    const isHorizontal = ['18 Meter Road', 'Middle Long Road', 'Road 1-114', 'Park T-L', 'Park T-R'].includes(id);
    if (!isHorizontal && id !== 'Entrance') {
      ctx.translate(cx3, cy3);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(labelText, 0, 0);
    } else {
      if (id === 'Entrance') {
        // Position ENTRY vertically to the right of the blue entrance area
        ctx.translate(maxX + (45 * (CW/8192)), cy3); 
        ctx.rotate(-Math.PI / 2); // Read from bottom to top
        ctx.fillStyle = '#cccccc'; // light grey text matching new screenshot
        ctx.fillText(labelText, 0, 0);
      } else {
        ctx.fillText(labelText, cx3, cy3);
      }
    }
    ctx.restore();
  }

  return canvas;
}

document.fonts.ready.then(() => {
  const layoutCanvas = buildLayoutTexture();
  const layoutTex = new THREE.CanvasTexture(layoutCanvas);
  layoutTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  layoutTex.minFilter = THREE.LinearFilter;
  layoutTex.magFilter = THREE.LinearFilter;
  layoutTex.generateMipmaps = false; // Prevents blur at extreme zoom levels
  
  // Apply the High-Res Canvas texture to the ground plane!
  const groundGeo = new THREE.PlaneGeometry(PLANE_W, PLANE_H);
  const groundMat = new THREE.MeshBasicMaterial({ map: layoutTex, color: 0xffffff, transparent: true, side: THREE.DoubleSide });
  groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.05, 0);
  groundMesh.renderOrder = 0;
  scene.add(groundMesh);

  // ── TEXTURE ATLAS: all plot numbers on ONE shared canvas ──
  const numberedIds = Object.keys(manualCoordinates).filter(id => /^\d+$/.test(id));

  const CELL = 256; 
  const COLS = 16;  
  // Power of two required for smooth Mipmap scaling
  const ROWS = 32; 
  const atlasW = COLS * CELL;
  const atlasH = ROWS * CELL;

  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = atlasW;
  atlasCanvas.height = atlasH;
  const aCtx = atlasCanvas.getContext('2d');
  aCtx.clearRect(0, 0, atlasW, atlasH);
  aCtx.textAlign = 'center';
  aCtx.textBaseline = 'middle';
  // Increased font size
  aCtx.font = `900 ${Math.round(CELL * 0.90)}px Inter, Arial, sans-serif`;
  aCtx.fillStyle = '#000000';

  const cellMap = {};
  numberedIds.forEach((id, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    cellMap[id] = { col, row };
    const cx = col * CELL + CELL / 2;
    const cy = row * CELL + CELL / 2;
    // maxWidth prevents 3-digit numbers from bleeding into neighbors
    aCtx.fillText(String(parseInt(id)), cx, cy, CELL * 0.90);
  });

  const atlasTex = new THREE.CanvasTexture(atlasCanvas);
  // Mipmaps ensure perfect clarity when zoomed out
  atlasTex.minFilter = THREE.LinearMipMapLinearFilter;
  atlasTex.magFilter = THREE.LinearFilter;
  atlasTex.generateMipmaps = true;
  atlasTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  for (const id of numberedIds) {
    const p = plotData[id];
    if(!p) continue;
    const { col, row } = cellMap[id];

    const plotSizeX = p.plotW;
    const plotSizeY = p.plotH;
    
    // Adjusted from 0.85 down to 0.60 to keep it neat and avoid looking clumsy, 
    // while still being noticeably larger and more readable than the original 0.45.
    const finalSize = Math.min(plotSizeX * 0.60, plotSizeY * 0.60, 5.5);
    
    const geo = new THREE.PlaneGeometry(finalSize, finalSize);
    
    const uv = geo.attributes.uv;
    const u0 = col / COLS;
    const u1 = (col + 1) / COLS;
    const v0 = 1 - (row + 1) / ROWS;
    const v1 = 1 - row / ROWS;
    uv.setXY(0, u0, v1);
    uv.setXY(1, u1, v1);
    uv.setXY(2, u0, v0);
    uv.setXY(3, u1, v0);
    uv.needsUpdate = true;

    const mat = new THREE.MeshBasicMaterial({
      map: atlasTex,
      transparent: true,
      alphaTest: 0.02,
      depthTest: false,
      side: THREE.DoubleSide,
    });
    const labelMesh = new THREE.Mesh(geo, mat);
    labelMesh.rotation.x = -Math.PI / 2;
    labelMesh.position.set(p.x, 0.06, p.z);
    labelMesh.renderOrder = 5;
    scene.add(labelMesh);
    plotLabelMeshMap[id] = labelMesh;
  }
});

// ── Invisible Plot Meshes (for hit detection only) ──
const CREAM_COLOR = 0xe8e0c8;
const plotMeshes = [];
const plotMeshMap = {};
const plotLabelMap = {};

for (const p of allPlots) {
  let geo;
  if (p.polygon) {
    const shape = new THREE.Shape();
    const pts = p.polygon;
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) shape.moveTo(pts[i].x, pts[i].y);
      else shape.lineTo(pts[i].x, pts[i].y);
    }
    geo = new THREE.ShapeGeometry(shape);
  } else {
    geo = new THREE.PlaneGeometry(p.plotW, p.plotH);
  }

  const isNumbered = /^\d+$/.test(p.id);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.0, // Invisible hitboxes
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(p.x, 0, p.z);
  mesh.renderOrder = 1;
  mesh.userData = { plotId: p.id, isNumbered };
  scene.add(mesh);
  plotMeshes.push(mesh);
  plotMeshMap[p.id] = mesh;
  plotLabelMap[p.id] = { element: { style: {} } };
}

// ════════════════════════════════════════════════════════
//  SELECTION & INTERACTION
// ════════════════════════════════════════════════════════

let selectedPlotId = null;
let selectionOutline = null;
let selectedInfoLabel = null;
let selectedDimensionLabels = []; // Tracker for 4 edge labels

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();


// Creates an info canvas label that goes directly ON the selected plot
function createSelectedInfoLabel(p) {
  // Plane dims: increased from 80% to 95% of actual plot to give more physical area for the text
  const pw = p.plotW * 0.95;
  const ph = p.plotH * 0.95;
  const aspect = pw / ph;

  // Canvas matches the plot's aspect ratio to avoid stretching text
  let canvasW, canvasH;
  if (aspect >= 1) {
    canvasH = 512;
    canvasW = Math.min(Math.round(512 * aspect), 2048);
  } else {
    canvasW = 512;
    canvasH = Math.min(Math.round(512 / aspect), 2048);
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cx = canvasW / 2;

  // Font sizes scale with the SHORT side of the canvas so they always fit
  const shortSide = Math.min(canvasW, canvasH);
  
  // Reduced from 0.90 to 0.55 so the number fits tastefully within the plot borders
  const numSize = Math.round(shortSide * 0.55); 
  const areaSize = Math.round(shortSide * 0.18);
  const ftSize = Math.round(shortSide * 0.15);

  ctx.font = `800 ${numSize}px Inter`;
  
  // Draw thick black outline for extreme contrast when zoomed out
  ctx.lineWidth = Math.max(3, shortSide * 0.03);
  ctx.strokeStyle = '#000000';
  
  // If it's a very small plot, center the number vertically (as areas likely won't fit anyway)
  // Or just center it for all plots if areas are disabled.
  const isGVK = window.location.pathname ? window.location.pathname.includes('gvk') : false;
  const yPos = isGVK ? canvasH * 0.5 : canvasH * 0.32;
  
  ctx.strokeText(String(p.id), cx, yPos);
  
  // Fill with white
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(p.id), cx, yPos);

  if (!isGVK) {
    ctx.font = `700 ${areaSize}px Inter`;
    ctx.fillStyle = '#ffffff'; // increased opacity to robust white
    ctx.fillText(`${p.area_sqm} m\u00B2`, cx, canvasH * 0.65);

    ctx.font = `600 ${ftSize}px Inter`;
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; // increased opacity
    ctx.fillText(`${Number(p.area_sqft).toLocaleString()} ft\u00B2`, cx, canvasH * 0.85);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter; /* Crucial for sharp text clarity when zooming out */
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;

  const geo = new THREE.PlaneGeometry(pw, ph);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, depthTest: false });
  const infoMesh = new THREE.Mesh(geo, mat);
  infoMesh.rotation.x = -Math.PI / 2;
  infoMesh.position.set(p.x, 0.03, p.z);
  infoMesh.renderOrder = 15;
  return infoMesh;
}

function createEdgeLabel(text, p0, p1) {
  const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
  const dx = p1.x - p0.x;
  const dz = p1.z - p0.z;
  const dist = Math.sqrt(dx*dx + dz*dz);
  
  let angle = Math.atan2(dz, dx);
  // Guarantee text remains horizontally legible (flip if perfectly upside down)
  if (angle > Math.PI/2 + 0.01 || angle < -Math.PI/2 - 0.01) angle += Math.PI;
  
  // Use fixed resolution mapping to prevent text stretching on longer lines
  const tempCtx = document.createElement('canvas').getContext('2d');
  tempCtx.font = '500 20px Inter';
  const rawTxtWidth = tempCtx.measureText(text).width;
  
  const PPU = 120; // Higher PPU shrinks physical presence mapping (makes it compact)
  const canvasH = 50; 
  const optimalW = dist * PPU * 0.98;
  const canvasW = Math.max(Math.round(optimalW), Math.round(rawTxtWidth + 10));
  
  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // 1. Draw Spacer Dashes First (drawn underneath the text)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]); 
  ctx.beginPath(); 
  ctx.moveTo(0, canvasH/2); 
  ctx.lineTo(canvasW, canvasH/2); 
  ctx.stroke();
  
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(2, canvasH/2 - 6); ctx.lineTo(2, canvasH/2 + 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(canvasW-2, canvasH/2 - 6); ctx.lineTo(canvasW-2, canvasH/2 + 6); ctx.stroke();
  
  // 2. Draw Text Over (text has a thick shadow to mask the line behind it)
  ctx.font = '700 18px Inter'; // make text bolder and slightly smaller
  ctx.lineWidth = 4.0;
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.strokeText(text, canvasW/2, canvasH/2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, canvasW/2, canvasH/2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  
  // Align physical 3D mesh precisely to the dynamic canvas scaling
  const planeWidth = canvasW / PPU;
  const planeHeight = canvasH / PPU;
  
  const geo = new THREE.PlaneGeometry(planeWidth, planeHeight);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, depthTest: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = -angle;
  mesh.position.copy(mid);
  mesh.position.y = 0.02; // Flush with the highlight plane, not floating
  mesh.renderOrder = 999;
  return mesh;
}

function selectPlot(id) {
  deselectPlot();
  selectedPlotId = id;
  const p = plotData[id];
  const mesh = plotMeshMap[id];

  // Overlay the plot with a vivid blue selection highlight
  mesh.material.color.set(0x1a7de8);
  mesh.material.opacity = 0.70;

  // ── Native thick Line2 borders for selection highlight (REMOVED: User requested only spacer dashed lines) ──
  // const outGeo = new THREE.EdgesGeometry(mesh.geometry);
  // const lineGeo = new LineSegmentsGeometry().fromEdgesGeometry(outGeo);
  // const lines = new LineSegments2(lineGeo, selectionMaterial);
  // lines.computeLineDistances();
  // lines.rotation.copy(mesh.rotation);
  // lines.position.copy(mesh.position);
  // lines.position.y += 0.05;
  // lines.renderOrder = 8;
  // selectionOutline = lines;
  // scene.add(selectionOutline);


  // Show the detailed inline info label
  const isNumberedPlot = /^\d+$/.test(id);
  if (isNumberedPlot) {
    selectedInfoLabel = createSelectedInfoLabel(p);
    scene.add(selectedInfoLabel);
  }

  const normId = id.replace(/^0+/, '');
  if (PLOT_DIMENSIONS[normId] && manualCoordinates[id]) {
    const d = PLOT_DIMENSIONS[normId];
    const shapeArr = manualCoordinates[id];
    const pts = [];
    for(let i=0; i<8; i+=2) {
      pts.push(new THREE.Vector3(
        shapeArr[i] * PLANE_W - (PLANE_W / 2),
        0,
        shapeArr[i+1] * PLANE_H - (PLANE_H / 2)
      ));
    }
    const edges = [
      { p0: pts[0], p1: pts[1] },
      { p0: pts[1], p1: pts[2] },
      { p0: pts[2], p1: pts[3] },
      { p0: pts[3], p1: pts[0] }
    ];
    
    // Mathematically resolve topological directions independent of tracing path loops 
    const mappedEdges = edges.map(e => ({ ...e, midX: (e.p0.x + e.p1.x)/2, midZ: (e.p0.z + e.p1.z)/2 }));
    const topE = mappedEdges.reduce((prev, curr) => prev.midZ < curr.midZ ? prev : curr);
    const bottomE = mappedEdges.reduce((prev, curr) => prev.midZ > curr.midZ ? prev : curr);
    const leftE = mappedEdges.reduce((prev, curr) => prev.midX < curr.midX ? prev : curr);
    const rightE = mappedEdges.reduce((prev, curr) => prev.midX > curr.midX ? prev : curr);
    
    selectedDimensionLabels.push(createEdgeLabel(`${d.top} m`, topE.p0, topE.p1));
    selectedDimensionLabels.push(createEdgeLabel(`${d.bottom} m`, bottomE.p0, bottomE.p1));
    selectedDimensionLabels.push(createEdgeLabel(`${d.left} m`, leftE.p0, leftE.p1));
    selectedDimensionLabels.push(createEdgeLabel(`${d.right} m`, rightE.p0, rightE.p1));
    
    selectedDimensionLabels.forEach(lbl => scene.add(lbl));
  }

  flyToPlot(p);
  showPopup(p);
}

function deselectPlot(skipZoom = false) {
  hidePopup();
  if (selectedPlotId !== null) {
    const mesh = plotMeshMap[selectedPlotId];
    if (mesh) {
      if (statusMode) {
        mesh.material.color.set(STATUS_COLORS[plotData[selectedPlotId].status]);
        mesh.material.opacity = mesh.userData.isNumbered ? 0.90 : 0.90;
      } else if (categoryMode) {
        mesh.material.color.set(CATEGORY_COLORS[plotData[selectedPlotId].category]);
        mesh.material.opacity = mesh.userData.isNumbered ? 0.90 : 0.90;
      } else {
        // All standard mode meshes are completely transparent so the Canvas shows through!
        if (mesh.userData.isNumbered) {
          mesh.material.color.setHex(CREAM_COLOR);
          mesh.material.opacity = 0.0;
        } else {
          mesh.material.opacity = 0;
        }
      }
    }
    if (selectionOutline) {
      scene.remove(selectionOutline);
      // Traverse group children and dispose each LineSegments
      selectionOutline.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      selectionOutline = null;
    }
    // Remove inline info label
    if (selectedInfoLabel) {
      scene.remove(selectedInfoLabel);
      selectedInfoLabel.geometry.dispose();
      selectedInfoLabel.material.map?.dispose();
      selectedInfoLabel.material.dispose();
      selectedInfoLabel = null;
    }
    
    // Remove outer boundary dimensions
    selectedDimensionLabels.forEach(lbl => {
      scene.remove(lbl);
      lbl.geometry.dispose();
      if(lbl.material.map) lbl.material.map.dispose();
      lbl.material.dispose();
    });
    selectedDimensionLabels = [];
    
    selectedPlotId = null;
    if (!is3D && !skipZoom) resetOrthoZoom();
  }
}

function showPopup(p) {
  const popup = document.getElementById('plot-popup');
  document.getElementById('popup-plot-number').textContent = p.id;
  if (p.dimLabel) {
    document.getElementById('popup-dimensions').textContent = p.dimLabel;
    document.getElementById('popup-dimensions').classList.remove('hidden');
  } else {
    document.getElementById('popup-dimensions').classList.add('hidden');
  }
  document.getElementById('popup-area-sqm').textContent = `${p.area_sqm} m²`;
  document.getElementById('popup-area-sqft').textContent = `${p.area_sqft} ft²`;
  document.getElementById('popup-badge').classList.toggle('hidden', !p.irregular);
  
  // Show Inquire button ONLY if plot is available
  const btnInquire = document.getElementById('btn-inquire');
  if (p.status === 'available') {
    btnInquire.classList.remove('hidden');
    btnInquire.onclick = () => openLeadModal(p.id);
  } else {
    btnInquire.classList.add('hidden');
  }
  
  popup.classList.remove('hidden');
}

// ─── LEAD CAPTURE SYSTEM ───
function openLeadModal(plotNumber) {
  document.getElementById('lead-plot-number').textContent = plotNumber;
  document.getElementById('lead-modal').classList.remove('hidden');
  document.getElementById('lead-success').classList.add('hidden');
  
  // Attach submit handler
  document.getElementById('lead-submit').onclick = async (e) => {
    const btn = e.target;
    if (btn.disabled) return;
    
    const name = document.getElementById('lead-name').value;
    const phone = document.getElementById('lead-phone').value;
    const email = document.getElementById('lead-email').value;
    
    if (!name || !phone) return alert("Please provide Name and Phone.");
    
    // Disable button to prevent multi-submit
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = "Sending...";
    
    // Find the actual UUID for this plot
    
    // Normalize plot number to match database (e.g., "057" -> "57")
    // If it's a pure number, we parse it and convert it back to string.
    const isPureNumber = /^0\d+$/.test(plotNumber) || /^\d+$/.test(plotNumber);
    const normalizedPlotNumber = isPureNumber ? String(parseInt(plotNumber, 10)) : plotNumber;
    
    let plotId = window.PLOT_IDS ? window.PLOT_IDS[normalizedPlotNumber] : null;
    
    // Fallback if cache missed
    if (!plotId) {
      console.log("Plot ID missing from cache, fetching directly...", normalizedPlotNumber);
      const { data: fallbackPlot } = await supabase
        .from('plots')
        .select('id')
        .eq('project_id', window.CURRENT_PROJECT_ID)
        .eq('plot_number', normalizedPlotNumber)
        .single();
      
      if (fallbackPlot) {
        plotId = fallbackPlot.id;
        if (window.PLOT_IDS) window.PLOT_IDS[normalizedPlotNumber] = plotId;
      }
    }
    
    if (!plotId) {
      alert("Error: Plot ID could not be resolved for plot: " + JSON.stringify(plotNumber) + ". Please refresh the page and try again.");
      btn.disabled = false;
      btn.textContent = originalText;
      return;
    }
    
    // Submit to Supabase
    const { error } = await supabase.from('leads').insert({
      project_id: window.CURRENT_PROJECT_ID,
      plot_id: plotId,
      name,
      phone,
      email
    });
    
    if (error) {
      console.error("Failed to capture lead", error);
      alert("Error submitting inquiry.");
      btn.disabled = false;
      btn.textContent = originalText;
    } else {
      document.getElementById('lead-success').classList.remove('hidden');
      setTimeout(() => {
        closeLeadModal();
        btn.disabled = false;
        btn.textContent = originalText;
      }, 2500);
    }
  };
}

function closeLeadModal() {
  document.getElementById('lead-modal').classList.add('hidden');
  document.getElementById('lead-name').value = '';
  document.getElementById('lead-phone').value = '';
  document.getElementById('lead-email').value = '';
}

document.getElementById('lead-close').addEventListener('click', closeLeadModal);

function hidePopup() {
  document.getElementById('plot-popup').classList.add('hidden');
}

function flyToPlot(p) {
  const target = new THREE.Vector3(p.x, 0, p.z);
  const startPos = activeCamera.position.clone();
  const startTarget = controls.target.clone();

  const isMobile = (window.innerWidth / window.innerHeight) < 1;
  const isNumberedPlot = /^\d+$/.test(p.id);
  let camTo;

  if (is3D) {
    // Zoom straight in from the user's current viewing angle instead of a side angle
    const dir = new THREE.Vector3().subVectors(startPos, startTarget).normalize();
    // Maintain a slight downward tilt so extreme zoom doesn't clip underground
    dir.y = Math.max(dir.y, 0.4); 
    dir.normalize();
    // Relaxed zoom for non-plots, extremely deep for numbered plots to give a close-up view
    const dist = isNumberedPlot ? (isMobile ? 18 : 10) : (isMobile ? 180 : 200);
    camTo = new THREE.Vector3().copy(target).addScaledVector(dir, dist);
  } else {
    camTo = new THREE.Vector3(p.x, 500, p.z + 0.01);
  }

  // In 2D mode, also zoom in towards the selected plot
  const startZoom = orthoCamera.zoom;
  // Subtle zoom for roads/garden, high-magnification for numbered plots
  const targetZoom = is3D ? startZoom : (isNumberedPlot ? (isMobile ? 18 : 8) : (isMobile ? 2.5 : 1.5));

  const t0 = performance.now();
  (function fly(now) {
    const t = Math.min((now - t0) / 800, 1);
    const e = 1 - Math.pow(1 - t, 3);
    activeCamera.position.lerpVectors(startPos, camTo, e);
    controls.target.lerpVectors(startTarget, target, e);
    if (!is3D) {
      orthoCamera.zoom = startZoom + (targetZoom - startZoom) * e;
      orthoCamera.updateProjectionMatrix();
    }
    controls.update();
    if (t < 1) requestAnimationFrame(fly);
  })(t0);
}

function resetOrthoZoom() {
  const startZoom = orthoCamera.zoom;
  const t0 = performance.now();
  (function zoom(now) {
    const t = Math.min((now - t0) / 500, 1);
    const e = 1 - Math.pow(1 - t, 3);
    orthoCamera.zoom = startZoom + (1 - startZoom) * e;
    orthoCamera.updateProjectionMatrix();
    controls.update();
    if (t < 1) requestAnimationFrame(zoom);
  })(t0);
}

// Click detection (with drag guard)
let pointerDownPos = null;
renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!pointerDownPos) return;
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  if (Math.sqrt(dx * dx + dy * dy) > 5) return; // drag, not click

  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, activeCamera);
  const hits = raycaster.intersectObjects(plotMeshes);
  if (hits.length > 0) {
    const clickedId = hits[0].object.userData.plotId;
    // Only numbered plots (1-114) are selectable — roads/garden/common area are ignored
    if (/^\d+$/.test(clickedId)) {
      selectPlot(clickedId);
    }
    // Non-numbered areas: do nothing (don't select, don't deselect)
  } else {
    deselectPlot();
  }
});

document.getElementById('popup-close').addEventListener('click', (e) => {
  e.stopPropagation();
  deselectPlot();
});

// ════════════════════════════════════════════════════════
//  STATUS & CATEGORY TOGGLES
// ════════════════════════════════════════════════════════

let statusMode = false;
let categoryMode = false;

let cascadeQueue = [];
let cascadeIndex = 0;
let inProgressFades = [];

function applyColors() {
  const turningOn = statusMode || categoryMode;

  const validMeshes = plotMeshes.filter(m => {
    const id = m.userData.plotId;
    const p = plotData[id];
    return p && p.category !== 'road' && !isNaN(parseInt(id));
  });

  // Spatial cascade order: numerically ascending if ON, descending if OFF
  validMeshes.sort((a,b) => {
    const idA = parseInt(a.userData.plotId);
    const idB = parseInt(b.userData.plotId);
    return turningOn ? idA - idB : idB - idA;
  });

  // Assign the target colours for the smooth fast color lerp
  validMeshes.forEach(mesh => {
    const p = plotData[mesh.userData.plotId];
    let tColorHex = null;
    if (statusMode) tColorHex = STATUS_COLORS[p.status];
    else if (categoryMode) tColorHex = CATEGORY_COLORS[p.category];
    
    if (tColorHex !== null) {
      mesh.userData.targetColor = new THREE.Color(tColorHex);
    } else {
      mesh.userData.targetColor = mesh.userData.isNumbered ? new THREE.Color(CREAM_COLOR) : null;
    }
  });

  // Queue up meshes for the animation wave
  cascadeQueue = validMeshes.map(mesh => ({
    mesh: mesh,
    target: turningOn ? 0.90 : 0.0
  }));
  cascadeIndex = 0;
  inProgressFades = [];

  // Handle legends
  const legendPanel = document.getElementById('legend-panel');
  const legendStatus = document.getElementById('legend-status');
  const legendCategories = document.getElementById('legend-categories');

  if (statusMode || categoryMode) {
    legendPanel.classList.remove('hidden');
    if (statusMode) {
      legendStatus.classList.remove('hidden');
      legendCategories.classList.add('hidden');
    } else {
      legendCategories.classList.remove('hidden');
      legendStatus.classList.add('hidden');
    }
  } else {
    legendPanel.classList.add('hidden');
    legendStatus.classList.add('hidden');
    legendCategories.classList.add('hidden');
  }
}

document.getElementById('toggle-status').addEventListener('change', (e) => {
  const wasCategoryOn = categoryMode;
  statusMode = e.target.checked;
  if (statusMode) {
    categoryMode = false;
    document.getElementById('toggle-categories').checked = false;
  }
  // If switching directly from category → status, reset colors so the cascade wave replays
  if (wasCategoryOn && statusMode) {
    plotMeshes.forEach(m => {
      if (m.userData.isNumbered) { m.material.color.setHex(CREAM_COLOR); m.material.opacity = 0.0; }
      else { m.material.opacity = 0; }
    });
  }
  deselectPlot(true); // clear blue selection so the plot gets its toggle color
  applyColors();
});

document.getElementById('toggle-categories').addEventListener('change', (e) => {
  const wasStatusOn = statusMode;
  categoryMode = e.target.checked;
  if (categoryMode) {
    statusMode = false;
    document.getElementById('toggle-status').checked = false;
  }
  // If switching directly from status → category, reset colors so the cascade wave replays
  if (wasStatusOn && categoryMode) {
    plotMeshes.forEach(m => {
      if (m.userData.isNumbered) { m.material.color.setHex(CREAM_COLOR); m.material.opacity = 0.0; }
      else { m.material.opacity = 0; }
    });
  }
  deselectPlot(true); // clear blue selection so the plot gets its toggle color
  applyColors();
});

// ════════════════════════════════════════════════════════
//  2D / 3D TOGGLE
// ════════════════════════════════════════════════════════

document.getElementById('btn-toggle-view').addEventListener('click', () => {
  is3D = !is3D;
  document.getElementById('btn-toggle-view').textContent = is3D ? '3D' : '2D';

  if (is3D) {
    const isMobile = (window.innerWidth / window.innerHeight) < 1;
    activeCamera = perspCamera;
    perspCamera.position.set(LAYOUT_CX, isMobile ? 160 : 60, LAYOUT_CZ + (isMobile ? LAYOUT_H * 1.6 : LAYOUT_H * 1.1));
    controls.object = perspCamera;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.minDistance = 1;
    controls.maxDistance = 2500;
  } else {
    activeCamera = orthoCamera;
    orthoCamera.position.set(LAYOUT_CX, 500, LAYOUT_CZ + 0.01);
    orthoCamera.lookAt(LAYOUT_CX, 0, LAYOUT_CZ);
    controls.object = orthoCamera;
    controls.maxPolarAngle = 0.01;
    controls.minDistance = 1;
    controls.maxDistance = 2500;
  }
  controls.target.set(LAYOUT_CX, 0, LAYOUT_CZ);
  controls.update();
  // Reset ortho zoom when switching views
  if (!is3D) { orthoCamera.zoom = 1; orthoCamera.updateProjectionMatrix(); }
});

document.getElementById('btn-home').addEventListener('click', () => {
  const isMobile = (window.innerWidth / window.innerHeight) < 1;
  const targetCam = is3D
    ? new THREE.Vector3(LAYOUT_CX, isMobile ? 160 : 60, LAYOUT_CZ + (isMobile ? LAYOUT_H * 1.6 : LAYOUT_H * 1.1))
    : new THREE.Vector3(LAYOUT_CX, 500, LAYOUT_CZ + 0.01);
  const targetLook = new THREE.Vector3(LAYOUT_CX, 0, LAYOUT_CZ);

  const startPos = activeCamera.position.clone();
  const startTarget = controls.target.clone();
  const startZoom = orthoCamera.zoom;

  // Deselect without kicking off the conflicting zoom reset
  deselectPlot(true);
  hidePopup();

  // If in 2D, we also need to cleanly orient back to North
  const startRot = controls.getAzimuthalAngle();

  const t0 = performance.now();
  (function fly(now) {
    const t = Math.min((now - t0) / 800, 1);
    const e = 1 - Math.pow(1 - t, 3);
    
    activeCamera.position.lerpVectors(startPos, targetCam, e);
    controls.target.lerpVectors(startTarget, targetLook, e);

    if (!is3D) {
      // Rotate seamlessly back to North
      const offset = activeCamera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      spherical.theta = startRot * (1 - e);
      offset.setFromSpherical(spherical);
      activeCamera.position.copy(controls.target).add(offset);
      
      orthoCamera.zoom = startZoom + (1 - startZoom) * e;
      orthoCamera.updateProjectionMatrix();
    }
    
    controls.update();
    if (t < 1) requestAnimationFrame(fly);
  })(t0);
});

// ════════════════════════════════════════════════════════
//  COMPASS INTERACTION
// ════════════════════════════════════════════════════════

// Using pointerdown ensures instant response on PC even before a drag can initiate
document.getElementById('compass').addEventListener('pointerdown', (e) => {
  e.preventDefault(); // Prevents mouse selection
  const startRot = controls.getAzimuthalAngle();
  if (Math.abs(startRot) < 0.01) return; // Already North
  
  const t0 = performance.now();
  (function resetDir(now) {
    const t = Math.min((now - t0) / 400, 1);
    const ease = 1 - Math.pow(1 - t, 3); // Smooth ease-out
    
    const offset = activeCamera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    
    // Smoothly decay theta towards 0
    spherical.theta = startRot * (1 - ease); 
    
    offset.setFromSpherical(spherical);
    activeCamera.position.copy(controls.target).add(offset);
    activeCamera.lookAt(controls.target);
    controls.update();

    if (t < 1) requestAnimationFrame(resetDir);
  })(t0);
});

// ════════════════════════════════════════════════════════
//  SEARCH
// ════════════════════════════════════════════════════════

function plotKey(val) {
  const n = parseInt(val, 10);
  if (isNaN(n)) return null;
  return n < 10 ? '0' + n : '' + n;
}

document.getElementById('search-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const key = plotKey(e.target.value.trim());
    if (key && plotData[key]) { selectPlot(key); e.target.value = ''; e.target.blur(); }
  }
});

document.getElementById('search-input').addEventListener('input', (e) => {
  const val = e.target.value.trim();
  if (!val) { deselectPlot(); return; }
  const key = plotKey(val);
  if (key && plotData[key]) selectPlot(key);
});

// ════════════════════════════════════════════════════════
//  MAP / GALLERY / INFO / SHARE
// ════════════════════════════════════════════════════════

let mapVisible = false;
let leafletMap = null;
let leafletPolygonsLayer = null;
let calibMarkers = [];

// 4-Point Homography Map System
// Interpolate GPS based on normalized (0..1) x, y values
function interpolateGPS(corners, x, y) {
  const { nw, ne, sw, se } = corners;
  
  // Bilinear interpolation math
  const latTop = nw.lat + (ne.lat - nw.lat) * x;
  const lngTop = nw.lng + (ne.lng - nw.lng) * x;
  
  const latBot = sw.lat + (se.lat - sw.lat) * x;
  const lngBot = sw.lng + (se.lng - sw.lng) * x;
  
  const finalLat = latTop + (latBot - latTop) * y;
  const finalLng = lngTop + (lngBot - lngTop) * y;
  
  return [finalLat, finalLng];
}

// Global Map Calibration Variables
window.mapCornersGVK = {
  nw: { lat: 15.130604718418306, lng: 76.89771129422266 },
  ne: { lat: 15.131024507177207, lng: 76.90905947699156 },
  se: { lat: 15.122514490616162, lng: 76.90864222319128 },
  sw: { lat: 15.12265438640761, lng: 76.89789621667472 }
};
window.mapCornersSri = {
  nw: { lat: 15.180339897040298, lng: 76.90851330757143 },
  ne: { lat: 15.180169053435206, lng: 76.91250443458557 },
  se: { lat: 15.177233499928514, lng: 76.91251516342165 },
  sw: { lat: 15.177181706049078, lng: 76.90836310386659 }
};

window.isGVKLayout = window.location.pathname.includes('gvk');
window.mapCorners = window.isGVKLayout ? window.mapCornersGVK : window.mapCornersSri;

// Generate native Leaflet polygons based on locked coordinates
window.redrawNativePolygons = function() {
  if (!leafletMap || !leafletPolygonsLayer) return;
  
  leafletPolygonsLayer.clearLayers();
  
  // Final GPS locking coordinates
  const corners = window.mapCorners;

  // Calculate dynamic line thickness based on zoom level to ensure clean gridlines everywhere
  const currentZoom = leafletMap.getZoom();
  const baseWeight = Math.max(0.3, (currentZoom - 15) * 1.5); // Zooms: 17=3px, 16=1.5px, 15=0.3px

  for (const [id, coords] of Object.entries(manualCoordinates)) {
    if (coords && coords.length >= 6) {
      let colorHex = '#EAE2CD';
      let alpha = 0.8;
      let strokeColor = '#ffffff';
      let strokeOpacity = 0.8;
      let strokeWeight = id.includes('Road') ? baseWeight * 0.7 : baseWeight;
      
      if (id.includes('Road') || id.includes('ENTRANCE')) {
        colorHex = '#A9A9A9'; 
        alpha = 0.8;
        strokeOpacity = 0.8;
      } else if (id.includes('Garden')) {
        colorHex = '#A1C181';
      } else if (id.includes('Common')) {
        colorHex = '#CDBDA4';
      } else if (!isNaN(parseInt(id))) {
        colorHex = '#EAE2CD'; 
      }

      // Convert 0..1 coordinates to GPS lat/lng
      const latlngs = [];
      for (let i = 0; i < coords.length; i += 2) {
        // manualCoordinates are normalized 0-1
        const pt = interpolateGPS(corners, coords[i], coords[i+1]);
        latlngs.push(pt);
      }

      const poly = L.polygon(latlngs, {
        color: strokeColor,
        opacity: strokeOpacity,
        weight: strokeWeight,
        fillColor: colorHex,
        fillOpacity: alpha
      });
      poly.addTo(leafletPolygonsLayer);

      // Add numbering to plots
      if (!id.includes('Road') && !id.includes('Garden') && !id.includes('Common') && !id.includes('ENTRANCE')) {
        // Only show labels when zoomed in enough that plots are visually large.
        // Default satellite zoom is 17 — labels stay hidden until user zooms in past 18.5.
        // From 18.5→21 they scale smoothly from 7px to 10px.
        if (currentZoom >= 18.5) {
          const fontSize = Math.floor(Math.min(10, Math.max(7, (currentZoom - 18.5) * 1.2 + 7)));
          
          const icon = L.divIcon({
            className: '', 
            html: `<div style="display: flex; justify-content: center; align-items: center; width: 0; height: 0;"><span style="font-size: ${fontSize}px; color: #1a1a1a; font-weight: 900; font-family: 'Inter', sans-serif; text-shadow: 0px 0px 2px rgba(255, 255, 255, 1.0), 0px 0px 4px rgba(255, 255, 255, 0.8); pointer-events: none; white-space: nowrap;">${id}</span></div>`,
            iconSize: [0, 0]
          });
          
          L.marker(poly.getBounds().getCenter(), { 
            icon: icon, 
            interactive: false 
          }).addTo(leafletPolygonsLayer);
        }
      }
    }
  }
}

document.getElementById('btn-map-view').addEventListener('click', () => {
  mapVisible = !mapVisible;
  const mc = document.getElementById('map-container');
  const cc = document.getElementById('canvas-container');
  
  if (mapVisible) {
    mc.classList.remove('hidden');
    cc.style.display = 'none';
    document.getElementById('branding').style.display = 'none';
    document.getElementById('compass').style.display = 'none';
    
    if (!leafletMap) {
      const isGVK = window.location.pathname.includes('gvk');
      let centerLat, centerLng, initialZoom;
      if (isGVK) {
        // Center vertically (y=0.5), shift right (x=0.6) to leave room for UI, and zoom out enough to fit 1km height.
        const [clat, clng] = interpolateGPS(window.mapCornersGVK, 0.6, 0.5);
        centerLat = clat;
        centerLng = clng;
        initialZoom = 17.1; 
      } else {
        centerLat = (15.180339897040298 + 15.177233499928514) / 2;
        centerLng = (76.90851330757143 + 76.91251516342165) / 2;
        initialZoom = 18.6;
      }
      
      leafletMap = L.map('leaflet-map', { zoomControl: false, zoomSnap: 0.1, zoomDelta: 0.5 }).setView([centerLat, centerLng], initialZoom);
      
      // Keep boundaries dynamically scaled on zoom to avoid thick line clumping
      leafletMap.on('zoomend', window.redrawNativePolygons);
      
      L.control.zoom({ position: 'topright' }).addTo(leafletMap);
      
      L.tileLayer('http://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
        maxZoom: 22,
        subdomains:['mt0','mt1','mt2','mt3']
      }).addTo(leafletMap);

      leafletPolygonsLayer = L.layerGroup().addTo(leafletMap);
      window.redrawNativePolygons();
    } else {
      window.redrawNativePolygons();
      leafletMap.invalidateSize();
    }
    
    // Hide calibration UI (if any exists)
    const debugUI = document.getElementById('map-debug-ui');
    if (debugUI) debugUI.classList.add('hidden');
  } else {
    mc.classList.add('hidden');
    cc.style.display = '';
    document.getElementById('branding').style.display = '';
    document.getElementById('compass').style.display = '';
  }
});

document.getElementById('btn-locate').addEventListener('click', () => {
  const isGVK = window.location.pathname.includes('gvk');
  const mapsUrl = isGVK 
    ? 'https://maps.app.goo.gl/C4nRnpS5zJWQqimP7' 
    : 'https://maps.app.goo.gl/Q3nZAtnFWhMkbGUq7';
  window.open(mapsUrl, '_blank');
});

document.getElementById('btn-gallery').addEventListener('click', () => document.getElementById('gallery-modal').classList.remove('hidden'));
document.getElementById('btn-info').addEventListener('click', () => document.getElementById('info-modal').classList.remove('hidden'));

document.querySelectorAll('.modal-overlay, .modal-close').forEach(el => {
  el.addEventListener('click', () => document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden')));
});

document.getElementById('btn-share').addEventListener('click', async () => {
  const shareData = {
    title: 'Sri Lakshmi Anjaneya Gardens',
    text: 'Check out this premium gated plotting community!',
    url: 'https://shri-lakshmi-anjenaya-garden.vercel.app/'
  };

  // If the browser/OS supports native sharing (like iOS, Android, or Windows 11)
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (err) {
      console.log('Share canceled or failed:', err);
    }
  } else {
    // Fallback for older browsers: show our custom modal
    const modal = document.getElementById('share-modal');
    const input = document.getElementById('share-link-input');
    const copyBtn = document.getElementById('btn-copy-link');

    input.value = shareData.url;
    modal.classList.remove('hidden');

    copyBtn.textContent = 'Copy';
    copyBtn.style.color = '#4facfe';
    copyBtn.style.borderColor = 'rgba(79,172,254,0.4)';
  }
});

// Copy Link Button Logic
document.getElementById('btn-copy-link').addEventListener('click', async () => {
  const input = document.getElementById('share-link-input');
  const copyBtn = document.getElementById('btn-copy-link');
  try {
    await navigator.clipboard.writeText(input.value);
    copyBtn.textContent = 'Copied!';
    copyBtn.style.color = '#2ecc71';
    copyBtn.style.borderColor = '#2ecc71';
  } catch (err) {
    // Select input as fallback for older devices
    input.select();
    document.execCommand('copy');
    copyBtn.textContent = 'Copied!';
    copyBtn.style.color = '#2ecc71';
    copyBtn.style.borderColor = '#2ecc71';
  }
});

// ════════════════════════════════════════════════════════
//  RESIZE & ANIMATE
// ════════════════════════════════════════════════════════

function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const a = w / h;
  renderer.setSize(w, h);
  labelRenderer.setSize(w, h);
  perspCamera.aspect = a;
  perspCamera.updateProjectionMatrix();

  // Smart-fit math: ensures entire layout is centered and visible
  const mapAspect = LAYOUT_W / LAYOUT_H;
  let fW, fH;
  if (a > mapAspect) {
    // Screen is ultra-wide: height is context (Desktop)
    fH = LAYOUT_H * 1.05; 
    fW = fH * a;
  } else {
    // Screen is portrait or narrower than map: width is context (Mobile)
    fW = LAYOUT_W * 1.05; 
    fH = fW / a;
  }
  
  // Shift the camera target slightly right on desktop so the layout moves left into the unobstructed visual center 
  const shiftX = 0; // Removed shift for perfect centering
  
  orthoCamera.left = -fW / 2 + shiftX;
  orthoCamera.right = fW / 2 + shiftX;
  orthoCamera.top = fH / 2;
  orthoCamera.bottom = -fH / 2;
  orthoCamera.updateProjectionMatrix();

  lineMaterialsToUpdate.forEach(mat => {
    if (mat && mat.resolution) mat.resolution.set(w, h);
  });
}

window.addEventListener('resize', handleResize);
handleResize();
requestAnimationFrame(handleResize);

function animate() {
  requestAnimationFrame(animate);
  controls.update();

  // ── Pinch/Twist Inertia: smooth glide-to-stop after finger release ──
  if (!pinchState) {
    // Apply remaining zoom momentum
    if (Math.abs(zoomMomentum) > 0.0001) {
      if (!is3D) {
        orthoCamera.zoom /= (1 + zoomMomentum);
        orthoCamera.zoom = Math.max(0.25, orthoCamera.zoom); // no upper cap
        orthoCamera.updateProjectionMatrix();
      } else {
        const dist = perspCamera.position.distanceTo(controls.target);
        const newDist = Math.max(controls.minDistance, Math.min(controls.maxDistance, dist * (1 + zoomMomentum)));
        const dir = perspCamera.position.clone().sub(controls.target).normalize();
        perspCamera.position.copy(controls.target).addScaledVector(dir, newDist);
      }
      zoomMomentum *= 0.92; // Decay
    }

    // Apply remaining rotation momentum
    if (Math.abs(rotateMomentum) > 0.0002) {
      const offset = activeCamera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      // Flipped sign corresponds to touchmove match
      spherical.theta += rotateMomentum;
      offset.setFromSpherical(spherical);
      activeCamera.position.copy(controls.target).add(offset);
      activeCamera.lookAt(controls.target);
      rotateMomentum *= 0.92; // Decay
    }
  }

  // Process smooth color cascade fade sequence queue
  if (cascadeIndex < cascadeQueue.length) {
    // Fast release: 12 plots per frame. Keeps it lag-free but restores the wave animation.
    for (let i = 0; i < 12 && cascadeIndex < cascadeQueue.length; i++) {
      inProgressFades.push(cascadeQueue[cascadeIndex]);
      cascadeIndex++;
    }
  }

  // Actively lerp the currently fading objects
  for (let i = inProgressFades.length - 1; i >= 0; i--) {
    const item = inProgressFades[i];
    
    if (selectedPlotId === item.mesh.userData.plotId) {
      inProgressFades.splice(i, 1);
      continue;
    }

    const mat = item.mesh.material;
    const opacityDiff = item.target - mat.opacity;
    mat.opacity += opacityDiff * 0.25; // FAST LERP for smooth but quick fade
    
    if (item.mesh.userData.targetColor) {
      mat.color.lerp(item.mesh.userData.targetColor, 0.25);
    }

    // Snap to completion
    if (Math.abs(opacityDiff) < 0.01) {
      mat.opacity = item.target;
      if (item.mesh.userData.targetColor) mat.color.copy(item.mesh.userData.targetColor);
      inProgressFades.splice(i, 1);
    }
  }

  // Update Compass to track camera azimuth angle live
  const compassSvg = document.querySelector('#compass svg');
  if (compassSvg) {
    const azimuth = controls.getAzimuthalAngle();
    compassSvg.style.transform = `rotate(${azimuth}rad)`;
  }


  renderer.render(scene, activeCamera);
  labelRenderer.render(scene, activeCamera);
}

animate();

// Hide loader once initial textures and fonts are ready
requestAnimationFrame(() => {
  const loader = document.getElementById('preloader');
  if (loader) {
    loader.classList.add('fade-out');
    setTimeout(() => loader.style.display = 'none', 1000);
  }
});

// Map calibration logic removed as requested.
console.log('Sri Lakshmi Anjaneya Gardens / GVK Enclave — Image-based viewer loaded:', Object.keys(plotData).length, 'plots');

// ════════════════════════════════════════════════════════
//  LIGHTBOX LOGIC
// ════════════════════════════════════════════════════════
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCloseBtn = document.getElementById('lightbox-close');
const lightboxPrevBtn = document.getElementById('lightbox-prev');
const lightboxNextBtn = document.getElementById('lightbox-next');
const lightboxOverlay = lightbox.querySelector('.lightbox-overlay');

let currentImageIndex = 0;
const galleryImages = Array.from(document.querySelectorAll('#gallery-grid img'));

// Preload the adjacent images in the background so there is zero lag when user clicks next
function preloadAdjacentImages() {
  const nextIdx = (currentImageIndex === galleryImages.length - 1) ? 0 : currentImageIndex + 1;
  const prevIdx = (currentImageIndex === 0) ? galleryImages.length - 1 : currentImageIndex - 1;
  
  const imgNext = new Image();
  imgNext.src = galleryImages[nextIdx].src;
  
  const imgPrev = new Image();
  imgPrev.src = galleryImages[prevIdx].src;
}

// Update the image with a buttery smooth fade transition
function updateLightboxImage(index) {
  if (index < 0 || index >= galleryImages.length) return;
  currentImageIndex = index;
  
  // Fade out current image
  lightboxImg.classList.remove('loaded');
  
  // Wait for fade out CSS animation, then swap src
  setTimeout(() => {
    lightboxImg.src = galleryImages[currentImageIndex].src;
    
    // When the new image is fully loaded into memory, fade it in
    lightboxImg.onload = () => {
      lightboxImg.classList.add('loaded');
      preloadAdjacentImages();
    };
  }, 250); // Matches CSS opacity transition
}

function openLightbox(index) {
  if (index < 0 || index >= galleryImages.length) return;
  lightbox.classList.remove('hidden');
  
  // Instantly load without fade-out delay since we are just opening
  currentImageIndex = index;
  lightboxImg.src = galleryImages[currentImageIndex].src;
  lightboxImg.onload = () => {
    lightboxImg.classList.add('loaded');
    preloadAdjacentImages();
  };
}

function closeLightbox() {
  lightbox.classList.add('hidden');
  lightboxImg.classList.remove('loaded');
  setTimeout(() => { if(lightbox.classList.contains('hidden')) lightboxImg.src = ''; }, 400);
}

function showPrevImage() {
  const newIdx = (currentImageIndex === 0) ? galleryImages.length - 1 : currentImageIndex - 1;
  updateLightboxImage(newIdx);
}

function showNextImage() {
  const newIdx = (currentImageIndex === galleryImages.length - 1) ? 0 : currentImageIndex + 1;
  updateLightboxImage(newIdx);
}

// Attach click events to all gallery images
galleryImages.forEach((img, index) => {
  img.addEventListener('click', () => openLightbox(index));
});

lightboxCloseBtn.addEventListener('click', closeLightbox);
lightboxOverlay.addEventListener('click', closeLightbox);
lightboxPrevBtn.addEventListener('click', showPrevImage);
lightboxNextBtn.addEventListener('click', showNextImage);

// Keyboard navigation
window.addEventListener('keydown', (e) => {
  if (lightbox.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPrevImage();
  if (e.key === 'ArrowRight') showNextImage();
});
