import { getDocument, GlobalWorkerOptions } from './pdfjs/pdf.min.mjs';
GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker.min.mjs', import.meta.url).href;

export async function readPages(file) {
  const task = getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,
    disableFontFace:true,useSystemFonts:true,useWorkerFetch:false});
  try {
    const pdf=await task.promise;
    if(pdf.numPages>20) throw Error('Use um PDF sintético com até 20 páginas.');
    const pages=[];
    for(let index=1;index<=pdf.numPages;index++){
      const page=await pdf.getPage(index);
      const content=await page.getTextContent();
      const text=content.items.filter(item=>typeof item.str==='string')
        .map(item=>item.str+(item.hasEOL?'\n':' ')).join('').replace(/ +\n/g,'\n').trim();
      pages.push(text);
    }
    if(pages.every(page=>!page)) throw Error('PDF sem texto selecionável. Use o TXT do cenário.');
    return pages.join('\n\n--- PÁGINA ---\n\n');
  } finally { await task.destroy(); }
}
