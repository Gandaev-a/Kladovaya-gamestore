const fs = require('node:fs');
const path = require('node:path');
const asset = file => fs.readFileSync(path.join(__dirname, file));
const read = file => asset(file).toString('utf8');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="app/style.css">', () => '<style>\n' + read('app/style.css') + '</style>')
  .replace(/"(app\/kladovaya(?:-icon)?\.(svg|png))"/g, (_, file, format) =>
    '"data:image/' + (format==='svg' ? 'svg+xml' : format) + ';base64,' + asset(file).toString('base64') + '"')
  .replace(/<script src="(app\/[\w-]+\.js)"><\/script>/g, (_, file) =>
    '<script>\n' + read(file) + '</script>');
fs.writeFileSync(path.join(__dirname,'arcade.html'), html);
