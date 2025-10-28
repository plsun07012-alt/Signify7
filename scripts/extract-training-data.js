import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const inputFile = process.argv[2] || path.join(__dirname, '../attached_assets/bim-training-data-1761623355527_1761623390854.json');
const outputDir = process.argv[3] || path.join(__dirname, '../training-data');

console.log('🚀 BIM Training Data Extractor');
console.log('================================');
console.log(`Input: ${inputFile}`);
console.log(`Output: ${outputDir}\n`);

if (!fs.existsSync(inputFile)) {
  console.error('❌ Error: Input file not found!');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(inputFile, 'utf8'));

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const stats = {};

data.forEach((sample, index) => {
  const { gesture, imageData, timestamp, quality } = sample;
  
  if (!stats[gesture]) {
    stats[gesture] = 0;
  }
  stats[gesture]++;
  
  const gestureDir = path.join(outputDir, gesture);
  if (!fs.existsSync(gestureDir)) {
    fs.mkdirSync(gestureDir, { recursive: true });
  }
  
  const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');
  
  const filename = `${gesture}_${timestamp}_q${Math.round(quality * 100)}.jpg`;
  const filepath = path.join(gestureDir, filename);
  
  fs.writeFileSync(filepath, buffer);
  
  if ((index + 1) % 100 === 0) {
    console.log(`✓ Processed ${index + 1}/${data.length} images...`);
  }
});

console.log('\n✅ Extraction Complete!');
console.log('\n📊 Training Data Summary:');
console.log('========================');

Object.entries(stats)
  .sort((a, b) => b[1] - a[1])
  .forEach(([gesture, count]) => {
    console.log(`  ${gesture.padEnd(15)} ${count.toString().padStart(4)} images`);
  });

console.log(`\n📁 Total: ${data.length} images in ${Object.keys(stats).length} gestures`);
console.log(`\n🎯 Next Steps:`);
console.log(`   1. Open https://teachablemachine.withgoogle.com/train/image`);
console.log(`   2. For each gesture folder in '${outputDir}':`);
console.log(`      - Create a class with the gesture name`);
console.log(`      - Upload all images from that folder`);
console.log(`   3. Train the model`);
console.log(`   4. Export as "TensorFlow.js" → Download`);
console.log(`   5. Replace files in 'client/public/model/' with the new model files`);
console.log(`\n✨ This will fix the detection issues, especially for "sains"!\n`);
