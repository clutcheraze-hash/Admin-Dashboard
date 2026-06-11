const fs = require('fs');

let code = fs.readFileSync('src/app/engine.js', 'utf8');

// Normalize line endings to \n
code = code.replace(/\r\n/g, '\n');

const target = `// Build the ground plane using the native SVG blueprint!
document.fonts.ready.then(() => {
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false; // Disabled to eliminate massive main-thread freeze
  // Use default flipY=true (Three.js flips V correctly for flat plane)

  const groundGeo = new THREE.PlaneGeometry(PLANE_W, PLANE_H);
  const groundMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
  groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.05, 0); // just below hit-boxes
  groundMesh.renderOrder = 0; // ensure ground draws first
  scene.add(groundMesh);`;

const replacement = `// Build the ground plane using the native SVG blueprint!
document.fonts.ready.then(() => {
  const img = new Image();
  img.src = '/blueprint.svg';
  img.onload = () => {
    const canvas = document.createElement('canvas');
    const targetSize = 8192; 
    const scale = Math.max(1, targetSize / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = img.naturalWidth * scale;
    canvas.height = img.naturalHeight * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1B1E23'; 
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;

    const groundGeo = new THREE.PlaneGeometry(PLANE_W, PLANE_H);
    const groundMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
    groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.set(0, -0.05, 0);
    groundMesh.renderOrder = 0;
    scene.add(groundMesh);
  };`;

if (code.includes(target)) {
    code = code.replace(target, replacement);
    fs.writeFileSync('src/app/engine.js', code, 'utf8');
    console.log('Success');
} else {
    console.log('Target not found');
}
