/* Revisão humana: escolher um documento prepara somente um rascunho. */
let memoryHistory = [];
let storageAvailable = true;
let historyProblem = '';
try {
  memoryHistory = MemoriaTISS.read();
} catch (error) {
  storageAvailable = false;
  historyProblem = 'Histórico do navegador indisponível. As aprovações desta sessão serão temporárias.';
}
let currentDoc = '';
let proposal = null;
let method = '';
let fileSequence = 0;
function message(text) { $('reviewStatus').textContent=text; }
function discardDraft() {
  proposal=null;
  $('draftBox').hidden=true;
  $('confirmRule').checked=false;
  $('approveRule').disabled=true;
}
function selectDocument(source,name) {
  currentDoc=source;
  discardDraft();
  $('docText').textContent=source;
  $('aiJson').value='';
  message('Documento selecionado: '+name+'.');
}
function reviewProposal(candidate,origin) {
  discardDraft();
  MemoriaTISS.validate(candidate,currentDoc);
  const reference=MemoriaTISS.extract(currentDoc);
  const differences=Object.keys(reference).filter(k=>candidate[k]!==reference[k]);
  if(differences.length) throw Error('A extração diverge do modelo documentado nos campos: '+differences.join(', ')+'. Revise a proposta antes de reenviar.');
  proposal=reference;
  method=origin;
  $('draftFields').replaceChildren();
  for(const [key,value] of Object.entries({'Documento':proposal.doc,'Operadora':proposal.operator,'Contrato':proposal.contract,'Item':proposal.item,'Cobrança':MemoriaTISS.modes[proposal.mode],'Atendimentos':proposal.start+' até '+proposal.end,'Fonte':'Página '+proposal.page})){
    $('draftFields').append(el('dt','',key),el('dd','',value));
  }
  $('quotation').textContent=proposal.quote;
  $('draftBox').hidden=false;
  message('Aguardando revisão do faturista.');
}
function renderHistory() {
  $('historyNote').textContent=historyProblem || 'Versões confirmadas neste navegador, ordenadas pela data inicial.';
  const host=$('ruleHistory');
  host.replaceChildren();
  if(!memoryHistory.length)host.append(el('p','muted','Nenhuma regra aprovada. Comece pelo comunicado C-001.'));
  for(const r of [...memoryHistory].sort((a,b)=>b.start.localeCompare(a.start))) {
    const item=el('div','mem-timeline');
    const details=el('details');
    details.append(el('summary','','Consultar fonte e confirmação'),el('p','',r.doc+' · página '+r.page+' · '+r.method+' · aprovação local em '+new Date(r.approvedAt).toLocaleString('pt-BR')),el('blockquote','',r.quote),el('pre','',r.source));
    item.append(el('strong','',r.doc+' · '+MemoriaTISS.modes[r.mode]),el('p','',r.operator+' / '+r.contract+' / '+r.item),el('p','small',r.start+' → '+r.end),details);
    host.append(item);
  }
}
function refreshAuditState(){
  resetBefore();
  if(original) status('loadStatus','Histórico atualizado. Execute novamente a conferência.','');
  renderHistory();
}
async function approveDraft(){
  if(!proposal || !$('confirmRule').checked) return;
  const rule=proposal,source=currentDoc,origin=method;
  $('approveRule').disabled=true;
  function commit(){
    if(proposal!==rule || !$('confirmRule').checked) return;
    const prior=storageAvailable ? MemoriaTISS.read() : memoryHistory;
    const next=MemoriaTISS.add(prior,rule,source,origin);
    if(storageAvailable) MemoriaTISS.save(next);
    memoryHistory=next;
    discardDraft();refreshAuditState();
    message(rule.doc+' aprovado. A regra está disponível na conferência de guias.');
  }
  try {
    if(navigator.locks && storageAvailable) await navigator.locks.request('auditoriatiss-rules-write',commit);
    else commit();
  }catch(error){message('Aprovação não concluída. '+error.message);$('approveRule').disabled=!proposal || !$('confirmRule').checked;}
}
$('oldDoc').onclick=()=>{fileSequence++;selectDocument(ComunicadosDemo[0],'C-001');};
$('newDoc').onclick=()=>{fileSequence++;selectDocument(ComunicadosDemo[1],'C-002');};
$('docInput').onchange=async event=>{
  const id=++fileSequence,file=event.target.files[0];if(!file)return;
  selectDocument('','nenhum');event.target.value='';
  try {
    const pdf=/\.pdf$/i.test(file.name);
    if(pdf && location.protocol==='file:') throw Error('Para ler PDF, sirva a pasta pelo comando python3 -m http.server 8000 --bind 127.0.0.1 e abra http://127.0.0.1:8000/. Os exemplos e arquivos TXT também funcionam offline por duplo clique.');
    if(!pdf && !/\.txt$/i.test(file.name))throw Error('Selecione um TXT ou PDF fictício.');
    if(file.size>(pdf?2*1024*1024:128*1024))throw Error('Limite de 2 MB para PDF e 128 KB para TXT.');
    const text=pdf ? await (await import('./pdf-reader.mjs')).readPages(file) : await file.text();if(id===fileSequence)selectDocument(text,file.name);
  }catch(error){if(id===fileSequence)message(error.message);}
};
$('extractRule').onclick=()=>{
  discardDraft();
  try{reviewProposal(MemoriaTISS.extract(currentDoc),'Extração local por padrão textual');}catch(error){message(error.message);}
};
$('useAi').onclick=()=>{
  discardDraft();
  try{reviewProposal(JSON.parse($('aiJson').value),'Proposta JSON importada');}catch(error){message(error.message);}
};
$('confirmRule').onchange=()=>$('approveRule').disabled=!$('confirmRule').checked || !proposal;
$('approveRule').onclick=approveDraft;
$('rejectRule').onclick=()=>{discardDraft();message('Proposta descartada.');};
$('auditMem').onclick=()=>{token++;setOriginal('lote-memoria.xml',LoteMemoriaDemo);run();};
$('tab5').onclick=()=>tab(5);
window.addEventListener('storage',()=>{
  if(!storageAvailable)return;
  try{memoryHistory=MemoriaTISS.read();refreshAuditState();}catch(error){memoryHistory=[];historyProblem='Histórico ilegível. Confira o armazenamento local.';refreshAuditState();}
});
selectDocument(ComunicadosDemo[0],'C-001');
renderHistory();
if(location.hash==='#memoria')tab(5);
