// Punkty przerwania i praca krokowa. Interpreter pyta przed każdą instrukcją, czy się zatrzymać.
export class Debugger {
  constructor(breakpoints = []) { this.set(breakpoints); this.mode = null; this.seen = new Set() }
  // breakpoints: [{ file: krótka nazwa, line, enabled, condition, log }]
  set(breakpoints) { this.points = new Map(breakpoints.filter((entry) => entry.enabled !== false).map((entry) => [`${entry.file}:${entry.line}`, entry])) }
  resume(mode, paused) { this.mode = mode === 'continue' ? null : mode; this.depth = paused.rt.frames.length || paused.fiber.frames.length; this.fiber = paused.fiber; this.skip = paused.line }
  pause() { this.mode = 'into'; this.fiber = null; this.depth = Infinity }
  check(node, frame, rt) {
    if (!frame?.file) return null
    const depth = rt.frames.length
    const point = this.points.get(`${frame.file}:${node.line}`)
    // Kilka instrukcji w jednym wierszu to jedno zatrzymanie, ale kolejny obieg pętli liczy się osobno.
    const place = `${frame.file}:${node.line}:${depth}`
    const same = this.last === place && !this.seen.has(node)
    if (!same) this.seen = new Set()
    this.seen.add(node)
    this.last = place
    let stop = false
    if (point && !same) {
      stop = true
      if (point.condition) { const { debug } = rt; rt.debug = null; try { stop = rt.evaluate(point.condition, frame) === true } catch (error) { rt.host.log('W', 'Debugger', `Warunek punktu przerwania: ${error.message}`); stop = true } finally { rt.debug = debug } }
    }
    if (!stop && this.mode && (!this.fiber || this.fiber === rt.host.fiber) && !same) stop = this.mode === 'into' || (this.mode === 'over' && depth <= this.depth) || (this.mode === 'out' && depth < this.depth)
    if (!stop) return null
    this.mode = null
    return { op: 'pause', rt, line: node.line, file: frame.file, frames: [...rt.frames], node }
  }
}
