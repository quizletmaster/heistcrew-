// Joins src/*.js into the single index.html that GitHub Pages serves. Run: node build.js
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'src');
const js = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
fs.writeFileSync(path.join(__dirname, 'index.html'), fs.readFileSync(path.join(dir, 'page.html'), 'utf8').replace('/*GAME*/', () => js));
console.log('index.html', (fs.statSync(path.join(__dirname, 'index.html')).size / 1024).toFixed(0) + ' KB');
