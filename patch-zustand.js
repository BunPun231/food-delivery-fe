const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.js') || fullPath.endsWith('.mjs')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('process.env ? process.env.MODE') || content.includes('process.env')) {
        // Safe process.env replacement
        content = content.replace(/\(process\.env \? process\.env\.MODE : void 0\)/g, '"development"');
        content = content.replace(/process\.env\.NODE_ENV/g, '"development"');
        fs.writeFileSync(fullPath, content, 'utf8');
      }
    }
  }
}

replaceInDir(path.join(__dirname, 'node_modules/zustand'));
console.log('Zustand patched safely.');
