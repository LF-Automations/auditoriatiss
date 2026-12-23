/* Motor local da demonstração: o histórico contém somente regras confirmadas. */
'use strict';
const MemoriaTISS = (() => {
  const key = 'auditoriatiss.regras.demo.v3';
  const modes = { separada: 'Cobrança separada permitida', pacote: 'Item incluído no pacote' };
  const clean = value => typeof value === 'string' && value.trim() !== '';
  function date(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
    const d = new Date(value + 'T00:00:00Z');
    return Number.isFinite(d.valueOf()) && d.toISOString().slice(0,10) === value;
  }
  function pages(text) {
    return text.replace(/\r\n?/g,'\n').trim().split(/\n\s*--- PÁGINA ---\s*\n/);
  }
  function extract(text) {
    const parts = pages(text);
    const meta = {};
    for (const field of ['Documento','Operadora','Contrato']) {
      const hits = [...parts[0].matchAll(new RegExp('^' + field + ': (.+)$', 'gm'))];
      if (hits.length !== 1) throw Error('Confira o identificador “' + field + '” na primeira página.');
      meta[field] = hits[0][1].trim();
    }
    if (!parts[0].startsWith('COMUNICADO FICTÍCIO')) throw Error('Importe um comunicado fictício no modelo dos exemplos.');
    const found = [];
    const pattern = /^Para atendimentos de (\d{4}-\d{2}-\d{2}) a (\d{4}-\d{2}-\d{2}), o item ([A-Z0-9-]+) (pode ser cobrado separadamente|integra o pacote e deve ser revisado se cobrado separadamente)\. Exceções: nenhuma\.$/gm;
    for (const [index, page] of parts.entries()) {
      for (const match of page.replace(/(Para atendimentos de [\s\S]*?Exceções: nenhuma\.)/g, clause=>clause.replace(/\s+/g," ")).matchAll(pattern)) {
        found.push({doc:meta.Documento, operator:meta.Operadora, contract:meta.Contrato,
          start:match[1],end:match[2],item:match[3],mode:match[4].startsWith('pode')?'separada':'pacote',
          page:index+1,quote:match[0]});
      }
    }
    if (found.length !== 1) throw Error('Interpretação pendente. O modelo aceita uma cláusula de cobrança por item, com datas explícitas e sem exceções. Nenhuma regra foi ativada.');
    validate(found[0],text);
    return found[0];
  }
  function validate(rule,text) {
    if (!rule || !['doc','operator','contract','item','quote'].every(k=>clean(rule[k])) ||
      !Object.hasOwn(modes,rule.mode) || !date(rule.start) || !date(rule.end) || rule.end < rule.start ||
      !Number.isInteger(rule.page) || rule.page < 1 || !pages(text)[rule.page-1]?.replace(/\s+/g," ").includes(rule.quote.replace(/\s+/g," "))) {
      throw Error('Regra incompleta, período inválido ou trecho ausente na página indicada.');
    }
  }
  function add(history,rule,source,method) {
    validate(rule,source);
    for (const old of history) {
      if (old.operator !== rule.operator || old.contract !== rule.contract) continue;
      if (old.doc === rule.doc) throw Error('Este identificador de documento já foi aprovado neste contrato.');
      if (old.item === rule.item && old.start <= rule.end && rule.start <= old.end)
        throw Error('Há sobreposição de vigências para o mesmo item e contrato. Resolva o conflito na fonte antes de aprovar.');
    }
    return [...history,{...rule,source,method,approvedAt:new Date().toISOString()}];
  }
  function audit(history,guide) {
    if (!date(guide.date) || ![guide.operator,guide.contract,guide.item].every(clean) || !['separada','pacote'].includes(guide.billing))
      return {state:'unknown',message:'Contexto incompleto para conferir a regra documental.'};
    const matches=history.filter(r=>r.operator===guide.operator && r.contract===guide.contract && r.item===guide.item && r.start<=guide.date && guide.date<=r.end);
    if(matches.length!==1) return {state:'unknown',message:'Sem regra aprovada aplicável a este contrato, item e atendimento.'};
    const rule=matches[0];
    if(rule.mode==='pacote' && guide.billing==='separada') return {state:'alert',rule,message:'Possível divergência: o item foi cobrado separadamente durante a vigência do pacote.'};
    return {state:'compatible',rule,message:'Sem divergência com a cláusula selecionada.'};
  }
  function read() {
    const raw=localStorage.getItem(key);
    if(!raw) return [];
    const rows=JSON.parse(raw);
    if(!Array.isArray(rows)) throw Error('Histórico local ilegível.');
    for(const row of rows) validate(row,row.source);
    return rows;
  }
  function save(rows){localStorage.setItem(key,JSON.stringify(rows));}
  return {modes,date,pages,extract,validate,add,audit,read,save};
})();
if(typeof module!=='undefined') module.exports=MemoriaTISS;
