// Pliki wzorcowego rozwiązania: [nazwa, treść]. Python i Django pokazują je we własnym panelu, a po próbnym arkuszu w oknie rozwiązania.
import { bootstrapSolution } from './jsx/bootstrapChecks.js'
import { reactSolutions } from '../features/react/tasks.js'

export function solutionOf(track, item) {
  if (track === 'maui') return [['MainPage.xaml', item.solution], ['MainPage.xaml.cs', item.solutionCode]]
  if (track === 'csharp') return [['Program.cs', item.solution]]
  if (track === 'bootstrap') return [['App.jsx', bootstrapSolution(item)]]
  if (track === 'react') return [['App.jsx', item.solution || reactSolutions[item.id]]]
  if (track === 'wpf') return [['MainWindow.xaml', item.solution], ...(item.solutionCode ? [['MainWindow.xaml.cs', item.solutionCode]] : [])]
  if (track === 'android') return Object.entries(item.solution).sort(([a], [b]) => (b === item.main) - (a === item.main)).map(([name, text]) => [name.split('/').pop(), text])
  if (track === 'python') return Object.entries(item.solution)
  return null
}
