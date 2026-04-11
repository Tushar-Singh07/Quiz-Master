const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'online-quiz-app', 'src');

function findAndReplace(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      findAndReplace(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // We previously wrote `${import.meta.env.VITE_API_URL || "http://localhost:5000"}`
      // We want to replace it with `${import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? "" : "http://localhost:5000")}`
      // Let's do a strict replace
      const targetStr = '${import.meta.env.VITE_API_URL || "http://localhost:5000"}';
      const replacement = '${import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? "" : "http://localhost:5000")}';
      
      if (content.includes(targetStr)) {
        let newContent = content.split(targetStr).join(replacement);
        if (content !== newContent) {
          fs.writeFileSync(fullPath, newContent, 'utf8');
          console.log(`Updated: ${fullPath}`);
        }
      }
    }
  }
}

findAndReplace(srcDir);
console.log('Done replacing URLs again');
