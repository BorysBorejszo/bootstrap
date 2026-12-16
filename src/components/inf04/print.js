// Arkusz na kartkę: pytania, a na osobnej stronie klucz. Drukuje się z ukrytej ramki, więc strona zostaje bez zmian.
export const LETTERS = ['A', 'B', 'C', 'D']

const escape = (text) => String(text ?? '').replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char])
const inline = (text) => escape(text).split('`').map((part, index) => index % 2 ? `<code>${part}</code>` : part).join('')
const picture = (address) => `<img src="${escape(address)}" referrerpolicy="no-referrer" alt="">`

export function sheetHtml({ title, questions, minutes }) {
  const list = questions.map(({ entry, order }, index) => `<section><p><b>${index + 1}.</b> ${inline(entry.question)}</p>${entry.code ? `<pre>${escape(entry.code)}</pre>` : ''}${(entry.codes || []).map(([language, source]) => `${entry.codes.length > 1 ? `<small>${escape(language)}</small>` : ''}<pre>${escape(source)}</pre>`).join('')}${(entry.images || []).map(picture).join('')}<ol>${order.map((answer) => `<li>${inline(entry.answers[answer])}${entry.pictures?.[answer] ? picture(entry.pictures[answer]) : ''}</li>`).join('')}</ol></section>`).join('')
  const key = questions.map(({ order }, index) => `<li><b>${index + 1}.</b> ${LETTERS[order.indexOf(0)]}</li>`).join('')
  return `<!doctype html><html lang="pl"><meta charset="utf-8"><title>${escape(title)}</title><style>
@page{margin:16mm 15mm}body{margin:0;color:#000;font:10.5pt/1.4 "Segoe UI",Arial,sans-serif}h1{margin:0 0 4pt;font-size:15pt}header{margin-bottom:14pt;border-bottom:1pt solid #000;padding-bottom:8pt}header p{display:flex;justify-content:space-between;margin:6pt 0 0}
section{margin-bottom:12pt;break-inside:avoid}section p{margin:0 0 4pt;white-space:pre-line}ol{margin:0;padding-left:20pt;list-style:upper-alpha}li{white-space:pre-wrap}pre,code{font:9pt/1.4 Consolas,monospace}pre{margin:0 0 5pt;padding:5pt 7pt;border:.5pt solid #888;white-space:pre-wrap}img{display:block;max-width:100%;max-height:70mm;margin:3pt 0}
.klucz{break-before:page}.klucz ol{display:grid;grid-template-columns:repeat(5,1fr);gap:5pt 10pt;padding:0;list-style:none}</style>
<header><h1>${escape(title)}</h1><div>${questions.length} pytań${minutes ? `, ${minutes} minut` : ''}. Jedna odpowiedź jest poprawna.</div><p><span>Imię i nazwisko: ……………………………………</span><span>Data: ………………</span><span>Wynik: …… / ${questions.length}</span></p></header>
${list}<div class="klucz"><h1>Klucz odpowiedzi</h1><ol>${key}</ol></div></html>`
}

export function printSheet(sheet) {
  document.getElementById('druk')?.remove()
  const frame = Object.assign(document.createElement('iframe'), { id: 'druk', title: 'Wydruk arkusza', srcdoc: sheetHtml(sheet) })
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'
  frame.setAttribute('aria-hidden', 'true')
  // Zdarzenie load czeka na ilustracje, więc nie zabraknie ich na kartce.
  frame.onload = () => { frame.contentWindow.focus(); frame.contentWindow.print() }
  document.body.append(frame)
}
