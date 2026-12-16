// Kompilacja kodu ucznia: JSX albo cały plik React z importami i eksportami. Wynikiem jest komponent do podglądu i sprawdzania.
import React from 'react'
import { createLab, router } from './lab.js'

const HOOKS = ['useState', 'useEffect', 'useMemo', 'useRef', 'useCallback', 'useReducer', 'useContext', 'useId', 'useLayoutEffect', 'createContext', 'memo', 'forwardRef', 'Fragment']
export const LIMIT = 'Pętla wykonuje się zbyt długo. Sprawdź warunek jej zakończenia.'
const MESSAGES = [
  [/Expected corresponding JSX closing tag for <(.*?)>/, (name) => `Brakuje znacznika zamykającego </${name}> albo jest w złym miejscu.`],
  [/Adjacent JSX elements must be wrapped/, () => 'Sąsiednie elementy JSX muszą mieć wspólny element nadrzędny, np. <>…</>.'],
  [/Unterminated JSX contents/, () => 'Element JSX nie został zamknięty.'],
  [/Unterminated string constant/, () => 'Niezakończony napis — brakuje cudzysłowu.'],
  [/Unterminated template/, () => 'Niezakończony szablon — brakuje znaku `.'],
  [/Identifier '(.*?)' has already been declared/, (name) => `Nazwa „${name}” jest już zadeklarowana.`],
  [/JSX value should be either an expression or a quoted JSX text/, () => 'Wartość atrybutu zapisz w cudzysłowie albo w nawiasach { }.'],
  [/Missing semicolon|Unexpected token/, () => 'Nieoczekiwany znak. Sprawdź nawiasy, cudzysłowy i znaczniki w tym miejscu.'],
]

export class CompileError extends Error {
  constructor(message, line, column) { super(message); this.line = line; this.column = column }
}

// Usuwa importy i eksporty (w podglądzie wszystko jest w jednym pliku), zapamiętuje komponent główny i pilnuje pętli.
const labPlugin = (found) => ({ types: t }) => ({
  visitor: {
    ImportDeclaration(path) { path.remove() },
    ExportNamedDeclaration(path) { if (path.node.declaration) path.replaceWith(path.node.declaration); else path.remove() },
    ExportDefaultDeclaration(path) {
      const { declaration } = path.node
      if (t.isIdentifier(declaration)) { found.main = declaration.name; path.remove(); return }
      if (declaration.id) { found.main = declaration.id.name; path.replaceWith(declaration); return }
      found.main = 'Glowny'
      path.replaceWith(t.variableDeclaration('const', [t.variableDeclarator(t.identifier('Glowny'), t.toExpression(declaration))]))
    },
    Loop(path) {
      path.ensureBlock()
      path.get('body').unshiftContainer('body', t.expressionStatement(t.callExpression(t.identifier('__petla'), [])))
    },
    Program: {
      exit(path) {
        for (const node of path.node.body) {
          const names = node.id ? [node.id.name] : (node.declarations || []).map((entry) => entry.id.name)
          for (const name of names) if (/^[A-Z]/.test(name || '') && !/^[A-Z\d_]+$/.test(name)) found.components.push(name)
        }
      },
    },
  },
})

function explain(error, fragment) {
  const text = String(error?.message || error)
  const line = error?.loc?.line
  const known = MESSAGES.map(([pattern, polish]) => { const match = pattern.exec(text); return match && polish(match[1]) }).find(Boolean)
  return new CompileError(known || text.replace(/^.*?Przyklad\.jsx:\s*/, '').split('\n')[0].replace(/\s*\(\d+:\d+\)$/, ''), line, error?.loc ? error.loc.column + 1 - (fragment && line === 1 ? 2 : 0) : undefined)
}

export function compileJsx(source, Babel, { log = () => {}, quiet = () => false, capture = () => {}, lab = createLab() } = {}) {
  const text = source.trim() ? source : ''
  if (!text) throw new CompileError('Wpisz kod JSX, aby zobaczyć podgląd.')
  const lineOf = (pattern) => { const match = pattern.exec(text); return match && text.slice(0, match.index + match[0].length).split('\n').length }
  const lower = lineOf(/<[A-Za-z][^<>]*\sclassname\s*=/)
  if (lower) throw new CompileError('W JSX wielkość liter ma znaczenie. Użyj className z wielkim N.', lower)
  const html = lineOf(/<[A-Za-z][^<>]*\sclass\s*=/)
  if (html) throw new CompileError('W JSX używaj className zamiast class.', html)

  const fragment = !/(?:function\s+[A-Z]|(?:const|let|var)\s+[A-Z][\w$]*\s*=|class\s+[A-Z]|^\s*export\s+default)/m.test(text)
  const found = { main: '', components: [] }
  let compiled
  try {
    compiled = Babel.transform(fragment ? `<>${text}</>` : text, { presets: [['react', { runtime: 'classic' }]], plugins: [labPlugin(found)], filename: 'Przyklad.jsx', sourceType: 'module' }).code
  } catch (error) { throw explain(error, fragment) }
  const main = found.components.includes('App') ? 'App' : found.main || found.components.at(-1)
  if (!fragment && !main) throw new CompileError('Nie znaleziono komponentu. Jego nazwa musi zaczynać się wielką literą, np. App.')

  let count = 0
  let started = 0
  const guard = () => {
    if (!count) { started = Date.now(); queueMicrotask(() => { count = 0 }) }
    count += 1
    if (count % 5000 === 0 && Date.now() - started > 700) { count = 0; throw new Error(LIMIT) }
  }
  const consoleFor = (level) => (...values) => { if (quiet()) capture(values); else log(level, values) }
  const scope = {
    React, ...Object.fromEntries(HOOKS.map((name) => [name, React[name]])), ...router, __petla: guard,
    console: { ...console, log: consoleFor('log'), info: consoleFor('log'), debug: consoleFor('log'), warn: consoleFor('warn'), error: consoleFor('error') },
    fetch: (...values) => lab.fetch(...values), localStorage: lab.localStorage, sessionStorage: lab.sessionStorage,
    alert: (message) => { if (!quiet()) window.alert(message) },
    confirm: (message) => quiet() || window.confirm(message),
    prompt: (message, value) => quiet() ? value ?? '' : window.prompt(message, value),
  }
  const body = fragment ? `return function Przyklad() { return (${compiled.trim().replace(/;$/, '')}) }` : `${compiled}\nreturn ${main}`
  // Nazwy użyte przez ucznia (np. const { useState } = React) mogą przesłaniać nasze, bo jego kod jest w osobnym bloku.
  const run = new Function(...Object.keys(scope), `"use strict"; return (() => {\n${body}\n})()`)
  return run(...Object.values(scope))
}
