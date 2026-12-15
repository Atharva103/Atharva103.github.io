import * as THREE from 'three';

// Render the lettering separately so it stays sharp without replacing the SUV
// photograph. The car shader applies the scene's existing dusk and shadow grade.
export function createIndianNumberPlate() {
 const canvas = document.createElement('canvas');
 canvas.width = 1040; canvas.height = 256;
 const ctx = canvas.getContext('2d');
 ctx.fillStyle = '#242627'; ctx.fillRect(0, 0, 1040, 256);
 ctx.fillStyle = '#ddd8cc'; ctx.fillRect(10, 10, 1020, 236);
 ctx.strokeStyle = '#777970'; ctx.lineWidth = 3;
 ctx.strokeRect(19, 19, 1002, 218);
 // Restrained Indian private-vehicle plate styling, including the blue IND mark.
 ctx.fillStyle = '#355779';
 ctx.font = 'bold 32px Arial, sans-serif'; ctx.textAlign = 'center';
 ctx.fillText('IND', 61, 178);
 ctx.font = '25px Arial, sans-serif'; ctx.fillText('✧', 61, 87);
 ctx.fillStyle = '#14191d';
 ctx.textBaseline = 'middle';
 ctx.font = 'bold 118px Arial, sans-serif';
 ctx.fillText('MH 12 XE 7333', 563, 133, 880);
 ctx.fillStyle = '#74766f';
 for (const x of [32, 1008]) {
  ctx.beginPath(); ctx.arc(x, 34, 5, 0, Math.PI * 2); ctx.fill();
 }
 const texture = new THREE.CanvasTexture(canvas);
 texture.anisotropy = 4;
 return texture;
}
