// Wybór bazy, z której losuje egzamin pisemny, razem z podaniem autorów.
import React from 'react'
import { plural } from './session.js'
import ImportPanel from './ImportPanel.jsx'

export default function SourcePicker({ bank }) {
  return <div className="source-picker">
    <fieldset><legend>Z jakich pytań losować</legend>{bank.sources.map((source) => <label key={source.id} className={source.disabled ? 'source-disabled' : ''}><input type="radio" name="baza-pytan" checked={source === bank.source} disabled={source.disabled} onChange={() => bank.choose(source.id)} /><span>{source.name}</span><small>{source.questions.length} {plural(source.questions.length, 'pytanie', 'pytania', 'pytań')}</small></label>)}</fieldset>
    {['trener', 'wszystkie'].includes(bank.source.id) && <p className="import-note">Pytania <a href="https://github.com/mikoooo420/inf04-trener" target="_blank" rel="noreferrer">INF.04 Trener</a>: Mikołaj Jaworowski i współtwórcy, licencja <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pl" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Zmieniono układ danych i dwa wyjaśnienia.</p>}
    <ImportPanel bank={bank} />
  </div>
}
