const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const m = require('../assets/memoria.js');
const [old, next] = ['001','002'].map(id => readFileSync(join(__dirname,'../exemplos/C-'+id+'.txt'),'utf8'));
const history = [old,next].reduce((list, doc) => m.add(list,m.extract(doc),doc,'teste'),[]);
const base = {operator:'Alfa Saúde (fictícia)',contract:'CL-07',item:'MAT-001',billing:'separada',date:'2026-12-01'};
test('Gabarito independente da interpretação dos dois comunicados', () => {
  for(const [idx, fields] of [['C-001','2026-10-01','2026-11-30','separada'],['C-002','2026-12-01','2027-02-28','pacote']].entries()){
    const r=history[idx];
    assert.deepEqual([r.doc,r.start,r.end,r.mode],fields);
    assert.deepEqual([r.operator,r.contract,r.item,r.page],[base.operator,base.contract,base.item,2]);
    assert.ok(r.source.split('--- PÁGINA ---')[1].includes(r.quote));
  }
});
for(const [dt,expected] of [['2026-09-30','unknown'],['2026-10-01','compatible'],['2026-11-30','compatible'],['2026-12-01','alert'],['2027-02-28','alert'],['2027-03-01','unknown']]){
  test('Vigência em '+dt,()=>assert.equal(m.audit(history,{...base,date:dt}).state,expected));
}
test('Contrato, operadora, data, item ou forma de cobrança desconhecidos',()=>{
  for(const variants of [{contract:'CL-08'},{operator:'Outra'},{date:'2026-02-30'},{item:'MAT-099'},{billing:''}]){
    assert.equal(m.audit(history,{...base,...variants}).state,'unknown');
  }
  assert.equal(m.audit([],base).state,'unknown');
  assert.equal(m.audit(history,{...base,billing:'pacote'}).state,'compatible');
});
test('Recusa duplicidade, vigência sobreposta, exceção e cláusula sem fonte',()=>{
  assert.throws(()=>m.add(history,history[0],old,'teste'),/identificador/);
  const overlap=next.replace('C-002','C-003').replace('2026-12-01','2026-11-30');
  assert.throws(()=>m.add(history,m.extract(overlap),overlap,'teste'),/sobreposição/);
  assert.throws(()=>m.extract(next.replace('Exceções: nenhuma.','Exceções: urgência.')));
  assert.throws(()=>m.extract(next.replace('2027-02-28','2025-02-28')));
  assert.throws(()=>m.validate({...history[1],page:1},next));
});
