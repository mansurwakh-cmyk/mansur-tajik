const fs = require('fs'), p = f => require('path').join(__dirname, f), read = f => fs.readFileSync(p(f), 'utf8');
fs.mkdirSync(p('www'), { recursive: true });
const html = read('ui.html').replace('/*ENGINE*/', () => read('engine.js')).replace('/*I18N*/', () => read('i18n.js')).replace('/*ART*/', () => read('art.js'));
fs.writeFileSync(p('www/index.html'), html);
fs.writeFileSync(p('Sarmoya_Tajikistan.html'), html);
