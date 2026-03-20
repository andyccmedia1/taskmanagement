const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

const escapeRegExp = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // $& means the whole matched string
}

const colorMap = {
    // Backgrounds (Notion Dark)
    '#0a0e1a': '#191919',
    '#111827': '#202020',
    '#1a2235': '#2a2a2a',
    '#1e293b': '#373c3f',
    '#334155': '#454a4d',
    '#232d42': '#2f3437',

    // Text
    '#f1f5f9': '#ebebeb',
    '#94a3b8': '#9b9b9b',
    '#64748b': '#7a7a7a',

    // Accents (Anime Pastels - Notion uses flat muted colors, anime brings pastels)
    '#6366f1': '#7a8cff', // Indigo primary -> Soft Indigo
    '#818cf8': '#9db0ff',
    '#7c3aed': '#9b8bff', // Violet -> Lavender
    '#059669': '#75d398', // Emerald -> Mint
    '#10b981': '#85e0a3',
    '#d97706': '#ffae5a', // Amber -> Peach
    '#ef4444': '#ff7e82', // Red -> Soft Red

    // RGBA definitions (needs escaping)
    'rgba(99,102,241': 'rgba(122,140,255', // Indigo
    'rgba(124,58,237': 'rgba(155,139,255', // Violet
    'rgba(5,150,105': 'rgba(117,211,152',  // Emerald
    'rgba(217,119,6': 'rgba(255,174,90',   // Amber
    'rgba(239,68,68': 'rgba(255,126,130',  // Red
    'rgba(148,163,184': 'rgba(155,155,155', // Slate -> Grey
    'rgba(16,185,129': 'rgba(133,224,163',  // Emerald light
};

function processDirectory(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDirectory(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let changed = false;

            for (const [oldColor, newColor] of Object.entries(colorMap)) {
                // Case-insensitive replacement for hex codes
                const regex = new RegExp(escapeRegExp(oldColor), 'gi');
                if (regex.test(content)) {
                    content = content.replace(regex, newColor);
                    changed = true;
                }
            }

            if (changed) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log(`Updated: ${fullPath}`);
            }
        }
    }
}

processDirectory(srcDir);
console.log('Done!');
