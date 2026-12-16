// Ekran awaryjny zamiast pustej strony. Kod i postęp są już zapisane, więc wystarczy wrócić albo wczytać stronę ponownie.
import React from 'react'
import { exportProgress } from '../progress.js'

export default class CrashScreen extends React.Component {
  state = { error: null }

  static getDerivedStateFromError(error) { return { error } }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    // Po aktualizacji aplikacji otwarta karta szuka plików, których już nie ma. Tak samo wygląda wyłączony serwer.
    const old = /dynamically imported module|Importing a module script failed|error loading dynamically/i.test(error.message)
    return <main className="crash-screen" role="alert"><h1>{old ? 'Nie udało się wczytać tej części' : 'Coś przestało działać'}</h1>
      <p>{old ? 'Aplikacja została zaktualizowana albo jej serwer nie działa. Wczytaj stronę ponownie.' : 'Twój kod i postęp są zapisane. Wczytaj stronę ponownie. Jeśli to nie pomoże, wróć na stronę główną.'}</p>
      <div><button type="button" className="confirm-primary" onClick={() => window.location.reload()}>Wczytaj ponownie</button><button type="button" onClick={() => window.location.assign('/')}>Strona główna</button><button type="button" onClick={exportProgress}>Pobierz kopię postępu</button></div>
      {!old && <details><summary>Szczegóły błędu</summary><pre>{error.message}</pre></details>}</main>
  }
}
