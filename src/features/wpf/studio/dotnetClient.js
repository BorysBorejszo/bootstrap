// Połączenie z lokalnym .NET SDK przez serwer deweloperski Vite (tools/vite-plugin-wpf.js).
const call = async (path, body) => {
  const response = await fetch(`/__wpf/${path}`, body === undefined ? { headers: { 'x-wpf-studio': '1' } } : { method: 'POST', headers: { 'content-type': 'application/json', 'x-wpf-studio': '1' }, body: JSON.stringify(body) })
  if (!response.headers.get('content-type')?.includes('json')) throw new Error('Brak lokalnego serwera .NET')
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || `Błąd ${response.status}`)
  return result
}
export async function dotnetStatus() {
  try { return await call('status') } catch { return { available: false, canRun: false, reason: 'Prawdziwa kompilacja działa tylko po uruchomieniu aplikacji przez „npm run dev” na komputerze z .NET SDK.' } }
}
export const dotnetBuild = (id, files) => call('build', { id, files })
export const dotnetRun = (id, files) => call('run', { id, files })
export const dotnetStop = () => call('stop', {})
export const dotnetOutput = (since) => call(`output?since=${since}`)
