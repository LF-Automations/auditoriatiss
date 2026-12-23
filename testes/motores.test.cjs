/*
 * Testes de lógica sem navegador. O DOM XML é representado por um adaptador de
 * ElementTree (stdlib Python), apenas para testes. Não valida o parser real do
 * navegador, PDF, downloads nem a interface; esses são cobertos em navegador.py.
 */
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {join} = require('node:path');
const {spawnSync} = require('node:child_process');
const vm = require('node:vm');
const root = join(__dirname,'..');
const file = path => readFileSync(join(root,path),'utf8');
const xmlFixtures = ['piloto/original.xml','piloto/revisado.xml',
    ...readdirSync(join(root,'exemplos/ensaio-30')).filter(n=>n.endsWith('.xml')).sort().map(n=>'exemplos/ensaio-30/'+n)];
const xmlByPath = new Map(xmlFixtures.map(p=>[p,file(p)]));

// Transforma as amostras reais em uma representação de árvore para os testes.
const py = `
import sys,json,xml.etree.ElementTree as ET
def node(e):
 tag=e.tag
 if tag.startswith('{'):
  ns,local=tag[1:].split('}',1)
 else:
  ns,local=None,tag
 return {'localName':local,'tagName':local,'namespaceURI':ns,'textContent':''.join(e.itertext()),'attrs':e.attrib,'children':[node(c) for c in e]}
def parse(x):
 try:
  return node(ET.fromstring(x))
 except ET.ParseError:
  return None
print(json.dumps([parse(x) for x in json.load(sys.stdin)]))
`;
function parseFixtures(xmls) {
 const p=spawnSync('python3',['-c',py],{encoding:'utf8',input:JSON.stringify(xmls),maxBuffer:10*1024*1024});
 if(p.status!==0)throw Error(p.stderr);
 return JSON.parse(p.stdout);
}
const cache=new Map([...xmlByPath.values()].map((v,i)=>[v,null]));
const parsed=parseFixtures([...cache.keys()]);
[...cache.keys()].forEach((k,i)=>cache.set(k,parsed[i]));
function decorate(n) {
 if(!n)return null;
 const children=n.children.map(decorate);
 return {...n,children,getAttribute:k=>n.attrs[k]??null,
  querySelector:selectors=>children.find(c=>selectors.split(',').map(s=>s.trim()).includes(c.tagName))||null};
}
class FixtureDOMParser {
 parseFromString(xml) {
  const tree=decorate(cache.has(xml)?cache.get(xml):parseFixtures([xml])[0]);
  return {documentElement:tree||{localName:'parsererror',children:[]},
      getElementsByTagName:n=>!tree&&n==='parsererror'?[{}]:[]};
 }
}
const sandbox=vm.createContext({DOMParser:FixtureDOMParser,MemoriaTISS:require('../assets/memoria.js'),memoryHistory:[]});
vm.runInContext(file('piloto/motor.js')+'\nglobalThis.motor=Precos;',sandbox);
const source=file('prototipo.html').split('<script>\n\'use strict\';')[1].split('let original=null')[0];
vm.runInContext("'use strict';"+source+'\nglobalThis.legacy={validate,SAMPLE_BAD,SAMPLE_GOOD};',sandbox);
const motor=sandbox.motor, legacy=sandbox.legacy;
const original=motor.parse(file('piloto/original.xml'));
const revised=motor.parse(file('piloto/revisado.xml'));
const copy=x=>JSON.parse(JSON.stringify(x));
const prices=[
 {ans:'123456',provider:'123',contract:'CL-07',table:'22',code:'10101012',start:'2026-11-01',end:'2026-11-30',price:10000},
 {ans:'123456',provider:'123',contract:'CL-07',table:'22',code:'10101012',start:'2026-12-01',end:'2026-12-31',price:11000}
];

test('Leitura das amostras SP/SADT e comparação reordenada',()=>{
 const before=motor.review(original,prices,'CL-07'),after=motor.review(revised,prices,'CL-07');
 assert.deepEqual(copy(before.map(r=>[r.guide,r.state,r.delta??null])),[['2001','Compatível',0],['2002','Revisar',-1000],['2003','Sem conclusão',null]]);
 assert.equal(motor.compare(before,after).find(r=>r.r.guide==='2002').text,'Revisar → Compatível');
});
test('Contexto desconhecido ou ambíguo não é aprovado',()=>{
 const r=original[1];
 for(const [row,rules,contract] of [
    [r,prices,'CL-08'],[r,[],'CL-07'],[r,[...prices,prices[1]],'CL-07'],
    [{...r,amount:0},prices,'CL-07'],[{...r,factor:'0.50'},prices,'CL-07'],
    [{...r,expense:true},prices,'CL-07'],[{...r,destinationOK:false},prices,'CL-07'],
    [{...r,day:'2026-02-30'},prices,'CL-07']]) assert.equal(motor.review([row],rules,contract)[0].state,'Sem conclusão');
 assert.ok(motor.review([r,r],prices,'CL-07').every(x=>x.state==='Sem conclusão'));
});
test('Rejeição de XML malformado, DTD e versão desconhecida',()=>{
 for(const xml of ['<broken>','<!DOCTYPE foo><foo/>',file('piloto/original.xml').replace('4.03.00','4.01.00')])
    assert.throws(()=>motor.parse(xml));
});
test('Centavos exatos e datas de calendário',()=>{
 assert.equal(motor.cents('110,01'),11001);
 assert.equal(motor.cents('0'),0);
 for(const invalid of ['-1','1.234','NaN','2e2',''])assert.equal(motor.cents(invalid),null);
 assert.ok(motor.date('2024-02-29'));assert.ok(!motor.date('2026-02-30'));
});
test('Amostras embutidas coincidem com arquivos distribuídos',()=>{
 const inline=file('piloto/tela.js').split('\n')[0];
 const samples=vm.runInNewContext(inline+'\npriceSamples;');
 assert.deepEqual(copy(samples),[file('piloto/original.xml'),file('piloto/revisado.xml')]);
});
test('XML didático: cinco inconsistências no original e zero no exemplo revisado',()=>{
 const issueCount=r=>r.rows.filter(x=>x.bad).length;
 assert.equal(issueCount(legacy.validate(legacy.SAMPLE_BAD)),5);
 assert.equal(issueCount(legacy.validate(legacy.SAMPLE_GOOD)),0);
 assert.equal(legacy.validate(file('piloto/original.xml')).blocked,true);
});
test('Corpus de 30 XMLs didáticos contra gabarito',()=>{
 const m=sandbox.MemoriaTISS;
 sandbox.memoryHistory=['C-001','C-002'].reduce((history,name)=>{
    const doc=file('exemplos/'+name+'.txt');
    return m.add(history,m.extract(doc),doc,'teste');
 },[]);
 const records=file('exemplos/ensaio-30/gabarito.csv').trim().split(/\r?\n/).slice(1).map(l=>l.split(','));
 const counts={VP:0,VN:0,FP:0,FN:0,NA:0};
 const names=xmlFixtures.filter(p=>p.startsWith('exemplos/ensaio-30/'));
 assert.equal(names.length,30);
 for(const path of names){
  const checked=legacy.validate(file(path));assert.equal(checked.blocked,false);
  const expected=records.filter(([name])=>name===path.split('/').pop());
  assert.ok(expected.length);
  for(const [,pos,rule,state] of expected){
   const row=checked.rows.find(r=>r.id+1===Number(pos)&&r.rule===rule);
   if(state==='nao_avaliavel'){assert.ok(row?.pending||rule==='ADM-05');counts.NA++;continue;}
   assert.ok(!row?.pending);
   const got=Boolean(row?.bad),exp=state==='alerta';
   counts[exp?(got?'VP':'FN'):(got?'FP':'VN')]++;
  }
 }
 assert.equal(Object.values(counts).reduce((a,b)=>a+b),records.length);
 assert.equal(counts.FP+counts.FN,0);
 console.log('Corpus sintético (não é ensaio manual nem teste do browser):',counts);
});
