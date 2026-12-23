'use strict';
const Precos = (() => {
 const ns='http://www.ans.gov.br/padroes/tiss/schemas';
 function children(node,name){return Array.from(node?.children||[]).filter(e=>e.namespaceURI===ns && e.localName===name);}
 function one(node,path){for(const name of path.split('/')){const list=children(node,name);if(list.length!==1)return null;node=list[0];}return node;}
 function val(node,path){const leaf=one(node,path);return leaf && !leaf.children.length ? leaf.textContent.trim():'';}
 function cents(s){if(!/^\d{1,10}([.,]\d{1,2})?$/.test(s))return null;const [a,b='']=s.replace(',','.').split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
 function date(s){return /^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);}
 function parse(xml){
  if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Use XML sem DTD ou entidades.');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw Error('XML malformado.');
  const root=doc.documentElement;
  if(root.localName!=='mensagemTISS'||root.namespaceURI!==ns||!['4.03.00','04.03.00'].includes(val(root,'cabecalho/Padrao'))||val(root,'cabecalho/identificacaoTransacao/tipoTransacao')!=='ENVIO_LOTE_GUIAS')throw Error('Esperado envio de lote SP/SADT na versão 04.03.00.');
  const lot=one(root,'prestadorParaOperadora/loteGuias'),group=one(lot,'guiasTISS'),guides=children(group,'guiaSP-SADT');
  if(!guides.length||guides.length!==group.children.length)throw Error('Selecione um lote exclusivamente SP/SADT.');
  const rows=[];
  const dest=val(root,'cabecalho/destino/registroANS');
  for(const g of guides){
   const base={lot:val(lot,'numeroLote'),ans:val(g,'cabecalhoGuia/registroANS'),guide:val(g,'cabecalhoGuia/numeroGuiaPrestador'),provider:val(g,'dadosExecutante/contratadoExecutante/codigoPrestadorNaOperadora')};
   base.destinationOK=Boolean(dest)&&dest===base.ans;
   const pp=children(one(g,'procedimentosExecutados'),'procedimentoExecutado'),dd=children(one(g,'outrasDespesas'),'despesa');
   for(const p of [...pp,...dd]){
    const expense=p.localName==='despesa';
    rows.push({...base,seq:val(p,'sequencialItem'),day:val(p,'dataExecucao'),table:val(p,'procedimento/codigoTabela'),code:val(p,'procedimento/codigoProcedimento'),amount:cents(val(p,'valorUnitario')),factor:val(p,'reducaoAcrescimo'),expense});
   }
   if(!pp.length&&!dd.length)rows.push({...base,seq:'',expense:true});
  }
  return rows;
 }
 const key=r=>JSON.stringify([r.ans,r.provider,r.guide,r.seq]);
 function counts(rows){const m=new Map();for(const r of rows)m.set(key(r),(m.get(key(r))||0)+1);return m;}
 function review(rows,rules,contract){
  const freq=counts(rows);
  return rows.map(r=>{
   let why='';
   if(!r.destinationOK||!r.ans||!r.provider||!r.guide||!r.seq||freq.get(key(r))!==1)why='Identificação incompleta ou repetida.';
   else if(r.expense)why='Despesa ou guia sem procedimento no escopo.';
   else if(!contract||!date(r.day)||!r.code||!r.table||r.amount===null||r.amount===0||Number(r.factor)!==1)why='Contexto, valor ou fator exige conferência manual.';
   const hits=rules.filter(a=>a.contract===contract&&a.ans===r.ans&&a.provider===r.provider&&a.table===r.table&&a.code===r.code&&a.start<=r.day&&r.day<=a.end);
   if(!why&&hits.length!==1)why=hits.length?'Vigências sobrepostas.':'Sem regra confirmada para o contexto.';
   if(why)return {...r,state:'Sem conclusão',why};
   const rule=hits[0],delta=r.amount-rule.price;
   return {...r,rule,delta,state:delta?'Revisar':'Compatível',why:delta?'Confira a tabela no sistema de origem.':'Preço fixo coincide com a referência.'};
  });
 }
 function compare(a,b){
  const left=counts(a),right=counts(b),after=new Map(b.map(r=>[key(r),r])),before=new Map(a.map(r=>[key(r),r]));
  return [...new Set([...before.keys(),...after.keys()])].map(k=>{
   const x=before.get(k),y=after.get(k),r=y||x;
   const ambiguous=!r.seq||!r.provider||!r.guide||!r.ans||left.get(k)>1||right.get(k)>1;
   return {r,text:ambiguous?'Identidade ambígua':!x?'Incluído':!y?'Removido':x.code!==y.code||x.table!==y.table||x.day!==y.day?'Identificador reutilizado: confirmar correspondência':x.state+' → '+y.state};
  });
 }
 return {parse,review,compare,cents,date};
})();
