// Wybór bazy, z której losuje egzamin pisemny, razem z podaniem autorów.
import React from 'react'
import { plural } from './session.js'
import { WORKSHOP } from '../../features/inf04/importer.js'
import ImportPanel from './ImportPanel.jsx'
import WorkshopPanel from './WorkshopPanel.jsx'

export default function SourcePicker({ bank }) {
  return <div className="source-picker">
    <fieldset><legend>Z jakich pytań losować</legend>{bank.sources.filter((source) => source.questions.length).map((source) => <label key={source.id} className={source.disabled ? 'source-disabled' : ''}><input type="radio" name="baza-pytan" checked={source === bank.source} disabled={source.disabled} onChange={() => bank.choose(source.id)} /><span>{source.name}</span><small>{source.questions.length} {plural(source.questions.length, 'pytanie', 'pytania', 'pytań')}</small></label>)}</fieldset>
    {['otwarte', 'trener', 'wszystkie'].includes(bank.source.id) && <p className="import-note">Pytania <a href="https://github.com/mikoooo420/inf04-trener" target="_blank" rel="noreferrer">INF.04 Trener</a>: Mikołaj Jaworowski i współtwórcy, licencja <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pl" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Zmieniono układ danych i dwa wyjaśnienia.</p>}
    {['otwarte', 'zpe', 'wszystkie'].includes(bank.source.id) && <p className="import-note">Pytania z <a href="https://zpe.gov.pl" target="_blank" rel="noreferrer">e-materiałów ZPE</a>: Contentplus.pl i Akademia Finansów i Biznesu Vistula, licencja <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.pl" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>. Wybrano część pytań i dopisano wyjaśnienia.</p>}
    {['otwarte', 'javascript', 'wszystkie'].includes(bank.source.id) && <p className="import-note">Pytania z JavaScriptu: <a href="https://github.com/lydiahallie/javascript-questions" target="_blank" rel="noreferrer">Lydia Hallie</a> i tłumacze, licencja MIT.</p>}
    {bank.bundled && ['pracownia', 'wszystkie'].includes(bank.source.id) && <p className="import-note">Pytania ze strony <a href={WORKSHOP} target="_blank" rel="noreferrer">Pracownia INF.04</a>. Źródło każdego pytania zobaczysz po egzaminie. Ilustracje wymagają internetu.</p>}
    {bank.folderProblem && <p className="quiz-bad" role="alert">Baza z folderu pytania nie działa. {bank.folderProblem}</p>}
    {!bank.bundled && <WorkshopPanel bank={bank} />}
    <ImportPanel bank={bank} />
  </div>
}
