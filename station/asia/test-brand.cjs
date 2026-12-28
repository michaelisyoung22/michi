const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(__dirname + '/' + file, 'utf8');
const manifest = JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.short_name, 'Michi');
assert.equal(manifest.start_url, './preview/');
for (const key of ['scope', 'id']) assert.equal(manifest[key], './');
for (const icon of manifest.icons) assert.ok(read(icon.src).length);

const handlers = {};
const root = 'https://michaelisyoung22.github.io/michi/station/asia/';
const release = vm.runInNewContext(read('sw.js') + '\nRELEASE', {
  URL, self: {location: root + 'sw.js', addEventListener(k,v){ handlers[k] = v; }}
});
for (const [,version] of read('index.html').matchAll(/\?v=([^"]+)"/g)) assert.equal(version,release);
assert.ok(read('hubs.js').includes("window.michiBuild='" + release + "'"));
for (const path of ['../', '../index.html', '../app.js', 'preview/', 'preview/index.html', 'preview/jp.json']) {
  handlers.fetch({request: {url:new URL(path,root).href, method:'GET'},
                  respondWith(){ assert.fail('Unexpected interception ' + path) }});
}

// Exercise the real entry-point selection with lightweight view spies.
const app = read('app.js');
const start = app.lastIndexOf('const p14=');
assert.ok(start >= 0);
function view(search, saved) {
  const calls = [];
  vm.runInNewContext(app.slice(start), {
    URLSearchParams, location:{search}, S:{'0150':{}}, locales:['en','ko','ja','zh','zh-Hant'],
    getLocal:()=>saved, language15:()=>calls.push('languages'),
    launch14:install=>calls.push(install ? 'install':'home'),
    routeExample:()=>calls.push('route'), render:()=>calls.push('render')
  });
  return calls;
}
assert.deepEqual(view(''),['languages']);
for(const lang of ['en','ko','ja','zh','zh-Hant']) assert.deepEqual(view('',lang),['home']);
assert.deepEqual(view('?install=1'),['install']);
assert.deepEqual(view('?station=0150'),['route','render']);
console.log('Brand, launch, install, deep link, version and service worker boundaries OK');
// Independent PWA scopes must ship the same accessible entry and theme options.
for (const file of ['ride.css','ride.js','welcome.js','welcome.css','looks.css','compact.css']) {
  const original=read('../'+file);
  const expected=file==='ride.js'?original.replace(/^ SG:\[.*\n/m,''):original;
  assert.equal(read(file),expected,file+' differs from Korea');
  if(file!=='compact.css') assert.equal(read(file),read('preview/'+file),file+' differs from global preview');
}
