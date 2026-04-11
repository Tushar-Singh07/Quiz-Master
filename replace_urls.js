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
      if (content.includes('http://localhost:5000')) {
        
        let newContent = content;

        // Replace "http://localhost:5000..." with `${import.meta.env.VITE_API_URL}...`
        // We capture what's inside the quote.
        newContent = newContent.replace(/"http:\/\/localhost:5000([^"]*)"/g, '`${import.meta.env.VITE_API_URL || "http://localhost:5000"}$1`');
        
        // Single quotes
        newContent = newContent.replace(/'http:\/\/localhost:5000([^']*)'/g, '`${import.meta.env.VITE_API_URL || "http://localhost:5000"}$1`');
        
        // Backticks
        // For backticks, it is already a template literal.
        // E.g. `http://localhost:5000/api/users/${id}`
        // becomes `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/users/${id}`
        newContent = newContent.replace(/`http:\/\/localhost:5000/g, '`${import.meta.env.VITE_API_URL || "http://localhost:5000"}');

        if (content !== newContent) {
          fs.writeFileSync(fullPath, newContent, 'utf8');
          console.log(`Updated: ${fullPath}`);
        }
      }
    }
  }
}

findAndReplace(srcDir);
console.log('Done replacing URLs');
