// Widoki: stan początkowy, atrybuty XML i rozwijanie układów (LayoutInflater).
import { G, MATCH, WRAP } from './androidLayout.js'
import { attrOf, drawableOf, drawableSize, parseXml } from './resources.js'
import { Obj } from './values.js'
import { isKnownAttribute } from './layoutInfo.js'

// Znaczniki, których klasa w kodzie ma inną nazwę albo pochodzi z biblioteki.
const FLAG_GRAVITY = { top: G.TOP, bottom: G.BOTTOM, left: G.LEFT, right: G.RIGHT, start: G.START, end: G.END, center: G.CENTER, center_horizontal: G.CH, center_vertical: G.CV, fill: G.FILL, fill_horizontal: 7, fill_vertical: 112 }
export const gravityOf = (value) => String(value).split('|').reduce((sum, part) => sum | (FLAG_GRAVITY[part.trim()] ?? 0), 0)
const INPUT = { text: 1, textMultiLine: 0x20001, textPassword: 0x81, textVisiblePassword: 0x91, textEmailAddress: 0x21, textPersonName: 0x61, textPostalAddress: 0x71, textCapSentences: 0x4001, textCapWords: 0x2001, textCapCharacters: 0x1001, textNoSuggestions: 0x80001, textUri: 0x11, number: 2, numberDecimal: 0x2002, numberSigned: 0x1002, numberPassword: 0x12, phone: 3, date: 0x14, time: 0x24, datetime: 4, none: 0 }
export const inputOf = (value) => String(value).split('|').reduce((sum, part) => sum | (INPUT[part.trim()] ?? 0), 0)
export const isPassword = (type) => (type & 15) === 1 ? (type & 0xff0) === 0x80 : (type & 15) === 2 && (type & 0xff0) === 0x10
export const isNumeric = (type) => (type & 15) === 2 || (type & 15) === 3

export const kindsOf = (cls) => { if (cls.kindSet) return cls.kindSet; const set = new Set(); for (let current = cls; current; current = current.superCls) set.add(current.name); for (const [alias, real] of [['MaterialToolbar', 'Toolbar'], ['NestedScrollView', 'ScrollView']]) if (set.has(alias)) set.add(real); cls.kindSet = set; return set }
export const isView = (value, name = 'View') => value instanceof Obj && Boolean(value.kinds?.has(name))

// Domyślny wygląd kontrolek z motywu Material.
export function initView(app, view) {
  const { res } = app
  view.kinds = kindsOf(view.cls)
  const kind = (name) => view.kinds.has(name)
  const n = { id: 0, idName: '', children: [], parent: null, lp: { w: WRAP, h: WRAP }, visibility: 'visible', enabled: true, alpha: 1, pad: [0, 0, 0, 0], bg: null, on: {}, minW: 0, minH: 0, rotation: 0, scaleX: 1, scaleY: 1, tx: 0, ty: 0, elevation: 0 }
  view.n = { ...view.n, ...n }
  const { n: s } = view
  const themed = (name) => res.color(`?attr/${name}`)
  if (kind('TextView')) Object.assign(s, { text: '', hint: null, textSize: 14, textColor: themed('textColor'), gravity: G.START | G.TOP, inputType: 0 })
  if (kind('EditText')) { const boxed = kind('TextInputEditText'); Object.assign(s, { textSize: boxed ? 16 : 18, textColor: themed('colorOnSurface'), pad: boxed ? [16, 16, 16, 16] : [4, 10, 4, 11], editable: true, inputType: 0x20001, gravity: G.START | G.CV }) }
  if (kind('Button') && !kind('CompoundButton')) Object.assign(s, { textSize: 14, bold: true, textColor: themed('colorOnPrimary'), gravity: G.CENTER, pad: res.material3 ? [24, 14, 24, 14] : [16, 14, 16, 14], minW: 88, minH: 48, material: true, radius: res.material3 ? 20 : 4, caps: !res.material3, clickable: true })
  if (kind('ToggleButton')) Object.assign(s, { textOn: 'ON', textOff: 'OFF', text: 'OFF', gravity: G.CENTER, minW: 88, minH: 48, pad: [8, 10, 8, 10], bold: true })
  if (kind('CompoundButton')) { s.checked = false; s.clickable = true }
  if (kind('CheckBox') || kind('RadioButton')) Object.assign(s, { textSize: 14, textColor: themed('colorOnSurface'), gravity: G.CV | G.START, icon: 32, minH: 48 })
  if (kind('Switch') || kind('SwitchCompat')) Object.assign(s, { textSize: 14, textColor: themed('colorOnSurface'), gravity: G.CV | G.START, icon: 60, minH: 48 })
  if (kind('ImageView')) Object.assign(s, { src: null, scaleType: 'FIT_CENTER' })
  if (kind('ImageButton')) Object.assign(s, { clickable: true, scaleType: 'CENTER', pad: [12, 12, 12, 12], bg: { kind: 'shape', color: themed('colorSurfaceVariant'), corners: [4, 4, 4, 4] }, minW: 48, minH: 48 })
  if (kind('FloatingActionButton')) Object.assign(s, { clickable: true, scaleType: 'CENTER', pad: [16, 16, 16, 16], bg: { kind: 'shape', color: themed('colorPrimaryContainer'), corners: [16, 16, 16, 16] }, iconTint: themed('colorOnPrimaryContainer'), elevation: 6, natural: [24, 24] })
  if (kind('ProgressBar')) Object.assign(s, { progress: 0, max: 100, min: 0, indeterminate: !kind('SeekBar') && !kind('RatingBar'), want: [48, 48] })
  if (kind('SeekBar')) Object.assign(s, { pad: [16, 0, 16, 0], want: [160, 24], indeterminate: false, horizontal: true })
  if (kind('RatingBar')) Object.assign(s, { stars: 5, step: 0.5, rating: 0, want: [240, 57], indeterminate: false })
  if (kind('Slider')) Object.assign(s, { value: 0, from: 0, to: 1, step: 0, want: [160, 48], pad: [16, 0, 16, 0] })
  if (kind('LinearLayout')) Object.assign(s, { orientation: 'horizontal', gravity: G.START | G.TOP })
  if (kind('TableLayout') || kind('RadioGroup') || kind('AppBarLayout')) s.orientation = 'vertical'
  if (kind('CardView')) Object.assign(s, { radius: res.material3 ? 12 : 2, elevation: kind('MaterialCardView') ? res.material3 ? 1 : 1 : 2, card: themed(res.material3 && kind('MaterialCardView') ? 'colorSurfaceContainerHighest' : 'colorSurface') })
  if (kind('AdapterView') || kind('RecyclerView')) Object.assign(s, { adapter: null, selected: -1, checkedRows: new Set(), divider: kind('ListView') ? 1 : 0, dirty: false })
  if (kind('Toolbar')) Object.assign(s, { title: '', subtitle: '', minH: 56, menu: null })
  if (kind('NumberPicker')) Object.assign(s, { value: 0, from: 0, to: 0, want: [64, 180], wrap: true })
  if (kind('DatePicker')) { const date = new Date(app.now()); Object.assign(s, { date: [date.getFullYear(), date.getMonth(), date.getDate()], want: [328, 360] }) }
  if (kind('TimePicker')) { const date = new Date(app.now()); Object.assign(s, { time: [date.getHours(), date.getMinutes()], want: [328, 200], is24: false }) }
  if (kind('TextInputLayout')) Object.assign(s, { orientation: 'vertical', filled: false, hint: null, error: null, helperText: null })
  if (kind('SearchView')) Object.assign(s, { query: '', queryHint: null, minH: 48 })
  if (kind('Space')) s.visibility = 'invisible'
  if (kind('Chronometer')) Object.assign(s, { text: '00:00', baseTime: 0 })
  return view
}

// Reakcja na nieprawidłową wartość: projektant zbiera uwagi, aplikacja zgłasza wyjątek.
const size = (res, value) => value === 'match_parent' || value === 'fill_parent' ? MATCH : value === 'wrap_content' ? WRAP : res.dimen(value)
const bool = (res, value) => { const ref = res.reference(value); return (ref?.type === 'bool' ? res.values.bool.get(ref.name) : value) === 'true' }
const integer = (res, value) => { const ref = res.reference(value); return Number(ref?.type === 'integer' ? res.values.integer.get(ref.name) : value) || 0 }
const idOfRef = (value) => value === 'parent' ? 'parent' : /\/([\w.]+)$/.exec(value)?.[1] || ''
const CONSTRAINTS = { Start_toStartOf: 'startToStart', Start_toEndOf: 'startToEnd', End_toEndOf: 'endToEnd', End_toStartOf: 'endToStart', Left_toLeftOf: 'startToStart', Left_toRightOf: 'startToEnd', Right_toRightOf: 'endToEnd', Right_toLeftOf: 'endToStart', Top_toTopOf: 'topToTop', Top_toBottomOf: 'topToBottom', Bottom_toBottomOf: 'bottomToBottom', Bottom_toTopOf: 'bottomToTop', Baseline_toBaselineOf: 'baseline' }
const RULES = { layout_below: 'below', layout_above: 'above', layout_toLeftOf: 'toLeftOf', layout_toStartOf: 'toLeftOf', layout_toRightOf: 'toRightOf', layout_toEndOf: 'toRightOf', layout_alignLeft: 'alignLeft', layout_alignStart: 'alignLeft', layout_alignRight: 'alignRight', layout_alignEnd: 'alignRight', layout_alignTop: 'alignTop', layout_alignBottom: 'alignBottom' }
const PARENT_RULES = { layout_alignParentTop: 'parentTop', layout_alignParentBottom: 'parentBottom', layout_alignParentLeft: 'parentLeft', layout_alignParentStart: 'parentLeft', layout_alignParentRight: 'parentRight', layout_alignParentEnd: 'parentRight', layout_centerInParent: 'center', layout_centerHorizontal: 'centerX', layout_centerVertical: 'centerY' }

export function applyLayoutParam(res, lp, name, value) {
  const dp = () => res.dimen(value) ?? 0
  switch (name) {
    case 'layout_width': lp.w = size(res, value) ?? WRAP; return true
    case 'layout_height': lp.h = size(res, value) ?? WRAP; return true
    case 'layout_margin': lp.ml = lp.mt = lp.mr = lp.mb = dp(); return true
    case 'layout_marginHorizontal': lp.ml = lp.mr = dp(); return true
    case 'layout_marginVertical': lp.mt = lp.mb = dp(); return true
    case 'layout_marginStart': case 'layout_marginLeft': lp.ml = dp(); return true
    case 'layout_marginEnd': case 'layout_marginRight': lp.mr = dp(); return true
    case 'layout_marginTop': lp.mt = dp(); return true
    case 'layout_marginBottom': lp.mb = dp(); return true
    case 'layout_weight': lp.weight = Number(value) || 0; return true
    case 'layout_gravity': lp.gravity = gravityOf(value); return true
    case 'layout_row': lp.row = integer(res, value); return true
    case 'layout_column': lp.column = integer(res, value); return true
    case 'layout_columnSpan': lp.columnSpan = integer(res, value); return true
    case 'layout_rowSpan': lp.rowSpan = integer(res, value); return true
    case 'layout_columnWeight': lp.columnWeight = Number(value) || 0; return true
    case 'layout_rowWeight': lp.rowWeight = Number(value) || 0; return true
    case 'layout_span': lp.span = integer(res, value); return true
    case 'layout_collapseMode': case 'layout_scrollFlags': case 'layout_behavior': return true
    default:
  }
  if (RULES[name]) { (lp.rules ||= {})[RULES[name]] = idOfRef(value); return true }
  if (PARENT_RULES[name]) { (lp.rules ||= {})[PARENT_RULES[name]] = bool(res, value); return true }
  const constraint = /^layout_constraint(.+)$/.exec(name)?.[1]
  const c = lp.c ||= {}
  if (constraint) {
    if (CONSTRAINTS[constraint]) { c[CONSTRAINTS[constraint]] = idOfRef(value); return true }
    const direct = { Horizontal_bias: ['hBias', Number], Vertical_bias: ['vBias', Number], Horizontal_chainStyle: ['hStyle', String], Vertical_chainStyle: ['vStyle', String], Horizontal_weight: ['hWeight', Number], Vertical_weight: ['vWeight', Number], DimensionRatio: ['ratio', String], Guide_percent: ['percent', Number], Guide_begin: ['guideBegin', () => dp()], Guide_end: ['guideEnd', () => dp()], Width_percent: ['widthPercent', Number], Height_percent: ['heightPercent', Number], Width_min: ['minW', () => dp()], Width_max: ['maxW', () => dp()], Height_min: ['minH', () => dp()], Height_max: ['maxH', () => dp()] }[constraint]
    if (direct) { c[direct[0]] = direct[1](value); return true }
    return ['Width_default', 'Height_default'].includes(constraint)
  }
  const gone = /^layout_goneMargin(Start|End|Top|Bottom|Left|Right)$/.exec(name)
  if (gone) { c[`gone${{ Left: 'Start', Right: 'End' }[gone[1]] || gone[1]}`] = dp(); return true }
  return false
}

const TINT = { '@null': null }
// Zwraca false, gdy atrybut jest nieznany.
export function applyAttribute(app, view, name, value, { design = false } = {}) {
  const { res } = app
  const { n } = view
  const kind = (type) => view.kinds.has(type)
  const dp = () => res.dimen(value) ?? 0
  const text = () => { const found = res.string(value); return found === null ? design ? value : '' : found }
  const color = () => res.color(value)
  const drawable = () => drawableOf(res, value)
  const pad = (...sides) => { n.pad = [...n.pad]; for (const side of sides) n.pad[side] = dp(); n.padSet = true }
  switch (name) {
    case 'id': { const ref = res.reference(value); n.idName = ref?.name || ''; n.id = ref?.android ? res.androidIds.id[ref.name] || 0 : res.idOf('id', n.idName) || 0; return true }
    case 'text': if (kind('TextView')) { n.text = text(); if (kind('ToggleButton')) n.text = n.checked ? n.textOn : n.textOff } return true
    case 'hint': n.hint = text(); return true
    case 'textSize': n.textSize = dp() || n.textSize; return true
    case 'textColor': n.textColor = color() ?? n.textColor; n.textColorSet = true; return true
    case 'textColorHint': n.hintColor = color(); return true
    case 'textStyle': n.bold = /bold/.test(value); n.italic = /italic/.test(value); return true
    case 'fontFamily': case 'typeface': n.mono = /monospace/.test(value); n.serif = value === 'serif'; if (/(medium|black|bold)$/.test(value)) n.bold = true; return true
    case 'textAllCaps': n.caps = bool(res, value); return true
    case 'shadowColor': case 'shadowDx': case 'shadowDy': case 'shadowRadius': return true
    case 'letterSpacing': n.letterSpacing = Number(value) || 0; return true
    case 'lineSpacingExtra': n.lineExtra = dp(); return true
    case 'lineSpacingMultiplier': n.lineMult = Number(value) || 1; return true
    case 'textAlignment': { const align = { center: G.CH, textEnd: G.END, viewEnd: G.END, textStart: G.START, viewStart: G.START }[value]; if (align) n.gravity = ((n.gravity || 0) & ~(7 | 8388608)) | align; return true }
    case 'gravity': n.gravity = gravityOf(value); if (!(n.gravity & 112) && kind('TextView')) n.gravity |= kind('Button') || kind('EditText') ? G.CV : G.TOP; n.gravitySet = true; return true
    case 'lines': n.minLines = n.maxLines = integer(res, value); return true
    case 'maxLines': n.maxLines = integer(res, value); return true
    case 'minLines': n.minLines = integer(res, value); return true
    case 'singleLine': n.singleLine = bool(res, value); return true
    case 'ellipsize': n.ellipsize = value !== 'none'; return true
    case 'maxLength': n.maxLength = integer(res, value); return true
    case 'ems': case 'minEms': n.minW = Math.max(n.minW, integer(res, value) * n.textSize * 0.9); return true
    case 'maxEms': n.maxW = integer(res, value) * n.textSize * 0.9; return true
    case 'digits': n.digits = value; return true
    case 'inputType': n.inputType = inputOf(value); n.singleLine = !(n.inputType & 0x20000); return true
    case 'imeOptions': n.ime = value; return true
    case 'background': { const own = drawable(); if (own?.kind === 'ripple') return true; n.bg = own; n.bgSet = true; if (own?.padding && !n.padSet) n.pad = own.padding; return true }
    case 'backgroundTint': n.bgTint = TINT[value] === null ? null : color(); return true
    case 'foreground': case 'stateListAnimator': return true
    case 'padding': pad(0, 1, 2, 3); return true
    case 'paddingHorizontal': pad(0, 2); return true
    case 'paddingVertical': pad(1, 3); return true
    case 'paddingStart': case 'paddingLeft': pad(0); return true
    case 'paddingEnd': case 'paddingRight': pad(2); return true
    case 'paddingTop': pad(1); return true
    case 'paddingBottom': pad(3); return true
    case 'minWidth': n.minW = dp(); return true
    case 'minHeight': n.minH = dp(); return true
    case 'maxWidth': n.maxW = dp(); return true
    case 'maxHeight': n.maxH = dp(); return true
    case 'width': n.minW = n.maxW = dp(); return true
    case 'height': n.minH = dp(); return true
    case 'visibility': n.visibility = value; return true
    case 'alpha': n.alpha = Number(value); return true
    case 'rotation': n.rotation = Number(value) || 0; return true
    case 'rotationX': n.rotationX = Number(value) || 0; return true
    case 'rotationY': n.rotationY = Number(value) || 0; return true
    case 'scaleX': n.scaleX = Number(value); return true
    case 'scaleY': n.scaleY = Number(value); return true
    case 'translationX': n.tx = dp(); return true
    case 'translationY': n.ty = dp(); return true
    case 'elevation': n.elevation = dp(); return true
    case 'enabled': n.enabled = bool(res, value); return true
    case 'clickable': n.clickable = bool(res, value); return true
    case 'focusable': case 'focusableInTouchMode': case 'longClickable': case 'fitsSystemWindows': case 'clipToPadding': case 'clipChildren': case 'importantForAccessibility': case 'importantForAutofill': case 'autofillHints': case 'layoutDirection': case 'textDirection': case 'animateLayoutChanges': case 'overScrollMode': case 'scrollbars': case 'nestedScrollingEnabled': case 'transitionName': case 'textIsSelectable': case 'autoLink': case 'includeFontPadding': case 'labelFor': case 'soundEffectsEnabled': case 'cursorVisible': case 'selectAllOnFocus': case 'textAppearance': case 'theme': case 'popupTheme': case 'keepScreenOn': case 'duplicateParentState': return true
    case 'contentDescription': n.description = text(); return true
    case 'tag': n.tag = value; return true
    case 'tooltipText': n.tooltip = text(); return true
    case 'onClick': n.on.clickName = value; n.clickable = true; return true
    case 'orientation': n.orientation = value; return true
    case 'weightSum': n.weightSum = Number(value) || 0; return true
    case 'baselineAligned': n.baselineAligned = bool(res, value); return true
    case 'divider': n.dividerColor = color(); if (kind('ListView') && value === '@null') n.divider = 0; return true
    case 'dividerHeight': n.divider = dp(); return true
    case 'showDividers': return true
    case 'columnCount': n.columns = integer(res, value); return true
    case 'rowCount': n.rows = integer(res, value); return true
    case 'numColumns': n.columns = value === 'auto_fit' ? 2 : integer(res, value); return true
    case 'horizontalSpacing': case 'verticalSpacing': case 'columnWidth': case 'stretchMode': case 'alignmentMode': case 'useDefaultMargins': return true
    case 'stretchColumns': n.stretch = value; return true
    case 'shrinkColumns': n.shrink = value; return true
    case 'collapseColumns': return true
    case 'fillViewport': n.fillViewport = bool(res, value); return true
    case 'src': case 'srcCompat': { const own = drawable(); setImage(n, own); return true }
    case 'scaleType': n.scaleType = value.replace(/[A-Z]/g, (char) => `_${char}`).toUpperCase(); return true
    case 'adjustViewBounds': n.adjust = bool(res, value); return true
    case 'tint': case 'iconTint': n.iconTint = color(); return true
    case 'cropToPadding': return true
    case 'drawableStart': case 'drawableLeft': case 'drawableEnd': case 'drawableRight': case 'drawableTop': case 'drawableBottom': case 'drawableStartCompat': case 'drawableEndCompat': case 'drawableTopCompat': case 'icon': { const own = drawable(); if (!own) return true; const side = /End|Right/.test(name) ? 'right' : /Top/.test(name) ? 'top' : /Bottom/.test(name) ? 'bottom' : 'left'; const [w, h] = drawableSize(own) || [24, 24]; (n.compound ||= {})[side] = { drawable: own, w: name === 'icon' ? 18 : w, h: name === 'icon' ? 18 : h }; if (name === 'icon') n.compoundPad ??= 8; return true }
    case 'drawablePadding': case 'iconPadding': n.compoundPad = dp(); return true
    case 'drawableTint': n.iconTint = color(); return true
    case 'iconGravity': case 'iconSize': return true
    case 'checked': n.checked = bool(res, value); if (kind('ToggleButton')) n.text = n.checked ? n.textOn : n.textOff; return true
    case 'textOn': n.textOn = text(); if (n.checked) n.text = n.textOn; return true
    case 'textOff': n.textOff = text(); if (!n.checked) n.text = n.textOff; return true
    case 'showText': case 'switchPadding': case 'switchMinWidth': case 'button': case 'checkMark': n[name] = value; return true
    case 'buttonTint': case 'thumbTint': case 'trackTint': case 'progressTint': case 'indeterminateTint': case 'progressBackgroundTint': n.accent = color(); return true
    case 'checkedButton': n.checkedName = idOfRef(value); return true
    case 'progress': n.progress = integer(res, value); return true
    case 'max': n.max = integer(res, value); return true
    case 'min': n.min = integer(res, value); n.progress = Math.max(n.progress, n.min); return true
    case 'secondaryProgress': return true
    case 'indeterminate': n.indeterminate = bool(res, value); return true
    case 'numStars': n.stars = integer(res, value); n.want = [48 * n.stars, 57]; return true
    case 'rating': n.rating = Number(value) || 0; return true
    case 'stepSize': n.step = Number(value) || 0; return true
    case 'isIndicator': n.indicator = bool(res, value); return true
    case 'value': n.value = Number(value) || 0; return true
    case 'valueFrom': n.from = Number(value) || 0; n.value = Math.max(n.value, n.from); return true
    case 'valueTo': n.to = Number(value) || 0; return true
    case 'entries': { const ref = res.reference(value); n.entries = ref ? res.values.array.get(ref.name) || [] : []; n.dirty = true; return true }
    case 'choiceMode': n.choice = value; return true
    case 'spinnerMode': case 'prompt': case 'dropDownWidth': case 'popupBackground': case 'completionThreshold': return true
    case 'completionHint': return true
    case 'cardCornerRadius': case 'cornerRadius': case 'shapeAppearance': n.radius = res.dimen(value) ?? n.radius; return true
    case 'cardElevation': n.elevation = dp(); return true
    case 'cardBackgroundColor': n.card = color() ?? n.card; return true
    case 'contentPadding': pad(0, 1, 2, 3); return true
    case 'cardUseCompatPadding': case 'cardPreventCornerOverlap': case 'rippleColor': return true
    case 'strokeColor': n.strokeColor = color(); return true
    case 'strokeWidth': n.strokeWidth = dp(); return true
    case 'title': n.title = text(); return true
    case 'subtitle': n.subtitle = text(); return true
    case 'titleTextColor': n.titleColor = color(); return true
    case 'titleCentered': case 'navigationIconTint': case 'contentInsetStart': return true
    case 'navigationIcon': n.navIcon = drawable(); return true
    case 'menu': { const ref = res.reference(value); n.menuName = ref?.name || ''; return true }
    case 'layoutManager': n.managerName = value.split('.').at(-1); return true
    case 'spanCount': n.spans = integer(res, value); return true
    case 'fabSize': case 'boxStrokeColor': case 'boxBackgroundMode': case 'boxBackgroundColor': case 'endIconMode': case 'startIconDrawable': case 'hintEnabled': case 'counterEnabled': case 'counterMaxLength': if (name === 'endIconMode') n.endIcon = value; if (name === 'counterMaxLength') n.counter = integer(res, value); return true
    case 'helperText': n.helperText = text(); return true
    case 'errorEnabled': case 'errorText': return true
    case 'queryHint': n.queryHint = text(); return true
    case 'iconifiedByDefault': return true
    case 'barrierDirection': (n.lp.c ||= {}).barrier = { ...n.lp.c?.barrier, direction: value }; return true
    case 'constraint_referenced_ids': (n.lp.c ||= {}).barrier = { ...n.lp.c?.barrier, ids: value.split(',').map((entry) => entry.trim()) }; return true
    case 'format': case 'countDown': case 'calendarViewShown': case 'datePickerMode': case 'timePickerMode': case 'startYear': case 'endYear': return true
    case 'app:layout_constraintTag': return true
    // Pozostałe atrybuty z Android SDK są poprawne, choć podgląd ich nie rysuje.
    default: return isKnownAttribute(name)
  }
}
export function setImage(n, drawable) { n.src = drawable; const size = drawableSize(drawable); n.natural = size || (drawable?.kind === 'image' ? imageSize(drawable.src) : null) }
// Rozmiar obrazu z nagłówka PNG/JPEG/GIF/SVG w data URL; 1 px obrazu z folderu drawable to 1 dp.
const sizes = new Map()
export function imageSize(src) {
  if (sizes.has(src)) return sizes.get(src)
  let result = [100, 100]
  try {
    const [head, body] = [src.slice(0, src.indexOf(',')), src.slice(src.indexOf(',') + 1)]
    if (head.includes('svg')) { const text = head.includes('base64') ? atob(body) : decodeURIComponent(body); const box = /viewBox="[\d.-]+[ ,][\d.-]+[ ,]([\d.]+)[ ,]([\d.]+)"/.exec(text); const w = /<svg[^>]*\swidth="([\d.]+)/.exec(text); const h = /<svg[^>]*\sheight="([\d.]+)/.exec(text); result = w && h ? [Number(w[1]), Number(h[1])] : box ? [Number(box[1]), Number(box[2])] : result } else {
      const bytes = atob(body.slice(0, 40000)); const at = (index) => bytes.charCodeAt(index)
      if (head.includes('png')) result = [(at(16) << 24) + (at(17) << 16) + (at(18) << 8) + at(19), (at(20) << 24) + (at(21) << 16) + (at(22) << 8) + at(23)]
      else if (head.includes('gif')) result = [at(6) + (at(7) << 8), at(8) + (at(9) << 8)]
      else for (let index = 2; index < bytes.length;) { if (at(index) !== 0xff) break; const marker = at(index + 1); if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) { result = [(at(index + 7) << 8) + at(index + 8), (at(index + 5) << 8) + at(index + 6)]; break } index += 2 + (at(index + 2) << 8) + at(index + 3) }
    }
  } catch { /* Uszkodzony obraz dostaje rozmiar zastępczy. */ }
  sizes.set(src, result)
  return result
}

const LIBRARY_TAGS = { Guideline: 1, Barrier: 1 }
export const viewClassName = (tag) => tag === 'CheckedTextView' ? 'TextView' : tag.slice(tag.lastIndexOf('.') + 1)

export class InflateError extends Error { constructor(message, node) { super(message); this.node = node } }
// Rozwija układ do drzewa widoków. make(klasa) tworzy obiekt, bo projektant i aplikacja robią to inaczej.
export function* inflate(app, text, { root = null, design = false, problems = null, depth = 0 } = {}) {
  const source = /^\s*<\?|xmlns:android/.test(text) ? text : text.replace(/^(<[\w.]+)/, '$1 xmlns:android="http://schemas.android.com/apk/res/android"')
  const { root: top, errors } = parseXml(source)
  if (!top || errors.length) throw new InflateError(errors[0]?.message || 'Pusty plik układu.')
  if (depth > 10) throw new InflateError('Układ dołącza sam siebie przez <include>.')
  const build = function* build(node, parent) {
    if (node.name === 'include') {
      const ref = app.res.reference(attrOf(node, 'layout'))
      const inner = ref && app.res.layout(ref.name, ref.android)
      if (!inner) throw new InflateError(`Nie ma układu ${attrOf(node, 'layout') || ''} dla <include>.`, node)
      const view = yield* inflate(app, inner, { design, problems, depth: depth + 1 })
      for (const entry of node.attrs) { const name = entry.name.replace(/^(android|app):/, ''); if (name === 'id') applyAttribute(app, view, name, entry.value, { design }); else if (name.startsWith('layout_')) applyLayoutParam(app.res, view.n.lp, name, entry.value) }
      view.n.node = node
      return [view]
    }
    if (node.name === 'requestFocus' || node.name === 'tag') return []
    if (node.name === 'merge') { const list = []; for (const child of node.children) list.push(...yield* build(child, parent)); return list }
    const name = viewClassName(node.name)
    const view = node.name === 'View' || node.name === 'view' ? yield* app.createView('View', node) : yield* app.createView(node.name.includes('.') ? node.name : name, node)
    if (!view) throw new InflateError(`Error inflating class ${node.name}`, node)
    view.n.node = node
    if (node.name === 'CheckedTextView') view.n.checkable = true
    // Styl z motywu i atrybut style poprzedzają atrybuty wpisane wprost.
    const style = attrOf(node, 'style')
    if (style) applyStyle(app, view, style, design)
    const list = design ? [...node.attrs].sort((a, b) => Number(a.name.startsWith('tools:')) - Number(b.name.startsWith('tools:'))) : node.attrs
    for (const entry of list) {
      const colon = entry.name.indexOf(':')
      const prefix = entry.name.slice(0, Math.max(0, colon))
      const key = entry.name.slice(colon + 1)
      if (!prefix || prefix === 'xmlns' || (prefix === 'tools' && (!design || ['context', 'ignore', 'layout_editor_absoluteX', 'layout_editor_absoluteY', 'listitem', 'targetApi', 'visibility'].includes(key)))) { if (design && key.startsWith('layout_editor_absolute')) (view.n.lp.editor ||= {})[key.at(-1)] = app.res.dimen(entry.value); continue }
      if (key.startsWith('layout_') && applyLayoutParam(app.res, view.n.lp, key, entry.value)) continue
      if (applyAttribute(app, view, key, entry.value, { design }) === false) problems?.push({ node, entry, kind: 'attribute' })
    }
    if (node.attrs.every((entry) => entry.name !== 'android:layout_width') && !LIBRARY_TAGS[name] && parent && !view.kinds.has('TableRow') && !parent.kinds.has('TableRow')) { if (!design) throw new InflateError(`Binary XML file line #${node.line}: You must supply a layout_width attribute.`, node); problems?.push({ node, kind: 'size' }) }
    for (const child of node.children) { if (!view.kinds.has('ViewGroup')) throw new InflateError(`${viewClassName(node.name)} cannot be cast to android.view.ViewGroup`, node); for (const inner of yield* build(child, view)) attach(view, inner) }
    if (view.kinds.has('ScrollView') && view.n.children.length > 1) throw new InflateError('ScrollView can host only one direct child', node)
    finishView(app, view)
    return [view]
  }
  const [view] = yield* build(top, root)
  return view
}
function applyStyle(app, view, style, design) {
  const { n } = view
  const { res } = app
  const own = /^@style\/(.+)$/.exec(style)?.[1]
  const outlined = /OutlinedButton/.test(style)
  const flat = /(TextButton|Borderless|borderless)/.test(style)
  if (view.kinds.has('Button')) { if (outlined || flat) { n.flat = true; n.textColor = res.color('?attr/colorPrimary'); if (outlined) { n.strokeWidth = 1; n.strokeColor = res.color('?attr/colorOutline') } } else if (/TonalButton/.test(style)) { n.bgTint = res.color('?attr/colorSecondaryContainer'); n.textColor = res.color('?attr/colorOnSecondaryContainer') } }
  if (view.kinds.has('ProgressBar') && /orizontal/.test(style)) { n.horizontal = true; n.indeterminate = false; n.want = [160, 16] }
  if (view.kinds.has('ProgressBar') && /Small/.test(style)) n.want = [16, 16]
  if (view.kinds.has('ProgressBar') && /Large/.test(style)) n.want = [76, 76]
  if (view.kinds.has('TextInputLayout') && /FilledBox/.test(style)) n.filled = true
  if (/DropDownToggle|Spinner/.test(style)) return
  // Cały łańcuch rodziców (parent albo nazwa z kropką), od najstarszego, żeby styl potomny nadpisywał wartości.
  const chain = []
  for (let name = own, depth = 0; name && depth < 10; depth += 1) { const entry = res.values.style.get(name); if (!entry) break; chain.unshift(entry); name = entry.parent ? entry.parent.replace(/^@style\//, '') : name.includes('.') ? name.slice(0, name.lastIndexOf('.')) : '' }
  for (const entry of chain) for (const [key, value] of Object.entries(entry.items)) { if (!(key.startsWith('layout_') && applyLayoutParam(res, n.lp, key, value))) applyAttribute(app, view, key, value, { design }) }
}
function finishView(app, view) {
  const { n } = view
  if (view.kinds.has('RadioGroup')) { const chosen = n.children.find((child) => child.n.idName && child.n.idName === n.checkedName) || n.children.find((child) => child.n.checked); if (chosen) { n.children.forEach((child) => { if (child.kinds.has('RadioButton')) child.n.checked = child === chosen }) } }
  if (view.kinds.has('TextInputLayout') && n.children[0]) { const [child] = n.children; child.n.boxed = true; if (n.hint === null && child.n.hint) { n.hint = child.n.hint } }
}
export function attach(parent, child, index = -1) { child.n.parent = parent; if (index >= 0) parent.n.children.splice(index, 0, child); else parent.n.children.push(child) }
export function detach(child) { const { parent } = child.n; if (!parent) return; parent.n.children = parent.n.children.filter((entry) => entry !== child); child.n.parent = null }
export function* eachView(view) { if (!view) return; yield view; for (const child of view.n.children) yield* eachView(child) }
export const findView = (view, id) => { for (const entry of eachView(view)) if (entry.n.id === id && id) return entry; return null }
