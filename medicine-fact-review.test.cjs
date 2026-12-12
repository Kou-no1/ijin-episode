const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const archive=require('./archive/fact-review-medicine-20261211.json'),html=fs.readFileSync(__dirname+'/index.html','utf8'),ctx=vm.createContext({window:{}});
for(const n of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+n+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(fs.readFileSync(__dirname+'/evidence.js','utf8'),ctx);
const map=new Map(ctx.EPISODES.map(e=>[e.id,e])),ev=ctx.window.IJIN_EVIDENCE;
test('four medical episodes keep IDs, origins, tags and full ruby',()=>{
 assert.equal(map.size,317);assert.equal(ctx.PEOPLE.length,232);assert.equal(archive.episodes.length,4);
 for(const {before,sources} of archive.episodes){const e=map.get(before.id);assert(e);assert.equal(e.personId,before.personId);assert.equal(e.source,before.source);assert.equal(e.sourceId,before.sourceId);assert.equal(JSON.stringify(e.tags),JSON.stringify(before.tags));assert.notEqual(e.body,before.body);assert(e.body.length>=250&&e.body.length<=420);assert(ev[e.personId].reviewed.includes(e.id));
 for(const [plain,marked] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]]){assert.equal(marked.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);assert(!/[\u3400-\u9fff々〆〇]/.test(marked.replace(/<ruby>[^<>]+<rt>[^<>]+<\/rt><\/ruby>/g,'')));}
 for(const s of sources)assert(ev[e.personId].sources.some(x=>x.url===s.url));}
});
test('historical hypothesis and current evidence are separated',()=>{
 for(const w of ['細菌','否定','ウイルス','1927年','1915年'])assert(map.get('001-02').body.includes(w));
 for(const w of ['1901年','1904年','トリパノゾーマ','日本統治下','1931年'])assert(map.get('003-02').body.includes(w));
 assert(map.get('003-01').body.includes('1897年'));assert(map.get('001-01').body.includes('支援'));
});
