const fs=require('node:fs'),assert=require('node:assert/strict');
const engine='wp-content/plugins/lamar-rechner/assets/js/engine.js';
const E=require('./output/'+engine);
const read=path=>fs.readFileSync(path,'utf8');
const data=folder=>JSON.parse(read('output/'+folder+'preisrechner/index.html').match(/window.LamarRechnerData=(.*);<\/script>/)[1]);
const d=data('');
assert.deepEqual(d,data('original/'));
if(process.argv[2])assert.equal(read(process.argv[2]+'/'+engine),read('output/'+engine));
const examples={umzug:{living_sofa_2:2,distance_km:30},transport:{tr_fridge:1,distance_km:25},entruempelung:{site_size_m2:70},klavier:{instrument:'klein',distance_km:30}};
for(const [mode,fields] of Object.entries(examples)){
 const r=E.calculate(d.schema,mode,fields,d.prices,d.settings);
 console.log(mode,r.status,r.meta,r.lines.length);
 assert(r.lines.length>0);
 assert(r.meta.length>0);
}
