
const fs = require('fs');
const path = require('path');

const filePath = 'D:\\workspace\\fullstack-egygo\\frontend\\src\\pages\\GuideDetailPage.tsx';
const content = fs.readFileSync(filePath, 'utf8');

const lines = content.split('\n');
lines.forEach((line, index) => {
    if (line.includes('`')) {
        console.log(`Line ${index + 1}: ${line.trim()}`);
    }
});
