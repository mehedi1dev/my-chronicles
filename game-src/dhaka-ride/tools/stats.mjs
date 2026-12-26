import fs from 'fs';const d=JSON.parse(fs.readFileSync('osm-data/demo.json'));const c={};const inc=(k)=>c[k]=(c[k]||0)+1;
for(const e of d.elements){const t=e.tags||{};if(t.building){inc('B:'+e.type);inc('b:'+t.building);if(t['building:levels'])inc('levels');if(t.height)inc('height')}
if(t['building:part'])inc('part');
if(t.highway)inc('h:'+e.type+':'+t.highway+(t.bridge?':br'+(t.layer||''):'')+(t.tunnel?':tun':''));if(t.lanes&&t.highway)inc('lanes'+t.lanes);if(t.width&&t.highway)inc('width');if(t.railway)inc('r:'+e.type+':'+t.railway+(t.bridge?':br':'')+(t.layer||''));for(const k of['natural','waterway','leisure','landuse','man_made','area:highway'])if(t[k])inc(k+':'+e.type+':'+t[k]);if(e.type=='node'&&t.name)inc('poi')}
console.log(Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x.join('=')).join('  '));
const nm={};for(const e of d.elements){const t=e.tags||{};if((t['building:levels']>18||t.tourism||/Sangsad|Bashundhara City|Sonargaon|Parliament|National Museum/i.test(t['name:en']||t.name||''))&&(t.name)&&e.type!='node')console.log(e.type,e.id,t['name:en']||t.name,t['building:levels']||'',t.height||'',t.building||'', e.bounds?((e.bounds.minlat+e.bounds.maxlat)/2).toFixed(4)+','+((e.bounds.minlon+e.bounds.maxlon)/2).toFixed(4):'')}
console.log([...new Set(d.elements.filter(e=>e.tags?.highway&&e.tags.bridge).map(e=>e.tags['name:en']||e.tags.name))].join(' | '))
