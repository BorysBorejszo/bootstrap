// Zasoby projektu: strings, colors, dimens, motywy, układy, menu i obrazy oraz identyfikatory klasy R.
import { parseXaml } from '../../wpf/studio/xaml.js'

export const DENSITY = 2.625
export const RES = 'app/src/main/res/'
export const JAVA = 'app/src/main/java/'
export const MANIFEST = 'app/src/main/AndroidManifest.xml'

const cache = new Map()
export function parseXml(text) {
  let parsed = cache.get(text)
  if (!parsed) { parsed = parseXaml(text); parsed.errors.forEach((entry) => { entry.code = 'XML'; entry.message = entry.message.replace(/XAML/g, 'XML') }); cache.set(text, parsed); if (cache.size > 80) cache.delete(cache.keys().next().value) }
  return parsed
}
export const attrOf = (node, name) => node?.attrs.find((entry) => entry.name === name)?.value

// Kolory motywu Material 3 w wersji jasnej i ciemnej.
const THEME = {
  light: { colorPrimary: '#6750A4', colorOnPrimary: '#FFFFFF', colorPrimaryContainer: '#EADDFF', colorOnPrimaryContainer: '#21005D', colorSecondary: '#625B71', colorOnSecondary: '#FFFFFF', colorSecondaryContainer: '#E8DEF8', colorOnSecondaryContainer: '#1D192B', colorTertiary: '#7D5260', colorError: '#B3261E', colorSurface: '#FEF7FF', colorOnSurface: '#1D1B20', colorSurfaceVariant: '#E7E0EC', colorOnSurfaceVariant: '#49454F', colorSurfaceContainer: '#F3EDF7', colorSurfaceContainerHigh: '#ECE6F0', colorSurfaceContainerHighest: '#E6E0E9', colorOutline: '#79747E', colorPrimaryVariant: '#4F378B', colorAccent: '#6750A4', colorPrimaryDark: '#4F378B', colorBackground: '#FEF7FF', textColorPrimary: '#1D1B20', textColorSecondary: '#49454F', textColor: '#49454F', statusBarColor: '#FEF7FF' },
  dark: { colorPrimary: '#D0BCFF', colorOnPrimary: '#381E72', colorPrimaryContainer: '#4F378B', colorOnPrimaryContainer: '#EADDFF', colorSecondary: '#CCC2DC', colorOnSecondary: '#332D41', colorSecondaryContainer: '#4A4458', colorOnSecondaryContainer: '#E8DEF8', colorTertiary: '#EFB8C8', colorError: '#F2B8B5', colorSurface: '#141218', colorOnSurface: '#E6E0E9', colorSurfaceVariant: '#49454F', colorOnSurfaceVariant: '#CAC4D0', colorSurfaceContainer: '#211F26', colorSurfaceContainerHigh: '#2B2930', colorSurfaceContainerHighest: '#36343B', colorOutline: '#938F99', colorPrimaryVariant: '#381E72', colorAccent: '#D0BCFF', colorPrimaryDark: '#381E72', colorBackground: '#141218', textColorPrimary: '#E6E0E9', textColorSecondary: '#CAC4D0', textColor: '#CAC4D0', statusBarColor: '#141218' },
}
export const ANDROID_COLORS = { black: '#000000', white: '#FFFFFF', transparent: '#00000000', darker_gray: '#AAAAAA', background_dark: '#000000', background_light: '#FFFFFF', holo_blue_light: '#33B5E5', holo_blue_dark: '#0099CC', holo_blue_bright: '#00DDFF', holo_green_light: '#99CC00', holo_green_dark: '#669900', holo_red_light: '#FF4444', holo_red_dark: '#CC0000', holo_orange_light: '#FFBB33', holo_orange_dark: '#FF8800', holo_purple: '#AA66CC' }
export const ANDROID_LAYOUTS = {
  simple_list_item_1: '<TextView android:id="@android:id/text1" android:layout_width="match_parent" android:layout_height="wrap_content" android:textSize="16sp" android:textColor="?attr/colorOnSurface" android:gravity="center_vertical" android:paddingStart="16dp" android:paddingEnd="16dp" android:minHeight="48dp" />',
  simple_list_item_2: '<LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical" android:paddingStart="16dp" android:paddingEnd="16dp" android:paddingTop="10dp" android:paddingBottom="10dp"><TextView android:id="@android:id/text1" android:layout_width="match_parent" android:layout_height="wrap_content" android:textSize="16sp" android:textColor="?attr/colorOnSurface" /><TextView android:id="@android:id/text2" android:layout_width="match_parent" android:layout_height="wrap_content" android:textSize="14sp" /></LinearLayout>',
  simple_list_item_checked: '<CheckedTextView android:id="@android:id/text1" android:layout_width="match_parent" android:layout_height="48dp" android:textSize="16sp" android:textColor="?attr/colorOnSurface" android:gravity="center_vertical" android:paddingStart="16dp" android:paddingEnd="16dp" android:checkMark="check" />',
  simple_list_item_single_choice: '<CheckedTextView android:id="@android:id/text1" android:layout_width="match_parent" android:layout_height="48dp" android:textSize="16sp" android:textColor="?attr/colorOnSurface" android:gravity="center_vertical" android:paddingStart="16dp" android:paddingEnd="16dp" android:checkMark="radio" />',
  simple_list_item_multiple_choice: '<CheckedTextView android:id="@android:id/text1" android:layout_width="match_parent" android:layout_height="48dp" android:textSize="16sp" android:textColor="?attr/colorOnSurface" android:gravity="center_vertical" android:paddingStart="16dp" android:paddingEnd="16dp" android:checkMark="box" />',
  simple_spinner_item: '<TextView android:id="@android:id/text1" android:layout_width="match_parent" android:layout_height="wrap_content" android:textSize="16sp" android:textColor="?attr/colorOnSurface" android:paddingStart="8dp" android:paddingEnd="8dp" android:singleLine="true" />',
  simple_spinner_dropdown_item: '<CheckedTextView android:id="@android:id/text1" android:layout_width="match_parent" android:layout_height="48dp" android:textSize="16sp" android:textColor="?attr/colorOnSurface" android:gravity="center_vertical" android:paddingStart="16dp" android:paddingEnd="16dp" android:singleLine="true" />',
  simple_dropdown_item_1line: '<TextView android:id="@android:id/text1" android:layout_width="match_parent" android:layout_height="48dp" android:textSize="16sp" android:textColor="?attr/colorOnSurface" android:gravity="center_vertical" android:paddingStart="16dp" android:paddingEnd="16dp" />',
}
export const ANDROID_IDS = { text1: 0x01020014, text2: 0x01020015, home: 0x0102002c, list: 0x0102000a, empty: 0x01020004, content: 0x01020002 }
const ANDROID_LAYOUT_IDS = Object.fromEntries(Object.keys(ANDROID_LAYOUTS).map((name, index) => [name, 0x01090000 + index]))
export const ANDROID_DRAWABLES = ['ic_menu_add', 'ic_menu_camera', 'ic_menu_delete', 'ic_menu_edit', 'ic_menu_gallery', 'ic_menu_info_details', 'ic_menu_search', 'ic_menu_send', 'ic_menu_share', 'ic_menu_save', 'ic_dialog_alert', 'ic_dialog_info', 'ic_dialog_email', 'ic_delete', 'ic_input_add', 'btn_star_big_on', 'btn_star_big_off', 'ic_media_play', 'ic_media_pause']
const ANDROID_DRAWABLE_IDS = Object.fromEntries(ANDROID_DRAWABLES.map((name, index) => [name, 0x01080000 + index]))
const ANDROID_COLOR_IDS = Object.fromEntries(Object.keys(ANDROID_COLORS).map((name, index) => [name, 0x01060000 + index]))

export function colorInt(text) {
  let hex = String(text).trim().slice(1)
  if (/^[\da-f]{3}$/i.test(hex)) hex = `ff${[...hex].map((char) => char + char).join('')}`
  else if (/^[\da-f]{4}$/i.test(hex)) hex = [...hex].map((char) => char + char).join('')
  else if (/^[\da-f]{6}$/i.test(hex)) hex = `ff${hex}`
  return /^[\da-f]{8}$/i.test(hex) && String(text).trim()[0] === '#' ? parseInt(hex, 16) | 0 : null
}
export const cssOf = (color) => { const value = color >>> 0; return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${+(((value >>> 24) & 255) / 255).toFixed(3)})` }
const unescape = (text) => text.replace(/\\(n|t|'|"|@|\?|\\|u[\da-fA-F]{4})/g, (token, char) => char === 'n' ? '\n' : char === 't' ? '\t' : char[0] === 'u' ? String.fromCharCode(parseInt(char.slice(1), 16)) : char).replace(/^"([\s\S]*)"$/, '$1')
const TYPES = ['id', 'layout', 'string', 'color', 'dimen', 'drawable', 'menu', 'array', 'integer', 'bool', 'style', 'plurals', 'mipmap', 'raw', 'xml']

export class ProjectResources {
  // files: [{ name: ścieżka w projekcie, content }]
  constructor(files, { dark = false, landscape = false, locale = 'en-US' } = {}) {
    this.files = files
    this.dark = dark
    this.values = Object.fromEntries(TYPES.map((type) => [type, new Map()]))
    this.ids = Object.fromEntries(TYPES.map((type) => [type, new Map()]))
    this.byId = new Map()
    this.problems = []
    const ids = new Set()
    const qualifier = (folder) => { const parts = folder.split('-').slice(1); for (const part of parts) if ((part === 'night') !== dark && part === 'night') return -1; else if (part === 'land' && !landscape) return -1; else if (part === 'port' && landscape) return -1; else if (/^[a-z]{2}$/.test(part) && !locale.startsWith(part)) return -1; return parts.length }
    const ranks = new Map()
    const put = (type, name, value, rank) => { const key = `${type}/${name}`; if (ranks.has(key) && ranks.get(key) > rank) return; ranks.set(key, rank); this.values[type].set(name, value) }
    for (const file of files) {
      if (!file.name.startsWith(RES)) continue
      const [folder, base] = file.name.slice(RES.length).split('/')
      const kind = folder.split('-')[0]
      const name = base.replace(/\..*$/, '')
      const rank = qualifier(folder)
      if (kind === 'values') {
        const { root } = parseXml(file.content)
        for (const node of root?.children || []) {
          const key = attrOf(node, 'name')
          if (!key) continue
          const text = () => unescape((node.parts || []).map((part) => typeof part === 'string' ? part : part.text).join('').trim())
          const items = () => node.children.filter((child) => child.name === 'item').map((child) => unescape(child.text))
          if (rank < 0) { if (!this.values[node.name]?.has(key) && ['string', 'color', 'dimen'].includes(node.name)) ids.add(key); continue }
          if (['string', 'color', 'dimen', 'integer', 'bool'].includes(node.name)) put(node.name, key, node.name === 'string' ? text() : node.text.trim(), rank)
          else if (['string-array', 'integer-array', 'array'].includes(node.name)) put('array', key, items(), rank)
          else if (node.name === 'plurals') put('plurals', key, Object.fromEntries(node.children.map((child) => [attrOf(child, 'quantity'), unescape(child.text)])), rank)
          else if (node.name === 'style') put('style', key, { parent: attrOf(node, 'parent') ?? (key.includes('.') ? key.slice(0, key.lastIndexOf('.')) : ''), items: Object.fromEntries(node.children.map((child) => [(attrOf(child, 'name') || '').replace(/^android:/, ''), child.text.trim()])) }, rank)
          else if (node.name === 'item' && attrOf(node, 'type') === 'id') ids.add(key)
        }
        continue
      }
      if (rank < 0 && !['layout', 'menu'].includes(kind)) continue
      if (kind === 'layout' || kind === 'menu') for (const match of file.content.matchAll(/"@\+id\/([A-Za-z_]\w*)"/g)) ids.add(match[1])
      if (rank >= 0 && this.values[kind]) put(kind, name, file, rank)
    }
    ids.forEach((name) => this.values.id.set(name, name))
    TYPES.forEach((type, typeIndex) => [...this.values[type].keys()].sort().forEach((name, index) => { const id = 0x7f000000 + ((typeIndex + 1) << 16) + index; this.ids[type].set(name.replace(/\./g, '_'), id); this.byId.set(id, { type, name }) }))
    for (const [name, id] of Object.entries(ANDROID_IDS)) this.byId.set(id, { type: 'id', name, android: true })
    for (const [name, id] of Object.entries(ANDROID_LAYOUT_IDS)) this.byId.set(id, { type: 'layout', name, android: true })
    for (const [name, id] of Object.entries(ANDROID_DRAWABLE_IDS)) this.byId.set(id, { type: 'drawable', name, android: true })
    for (const [name, id] of Object.entries(ANDROID_COLOR_IDS)) this.byId.set(id, { type: 'color', name, android: true })
    this.androidIds = { id: ANDROID_IDS, layout: ANDROID_LAYOUT_IDS, drawable: ANDROID_DRAWABLE_IDS, color: ANDROID_COLOR_IDS }
    this.setTheme('')
  }
  setTheme(name) {
    this.theme = { ...THEME[this.dark ? 'dark' : 'light'] }
    this.themeParents = []
    const chain = []
    let current = String(name || '').replace(/^@style\//, '')
    while (current && chain.length < 20) { const style = this.values.style.get(current); this.themeParents.push(current); if (!style) break; chain.unshift(style); current = style.parent.replace(/^@style\//, '') }
    for (const style of chain) for (const [key, value] of Object.entries(style.items)) { const color = this.color(value); if (color !== null) { this.theme[key] = value; if (key === 'colorPrimary') this.theme.colorAccent = value } else this.theme[key] = value }
    const parent = this.themeParents.at(-1) || ''
    const explicit = chain.reduce((value, style) => style.items.windowActionBar ?? value, null)
    this.actionBar = explicit !== null ? explicit === 'true' : !/NoActionBar/.test(parent) && parent !== ''
    this.material3 = !/MaterialComponents|AppCompat/.test(parent)
    if (!this.material3) { const own = chain.some((style) => style.items.colorPrimary); if (!own) Object.assign(this.theme, { colorPrimary: '#6200EE', colorPrimaryVariant: '#3700B3', colorAccent: '#03DAC5', colorSecondary: '#03DAC5', colorPrimaryDark: '#3700B3' }); if (!this.dark) Object.assign(this.theme, { colorSurface: '#FFFFFF', colorBackground: '#FFFFFF' }) }
  }
  // „@type/name” albo „?attr/name” → { type, name, android }
  reference(value) { const match = /^@(\+)?(?:(android|\*android):)?(\w+)\/([\w.]+)$/.exec(String(value).trim()); return match ? { type: match[3], name: match[4], android: Boolean(match[2]), create: Boolean(match[1]) } : null }
  attribute(value) { return /^\?(?:android:)?(?:attr\/)?(?:android:)?([\w.]+)$/.exec(String(value).trim())?.[1] || null }
  color(value, depth = 0) {
    if (value === null || value === undefined || depth > 10) return null
    const own = colorInt(value)
    if (own !== null) return own
    const attribute = this.attribute(value)
    if (attribute === 'listDivider') return colorInt(this.dark ? '#1FFFFFFF' : '#1F000000')
    if (attribute) return this.theme?.[attribute] ? this.color(this.theme[attribute], depth + 1) : null
    const ref = this.reference(value)
    if (!ref || ref.type !== 'color') return null
    return ref.android ? colorInt(ANDROID_COLORS[ref.name] || '') : this.color(this.values.color.get(ref.name), depth + 1)
  }
  string(value) { const ref = this.reference(value); if (!ref) return /^\\[@?]/.test(value) ? value.slice(1) : unescape(String(value)); if (ref.type === 'string') { if (ref.android) return { ok: 'OK', cancel: 'Cancel', yes: 'OK', no: 'Cancel' }[ref.name] ?? ref.name; const found = this.values.string.get(ref.name); return found === undefined ? null : this.reference(found) ? this.string(found) : found } return null }
  // Wymiar w dp; sp przy standardowej wielkości tekstu ma tę samą wartość.
  dimen(value) { if (this.attribute(value) === 'actionBarSize') return 56; const ref = this.reference(value); if (ref?.type === 'dimen') return this.values.dimen.has(ref.name) ? this.dimen(this.values.dimen.get(ref.name)) : null; const match = /^(-?[\d.]+)(dp|dip|sp|px|pt|in|mm)$/.exec(String(value).trim()); if (!match) return null; const number = Number(match[1]); return { dp: 1, dip: 1, sp: 1, px: 1 / DENSITY, pt: 160 / 72, in: 160, mm: 160 / 25.4 }[match[2]] * number }
  idOf(type, name) { return this.ids[type]?.get(name) }
  nameOf(id) { return this.byId.get(id) || null }
  layout(name, android = false) { if (android) return ANDROID_LAYOUTS[name] ?? null; return this.values.layout.get(name)?.content ?? null }
}

// --- rysunki: kolor, kształt, wektor, obraz, lista stanów ---
const numberOf = (res, value, fallback = 0) => res.dimen(value) ?? (Number(value) || fallback)
export function drawableOf(res, value, depth = 0) {
  if (value === null || value === undefined || value === '@null' || depth > 6) return null
  const color = res.color(value)
  if (color !== null) return { kind: 'color', color }
  const ref = res.reference(value)
  if (!ref) return res.attribute(value) ? { kind: 'ripple' } : null
  if (ref.android) return { kind: 'icon', name: ref.name }
  const file = res.values[ref.type]?.get(ref.name)
  if (!file?.content) return ref.type === 'mipmap' ? { kind: 'icon', name: 'launcher' } : null
  if (!file.name.endsWith('.xml')) return { kind: 'image', src: file.content, name: ref.name }
  const { root } = parseXml(file.content)
  return root ? xmlDrawable(res, root, depth) : null
}
function xmlDrawable(res, root, depth) {
  const at = (node, name) => attrOf(node, `android:${name}`)
  if (root.name === 'shape') {
    const child = (name) => root.children.find((node) => node.name === name)
    const corners = child('corners'); const gradient = child('gradient'); const stroke = child('stroke'); const size = child('size'); const padding = child('padding')
    const radius = numberOf(res, at(corners, 'radius'))
    const corner = (name) => at(corners, name) ? numberOf(res, at(corners, name)) : radius
    return { kind: 'shape', oval: at(root, 'shape') === 'oval', color: res.color(at(child('solid'), 'color')), gradient: gradient ? { type: at(gradient, 'type') || 'linear', angle: Number(at(gradient, 'angle') || 0), colors: ['startColor', 'centerColor', 'endColor'].map((name) => res.color(at(gradient, name))).filter((entry) => entry !== null) } : null, stroke: stroke ? { width: numberOf(res, at(stroke, 'width')), color: res.color(at(stroke, 'color')) ?? 0, dashed: Boolean(at(stroke, 'dashWidth')) } : null, corners: ['topLeftRadius', 'topRightRadius', 'bottomRightRadius', 'bottomLeftRadius'].map(corner), size: size ? [numberOf(res, at(size, 'width')), numberOf(res, at(size, 'height'))] : null, padding: padding ? ['left', 'top', 'right', 'bottom'].map((name) => numberOf(res, at(padding, name))) : null }
  }
  if (root.name === 'vector') {
    const paths = []
    const visit = (node, transform) => { for (const child of node.children) { if (child.name === 'group') { const number = (name, fallback = 0) => Number(at(child, name) ?? fallback); visit(child, `${transform} translate(${number('translateX') + number('pivotX')} ${number('translateY') + number('pivotY')}) rotate(${number('rotation')}) scale(${number('scaleX', 1)} ${number('scaleY', 1)}) translate(${-number('pivotX')} ${-number('pivotY')})`) } if (child.name === 'path') paths.push({ d: at(child, 'pathData') || '', fill: res.color(at(child, 'fillColor')), stroke: res.color(at(child, 'strokeColor')), width: Number(at(child, 'strokeWidth') || 0), transform, alpha: Number(at(child, 'fillAlpha') ?? 1), evenOdd: at(child, 'fillType') === 'evenOdd' }) } }
    visit(root, '')
    return { kind: 'vector', size: [numberOf(res, at(root, 'width'), 24), numberOf(res, at(root, 'height'), 24)], box: [Number(at(root, 'viewportWidth') || 24), Number(at(root, 'viewportHeight') || 24)], tint: res.color(at(root, 'tint')), paths }
  }
  if (root.name === 'selector') return { kind: 'states', items: root.children.map((node) => ({ when: Object.fromEntries(node.attrs.filter((entry) => entry.name.startsWith('android:state_')).map((entry) => [entry.name.slice(14), entry.value === 'true'])), drawable: at(node, 'drawable') ? drawableOf(res, at(node, 'drawable'), depth + 1) : at(node, 'color') ? { kind: 'color', color: res.color(at(node, 'color')) } : node.children[0] ? xmlDrawable(res, node.children[0], depth + 1) : null })) }
  if (root.name === 'layer-list') return { kind: 'layers', items: root.children.map((node) => ({ drawable: at(node, 'drawable') ? drawableOf(res, at(node, 'drawable'), depth + 1) : node.children[0] ? xmlDrawable(res, node.children[0], depth + 1) : null, inset: ['left', 'top', 'right', 'bottom'].map((name) => numberOf(res, at(node, name))) })) }
  if (root.name === 'ripple') { const node = root.children[0]; return node ? at(node, 'drawable') ? drawableOf(res, at(node, 'drawable'), depth + 1) : node.children[0] ? xmlDrawable(res, node.children[0], depth + 1) : null : null }
  return null
}
// Wybiera rysunek pasujący do stanu widoku.
export function pickState(drawable, state) { if (drawable?.kind !== 'states') return drawable; const item = drawable.items.find((entry) => Object.entries(entry.when).every(([name, value]) => Boolean(state[name]) === value)); return pickState(item?.drawable || null, state) }
export const drawableSize = (drawable) => drawable?.size || (drawable?.kind === 'icon' ? [24, 24] : drawable?.kind === 'states' ? drawableSize(drawable.items.at(-1)?.drawable) : drawable?.kind === 'layers' ? drawableSize(drawable.items[0]?.drawable) : null)

export function readManifest(files) {
  const file = files.find((entry) => entry.name === MANIFEST)
  const { root, errors } = file ? parseXml(file.content) : { root: null, errors: [] }
  const application = root?.children.find((node) => node.name === 'application')
  const activities = (application?.children || []).filter((node) => node.name === 'activity').map((node) => ({ name: attrOf(node, 'android:name') || '', label: attrOf(node, 'android:label'), theme: attrOf(node, 'android:theme'), parent: attrOf(node, 'android:parentActivityName'), orientation: attrOf(node, 'android:screenOrientation'), exported: attrOf(node, 'android:exported'), launcher: node.children.some((filter) => filter.name === 'intent-filter' && filter.children.some((child) => attrOf(child, 'android:name') === 'android.intent.action.MAIN') && filter.children.some((child) => attrOf(child, 'android:name') === 'android.intent.category.LAUNCHER')), node }))
  return { root, errors, application, label: attrOf(application, 'android:label') || 'app', theme: attrOf(application, 'android:theme') || '', icon: attrOf(application, 'android:icon'), appClass: attrOf(application, 'android:name'), activities, launcher: activities.find((entry) => entry.launcher) || null }
}
