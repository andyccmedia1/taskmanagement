const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // 1. Flatten overall black dropshadows
    if (content.match(/rgba\(0,\s*0,\s*0,\s*0\.[345]\)/g)) {
        content = content.replace(/rgba\(0,\s*0,\s*0,\s*0\.[345]\)/g, 'rgba(0,0,0,0.15)');
        changed = true;
    }

    // 2. Reduce shadow spread
    if (content.match(/0 8px 32px/g)) {
        content = content.replace(/0 8px 32px/g, '0 4px 12px');
        changed = true;
    }
    if (content.match(/0 16px 48px/g)) {
        content = content.replace(/0 16px 48px/g, '0 8px 24px');
        changed = true;
    }
    if (content.match(/0 4px 20px/g)) {
        content = content.replace(/0 4px 20px/g, '0 2px 8px');
        changed = true;
    }
    if (content.match(/0 8px 24px/g)) {
        content = content.replace(/0 8px 24px/g, '0 4px 12px');
        changed = true;
    }

    // 3. BucketNode specific neon glow (0 0 60px)
    if (filePath.includes('BucketNode.tsx')) {
        if (content.includes('boxShadow: `0 0 60px ${colors.glow}`')) {
            content = content.replace('boxShadow: `0 0 60px ${colors.glow}`', 'boxShadow: \'0 4px 16px rgba(0,0,0,0.1)\'');
            changed = true;
        }
    }

    // 4. CaptureButton glowing shadows
    if (filePath.includes('CaptureButton.tsx')) {
        // 99, 102, 241 is the old indigo
        if (content.match(/rgba\(99,\s*102,\s*241,\s*0\.[46]\)/g)) {
            content = content.replace(/rgba\(99,\s*102,\s*241,\s*0\.[46]\)/g, 'rgba(122, 140, 255, 0.2)');
            changed = true;
        }
    }

    if (changed) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Flattened shadows in: ${filePath}`);
    }
}

function processDirectory(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDirectory(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
            processFile(fullPath);
        }
    }
}

processDirectory(srcDir);
console.log('Shadow flattening done!');
