// Paleta widoków i opis atrybutów dla projektanta, panelu Attributes i podpowiedzi XML.
import { ANDROID_OF, ANDROID_SPECS, APP_OF, APP_SPECS } from './attributeData.js'

const W = 'android:layout_width="wrap_content"\n    android:layout_height="wrap_content"'
const M = 'android:layout_width="match_parent"\n    android:layout_height="wrap_content"'
const B = 'android:layout_width="match_parent"\n    android:layout_height="match_parent"'
const deeper = (text) => text.replace(/\n/g, '\n    ')
const item = (tag, title, icon, body, inner = '', more = {}) => ({ tag, title, icon, snippet: `<${tag}\n    ${body}${inner ? `>\n${inner}\n</${tag}>` : ' />'}`, ...more })
const COLUMN = `    <LinearLayout\n        ${deeper(M)}\n        android:orientation="vertical" />`
const named = (tag, icon = 'Ab', body = `${W}\n    android:text="${tag}"`) => item(tag, tag, icon, body)
const SWITCH = named('Switch', '◐')
const IMAGE = item('ImageView', 'ImageView', '🖼', W, '', { pick: 'app:srcCompat' })
const SCROLL = item('ScrollView', 'ScrollView', '↕', B, COLUMN)
const RECYCLER = item('androidx.recyclerview.widget.RecyclerView', 'RecyclerView', '☰', B)
const field = (title, type, icon = 'Ab|', extra = '') => item('EditText', title, icon, `${W}\n    android:ems="10"${extra.includes('gravity') ? `\n    ${extra}` : ''}\n    android:inputType="${type}"${extra.includes('text=') ? `\n    ${extra}` : ''}`)
const barrier = (title, icon, direction) => item('androidx.constraintlayout.widget.Barrier', title, icon, `${W}\n    app:barrierDirection="${direction}"`)
const guide = (title, icon, orientation) => item('androidx.constraintlayout.widget.Guideline', title, icon, `${W}\n    android:orientation="${orientation}"`)
// Grupy, kolejność i kod wstawianych widoków są takie jak w palecie Android Studio.
export const PALETTE = [
  { name: 'Common', items: [named('TextView'), named('Button', '▭'), IMAGE, RECYCLER, SCROLL, SWITCH] },
  { name: 'Text', items: [named('TextView'), field('Plain Text', 'text', 'Ab|', 'android:text="Name"'), field('Password', 'textPassword', '••|'), field('Password (Numeric)', 'numberPassword', '12•'), field('E-mail', 'textEmailAddress', '@|'), field('Phone', 'phone', '✆|'), field('Postal Address', 'textPostalAddress', '✉|'), field('Multiline Text', 'textMultiLine', '≡|', 'android:gravity="start|top"'), field('Time', 'time', '◷|'), field('Date', 'date', '▦|'), field('Number', 'number', '42|'), field('Number (Signed)', 'numberSigned', '±1|'), field('Number (Decimal)', 'numberDecimal', '1.0'), named('AutoCompleteTextView', 'Ab…'), named('CheckedTextView', '✓Ab'), item('com.google.android.material.textfield.TextInputLayout', 'TextInputLayout', '⎕', M, `    <com.google.android.material.textfield.TextInputEditText\n        ${deeper(M)}\n        android:hint="hint" />`)] },
  { name: 'Buttons', items: [named('Button', '▭'), item('ImageButton', 'ImageButton', '▣', W, '', { pick: 'app:srcCompat' }), named('CheckBox', '☑'), item('RadioGroup', 'RadioGroup', '⦿', W), named('RadioButton', '◉'), named('ToggleButton', '◨'), SWITCH, item('com.google.android.material.floatingactionbutton.FloatingActionButton', 'FloatingActionButton', '⊕', `${W}\n    android:clickable="true"`, '', { pick: 'app:srcCompat' })] },
  { name: 'Widgets', items: [item('View', 'View', '▢', W), IMAGE, item('Chronometer', 'Chronometer', '⏱', W), item('ProgressBar', 'ProgressBar', '◌', `style="?android:attr/progressBarStyle"\n    ${W}`), item('ProgressBar', 'ProgressBar (Horizontal)', '▬', `style="?android:attr/progressBarStyleHorizontal"\n    ${W}`), item('SeekBar', 'SeekBar', '⊸', W), item('SeekBar', 'SeekBar (Discrete)', '⊶', `style="@style/Widget.AppCompat.SeekBar.Discrete"\n    ${W}\n    android:max="10"\n    android:progress="3"`), item('RatingBar', 'RatingBar', '★', W), item('SearchView', 'SearchView', '🔍', W), item('View', 'Horizontal Divider', '─', 'android:id="@+id/divider"\n    android:layout_width="match_parent"\n    android:layout_height="1dp"\n    android:background="?android:attr/listDivider"'), item('View', 'Vertical Divider', '│', 'android:id="@+id/divider"\n    android:layout_width="1dp"\n    android:layout_height="match_parent"\n    android:background="?android:attr/listDivider"'), item('com.google.android.material.slider.Slider', 'Slider', '⊶', W), item('NumberPicker', 'NumberPicker', '⇅', W), item('DatePicker', 'DatePicker', '📅', W), item('TimePicker', 'TimePicker', '◷', W)] },
  { name: 'Layouts', items: [item('androidx.constraintlayout.widget.ConstraintLayout', 'ConstraintLayout', '⌗', B), item('LinearLayout', 'LinearLayout (horizontal)', '▥', `${B}\n    android:orientation="horizontal"`), item('LinearLayout', 'LinearLayout (vertical)', '▤', `${B}\n    android:orientation="vertical"`), item('FrameLayout', 'FrameLayout', '▣', B), item('TableLayout', 'TableLayout', '▦', B, Array(4).fill(`    <TableRow\n        ${deeper(B)} />`).join('\n\n')), item('TableRow', 'TableRow', '▭', B), item('Space', 'Space', '␣', W)] },
  { name: 'Containers', items: [item('Spinner', 'Spinner', '▾', M), RECYCLER, SCROLL, item('HorizontalScrollView', 'HorizontalScrollView', '↔', B, `    <LinearLayout\n        android:layout_width="wrap_content"\n        android:layout_height="match_parent"\n        android:orientation="horizontal" />`), item('androidx.core.widget.NestedScrollView', 'NestedScrollView', '↕', `${B}\n    android:fillViewport="true"`, COLUMN), item('androidx.cardview.widget.CardView', 'CardView', '▭', M), item('com.google.android.material.appbar.AppBarLayout', 'AppBarLayout', '▔', M), item('androidx.appcompat.widget.Toolbar', 'Toolbar', '▔', `${M}\n    android:background="?attr/colorPrimary"\n    android:minHeight="?attr/actionBarSize"\n    android:theme="?attr/actionBarTheme"`), item('com.google.android.material.appbar.MaterialToolbar', 'MaterialToolbar', '▔', `${M}\n    android:background="?attr/colorPrimary"\n    android:minHeight="?attr/actionBarSize"\n    android:theme="?attr/actionBarTheme"`), item('include', '<include>', '⇲', 'layout="@layout/"', '', { pick: 'layout' })] },
  { name: 'Helpers', items: [item('androidx.constraintlayout.widget.Group', 'Group', '▧', W), barrier('Barrier (Horizontal)', '⊤', 'top'), barrier('Barrier (Vertical)', '⊢', 'left'), guide('Guideline (Horizontal)', '┄', 'horizontal'), guide('Guideline (Vertical)', '┆', 'vertical')] },
  { name: 'Legacy', items: [item('GridLayout', 'GridLayout', '▦', B), item('ListView', 'ListView', '☷', B), item('RelativeLayout', 'RelativeLayout', '◫', B), item('GridView', 'GridView', '▦', B)] },
]
const CONTAINERS = /(Layout|ScrollView|RadioGroup|TableRow|CardView|Toolbar)$/
export const isContainerTag = (tag) => CONTAINERS.test(tag) || tag === 'merge'
export const tagInfo = (tag) => PALETTE.flatMap((group) => group.items).find((entry) => entry.tag === tag || entry.tag.endsWith(`.${tag}`) || tag.endsWith(`.${entry.tag}`)) || null

const enumOf = (...values) => ({ type: 'enum', values })
const app = (entry) => ({ ...entry, app: true })
const GRAVITY = enumOf('center', 'center_horizontal', 'center_vertical', 'start', 'end', 'top', 'bottom', 'start|center_vertical', 'end|center_vertical', 'center_horizontal|bottom')
const CHAIN = app(enumOf('spread', 'spread_inside', 'packed'))
const anchor = app({ type: 'anchor' })
export const ATTRIBUTES = {
  id: { type: 'id' }, text: { type: 'string' }, hint: { type: 'string' }, textSize: { type: 'size', hint: 'sp' }, textColor: { type: 'color' }, textColorHint: { type: 'color' }, textStyle: enumOf('normal', 'bold', 'italic', 'bold|italic'), fontFamily: enumOf('sans-serif', 'sans-serif-medium', 'monospace', 'serif'), textAlignment: enumOf('center', 'textStart', 'textEnd'), textAllCaps: { type: 'bool' }, letterSpacing: { type: 'number' }, lineSpacingExtra: { type: 'size' },
  inputType: enumOf('text', 'number', 'numberDecimal', 'numberSigned', 'numberPassword', 'textPassword', 'textEmailAddress', 'phone', 'textMultiLine', 'textPersonName', 'textCapSentences', 'date', 'time'), maxLength: { type: 'number' }, maxLines: { type: 'number' }, minLines: { type: 'number' }, lines: { type: 'number' }, singleLine: { type: 'bool' }, ems: { type: 'number' }, imeOptions: enumOf('actionDone', 'actionNext', 'actionSearch', 'actionGo', 'actionSend'), digits: { type: 'string' }, ellipsize: enumOf('end', 'start', 'middle', 'none'),
  background: { type: 'color' }, backgroundTint: { type: 'color' }, padding: { type: 'size' }, paddingStart: { type: 'size' }, paddingEnd: { type: 'size' }, paddingTop: { type: 'size' }, paddingBottom: { type: 'size' }, paddingHorizontal: { type: 'size' }, paddingVertical: { type: 'size' }, visibility: enumOf('visible', 'invisible', 'gone'), alpha: { type: 'number' }, rotation: { type: 'number' }, elevation: { type: 'size' }, enabled: { type: 'bool' }, clickable: { type: 'bool' }, contentDescription: { type: 'string' }, onClick: { type: 'string' }, tag: { type: 'string' }, minWidth: { type: 'size' }, minHeight: { type: 'size' },
  layout_width: { type: 'dimension' }, layout_height: { type: 'dimension' }, layout_margin: { type: 'size' }, layout_marginStart: { type: 'size' }, layout_marginEnd: { type: 'size' }, layout_marginTop: { type: 'size' }, layout_marginBottom: { type: 'size' }, layout_marginHorizontal: { type: 'size' }, layout_marginVertical: { type: 'size' }, layout_weight: { type: 'number' }, layout_gravity: GRAVITY, gravity: GRAVITY,
  orientation: enumOf('vertical', 'horizontal'), weightSum: { type: 'number' }, columnCount: { type: 'number' }, rowCount: { type: 'number' }, layout_row: { type: 'number' }, layout_column: { type: 'number' }, layout_columnSpan: { type: 'number' }, layout_rowSpan: { type: 'number' }, layout_columnWeight: { type: 'number' }, layout_rowWeight: { type: 'number' }, layout_span: { type: 'number' }, stretchColumns: { type: 'string' }, shrinkColumns: { type: 'string' }, fillViewport: { type: 'bool' }, numColumns: { type: 'number' },
  src: { type: 'drawable' }, scaleType: enumOf('fitCenter', 'centerCrop', 'centerInside', 'center', 'fitXY', 'fitStart', 'fitEnd'), adjustViewBounds: { type: 'bool' }, tint: app({ type: 'color' }), srcCompat: app({ type: 'drawable' }),
  checked: { type: 'bool' }, textOn: { type: 'string' }, textOff: { type: 'string' }, buttonTint: { type: 'color' }, checkedButton: { type: 'anchor' }, progress: { type: 'number' }, max: { type: 'number' }, min: { type: 'number' }, indeterminate: { type: 'bool' }, progressTint: { type: 'color' }, numStars: { type: 'number' }, rating: { type: 'number' }, stepSize: { type: 'number' }, isIndicator: { type: 'bool' }, valueFrom: { type: 'number' }, valueTo: { type: 'number' }, value: { type: 'number' }, entries: { type: 'array' }, choiceMode: enumOf('none', 'singleChoice', 'multipleChoice'), dividerHeight: { type: 'size' }, divider: { type: 'color' }, queryHint: { type: 'string' },
  drawableStart: { type: 'drawable' }, drawableEnd: { type: 'drawable' }, drawableTop: { type: 'drawable' }, drawableBottom: { type: 'drawable' }, drawablePadding: { type: 'size' },
  cornerRadius: app({ type: 'size' }), icon: app({ type: 'drawable' }), iconTint: app({ type: 'color' }), strokeColor: app({ type: 'color' }), strokeWidth: app({ type: 'size' }), cardCornerRadius: app({ type: 'size' }), cardElevation: app({ type: 'size' }), cardBackgroundColor: app({ type: 'color' }), contentPadding: app({ type: 'size' }), title: app({ type: 'string' }), subtitle: app({ type: 'string' }), menu: app({ type: 'menu' }), navigationIcon: app({ type: 'drawable' }), helperText: app({ type: 'string' }), layoutManager: app(enumOf('androidx.recyclerview.widget.LinearLayoutManager', 'androidx.recyclerview.widget.GridLayoutManager')), spanCount: app({ type: 'number' }),
  layout_constraintStart_toStartOf: anchor, layout_constraintStart_toEndOf: anchor, layout_constraintEnd_toEndOf: anchor, layout_constraintEnd_toStartOf: anchor, layout_constraintTop_toTopOf: anchor, layout_constraintTop_toBottomOf: anchor, layout_constraintBottom_toBottomOf: anchor, layout_constraintBottom_toTopOf: anchor, layout_constraintBaseline_toBaselineOf: anchor, layout_constraintHorizontal_bias: app({ type: 'number' }), layout_constraintVertical_bias: app({ type: 'number' }), layout_constraintHorizontal_chainStyle: CHAIN, layout_constraintVertical_chainStyle: CHAIN, layout_constraintHorizontal_weight: app({ type: 'number' }), layout_constraintVertical_weight: app({ type: 'number' }), layout_constraintDimensionRatio: app({ type: 'string' }), layout_constraintWidth_percent: app({ type: 'number' }), layout_constraintHeight_percent: app({ type: 'number' }), layout_constraintGuide_percent: app({ type: 'number' }), layout_constraintGuide_begin: app({ type: 'size' }), layout_constraintGuide_end: app({ type: 'size' }),
  layout_below: { type: 'anchor' }, layout_above: { type: 'anchor' }, layout_toStartOf: { type: 'anchor' }, layout_toEndOf: { type: 'anchor' }, layout_alignStart: { type: 'anchor' }, layout_alignEnd: { type: 'anchor' }, layout_alignTop: { type: 'anchor' }, layout_alignBottom: { type: 'anchor' }, layout_alignParentTop: { type: 'bool' }, layout_alignParentBottom: { type: 'bool' }, layout_alignParentStart: { type: 'bool' }, layout_alignParentEnd: { type: 'bool' }, layout_centerInParent: { type: 'bool' }, layout_centerHorizontal: { type: 'bool' }, layout_centerVertical: { type: 'bool' },
}
export const prefixOf = (name) => name.includes(':') ? '' : ATTRIBUTES[name]?.app ? 'app:' : 'android:'
const TEXT = ['text', 'hint', 'textSize', 'textColor', 'textStyle', 'fontFamily', 'textAlignment', 'gravity', 'textAllCaps', 'letterSpacing', 'lines', 'maxLines', 'ellipsize', 'lineSpacingExtra', 'drawableStart', 'drawableEnd', 'drawableTop', 'drawablePadding']
const COMMON = ['background', 'padding', 'paddingStart', 'paddingEnd', 'paddingTop', 'paddingBottom', 'paddingHorizontal', 'paddingVertical', 'visibility', 'alpha', 'rotation', 'elevation', 'enabled', 'clickable', 'contentDescription', 'onClick', 'tag', 'minWidth', 'minHeight']
const MARGINS = ['layout_margin', 'layout_marginStart', 'layout_marginEnd', 'layout_marginTop', 'layout_marginBottom', 'layout_marginHorizontal', 'layout_marginVertical']
const starting = (prefix) => Object.keys(ATTRIBUTES).filter((name) => name.startsWith(prefix))
const RELATIVE = ['layout_below', 'layout_above', 'layout_toStartOf', 'layout_toEndOf', 'layout_alignStart', 'layout_alignEnd', 'layout_alignTop', 'layout_alignBottom', 'layout_alignParentTop', 'layout_alignParentBottom', 'layout_alignParentStart', 'layout_alignParentEnd', 'layout_centerInParent', 'layout_centerHorizontal', 'layout_centerVertical']
// Atrybuty pasujące do widoku i jego rodzica, pogrupowane jak w panelu Attributes.
export function attributeGroups(tag = '', parent = '') {
  const name = tag.split('.').at(-1)
  const holder = (parent || '').split('.').at(-1)
  const own = []
  if (/(TextView|EditText|Button|CheckBox|Switch|SwitchMaterial|MaterialSwitch|Chronometer)$/.test(name) && !/^(Image|Floating)/.test(name)) own.push(...TEXT)
  if (/(EditText|AutoCompleteTextView)$/.test(name)) own.push('inputType', 'maxLength', 'singleLine', 'ems', 'imeOptions', 'digits', 'textColorHint')
  if (/Button$/.test(name) && !/^(Radio|Toggle|Image)/.test(name)) own.push('backgroundTint', 'cornerRadius', 'icon', 'iconTint', 'strokeColor', 'strokeWidth')
  if (/(CheckBox|RadioButton|Switch|SwitchMaterial|MaterialSwitch|ToggleButton)$/.test(name)) own.push('checked', 'buttonTint')
  if (name === 'ToggleButton') own.push('textOn', 'textOff')
  if (/Image|FloatingActionButton/.test(name)) own.push('src', 'scaleType', 'adjustViewBounds', 'tint')
  if (/(ProgressBar|SeekBar)$/.test(name)) own.push('progress', 'max', 'min', 'indeterminate', 'progressTint')
  if (name === 'RatingBar') own.push('numStars', 'rating', 'stepSize', 'isIndicator')
  if (name === 'Slider') own.push('value', 'valueFrom', 'valueTo', 'stepSize')
  if (/^(Spinner|ListView|GridView)$/.test(name)) own.push('entries')
  if (/^(ListView|GridView)$/.test(name)) own.push('choiceMode', 'divider', 'dividerHeight')
  if (name === 'GridView') own.push('numColumns')
  if (name === 'SearchView') own.push('queryHint')
  if (name === 'RecyclerView') own.push('layoutManager', 'spanCount')
  if (/^(LinearLayout|RadioGroup|TableRow)$/.test(name)) own.push('orientation', 'gravity', 'weightSum')
  if (name === 'RadioGroup') own.push('checkedButton')
  if (name === 'GridLayout') own.push('columnCount', 'rowCount', 'orientation')
  if (name === 'TableLayout') own.push('stretchColumns', 'shrinkColumns')
  if (/ScrollView$/.test(name)) own.push('fillViewport')
  if (/CardView$/.test(name)) own.push('cardCornerRadius', 'cardElevation', 'cardBackgroundColor', 'contentPadding', 'strokeColor', 'strokeWidth')
  if (/Toolbar$/.test(name)) own.push('title', 'subtitle', 'menu', 'navigationIcon')
  if (name === 'TextInputLayout') own.push('hint', 'helperText')
  if (name === 'Guideline') own.push('orientation', 'layout_constraintGuide_percent', 'layout_constraintGuide_begin', 'layout_constraintGuide_end')
  const layout = ['layout_width', 'layout_height']
  if (/ConstraintLayout$/.test(holder)) layout.push(...starting('layout_constraint').filter((entry) => !entry.includes('Guide')))
  if (/^(LinearLayout|RadioGroup|TableRow|TableLayout)$/.test(holder)) layout.push('layout_weight', 'layout_gravity')
  if (/^(FrameLayout|ScrollView|CardView|MaterialCardView)$/.test(holder)) layout.push('layout_gravity')
  if (holder === 'GridLayout') layout.push('layout_row', 'layout_column', 'layout_rowSpan', 'layout_columnSpan', 'layout_columnWeight', 'layout_rowWeight', 'layout_gravity')
  if (holder === 'TableRow') layout.push('layout_span', 'layout_column')
  if (holder === 'RelativeLayout') layout.push(...RELATIVE)
  layout.push(...MARGINS)
  return [['Layout', layout], ['Declared', ['id']], [name || 'View', [...new Set(own)]], ['Common', COMMON]].map(([title, names]) => [title, names])
}

// --- pełny opis atrybutów z plików attrs.xml ---
const TYPES = { b: 'boolean', c: 'color', d: 'dimension', i: 'integer', f: 'float', s: 'string', r: 'reference', e: 'enum', g: 'flags', '%': 'fraction' }
const SPECS = new Map()
for (const [prefix, text] of [['android:', ANDROID_SPECS], ['app:', APP_SPECS]]) for (const line of text.split('\n')) { const [, codes, values, names] = /^([^:=]+)(?::([^=]+))?=(.+)$/.exec(line); const spec = { types: [...codes].map((code) => TYPES[code]), values: values ? values.split(' ') : null }; for (const name of names.split(' ')) SPECS.set(prefix + name, spec) }
export const specOf = (full) => SPECS.get(full.replace(/^tools:/, 'android:')) || SPECS.get(full.replace(/^tools:/, 'app:')) || null
export const isKnownAttribute = (name) => SPECS.has(`android:${name}`) || SPECS.has(`app:${name}`)
for (const [full, spec] of SPECS) { const name = full.slice(full.indexOf(':') + 1); if (!ATTRIBUTES[name]) ATTRIBUTES[name] = { type: spec.types.includes('boolean') ? 'bool' : spec.values ? 'enum' : spec.types.includes('color') ? 'color' : spec.types.includes('dimension') ? 'size' : /integer|float/.test(spec.types) ? 'number' : 'string', ...(spec.values ? { values: spec.values } : {}), app: full.startsWith('app:') } }

const SUPERS = { TextView: 'View', EditText: 'TextView', TextInputEditText: 'EditText', AutoCompleteTextView: 'EditText', CheckedTextView: 'TextView', Chronometer: 'TextView', Button: 'TextView', MaterialButton: 'Button', CompoundButton: 'Button', CheckBox: 'CompoundButton', RadioButton: 'CompoundButton', ToggleButton: 'CompoundButton', Switch: 'CompoundButton', SwitchCompat: 'CompoundButton', SwitchMaterial: 'SwitchCompat', MaterialSwitch: 'SwitchCompat', ImageView: 'View', ImageButton: 'ImageView', FloatingActionButton: 'ImageButton', ProgressBar: 'View', SeekBar: 'ProgressBar', RatingBar: 'ProgressBar', Slider: 'View', Space: 'View', Guideline: 'View', Barrier: 'View', Group: 'View', ViewGroup: 'View', LinearLayout: 'ViewGroup', RadioGroup: 'LinearLayout', TableLayout: 'LinearLayout', TableRow: 'LinearLayout', NumberPicker: 'LinearLayout', SearchView: 'LinearLayout', AppBarLayout: 'LinearLayout', TextInputLayout: 'LinearLayout', FrameLayout: 'ViewGroup', ScrollView: 'FrameLayout', HorizontalScrollView: 'FrameLayout', NestedScrollView: 'FrameLayout', CardView: 'FrameLayout', MaterialCardView: 'CardView', DatePicker: 'FrameLayout', TimePicker: 'FrameLayout', RelativeLayout: 'ViewGroup', GridLayout: 'ViewGroup', ConstraintLayout: 'ViewGroup', CoordinatorLayout: 'ViewGroup', RecyclerView: 'ViewGroup', Toolbar: 'ViewGroup', MaterialToolbar: 'Toolbar', AbsListView: 'ViewGroup', ListView: 'AbsListView', GridView: 'AbsListView', AbsSpinner: 'ViewGroup', Spinner: 'AbsSpinner' }
export const shortTag = (tag = '') => tag.slice(tag.lastIndexOf('.') + 1)
export function classesOf(tag) { const list = []; for (let name = shortTag(tag); name; name = SUPERS[name]) list.push(name); if (list.at(-1) !== 'View') list.push('View'); return list }
export const isKind = (tag, kind) => classesOf(tag).includes(kind)
// Kontrolki motywu AppCompat i Material dokładają własne atrybuty do zwykłych znaczników.
const LIBRARY = { TextView: ['AppCompatTextView'], Button: ['MaterialButton', 'ShapeAppearance'], CompoundButton: ['CompoundButton'], CheckBox: ['MaterialCheckBox'], RadioButton: ['MaterialRadioButton'], ImageView: ['AppCompatImageView'], MaterialCardView: ['MaterialCardView', 'ShapeAppearance'], Slider: ['Slider'], View: ['ViewBackgroundHelper'], Barrier: ['ConstraintLayout_Layout'] }
const add = (set, prefix, names) => { for (const name of (names || '').split(' ')) if (name) set.add(name[0] === '@' ? `android:${name.slice(1)}` : prefix + name) }
export function allAttributes(tag, parent = '') {
  const set = new Set(['style'])
  const classes = classesOf(tag)
  for (const name of classes) {
    if (name === 'Button' && classes.includes('CompoundButton')) continue
    add(set, 'android:', ANDROID_OF[name])
    for (const own of LIBRARY[name] || [name]) { let list = APP_OF[own]; if (name === 'Barrier') list = 'barrierDirection barrierAllowsGoneWidgets barrierMargin constraint_referenced_ids constraint_referenced_tags'; add(set, 'app:', list) }
  }
  if (classes[0] === 'Group') add(set, 'app:', 'constraint_referenced_ids constraint_referenced_tags')
  if (classes.includes('ConstraintLayout')) add(set, 'app:', '@minWidth @minHeight @maxWidth @maxHeight layout_optimizationLevel layoutDescription')
  add(set, 'android:', ANDROID_OF.ViewGroup_Layout)
  const holder = classesOf(parent || 'ViewGroup')
  if (holder.includes('ViewGroup')) add(set, 'android:', ANDROID_OF.ViewGroup_MarginLayout)
  if (holder.includes('LinearLayout')) add(set, 'android:', 'layout_gravity layout_weight')
  if (holder[0] === 'TableRow') add(set, 'android:', ANDROID_OF.TableRow_Cell)
  if (holder.includes('GridLayout')) add(set, 'android:', ANDROID_OF.GridLayout_Layout)
  if (holder.includes('FrameLayout')) add(set, 'android:', ANDROID_OF.FrameLayout_Layout)
  if (holder.includes('RelativeLayout')) add(set, 'android:', ANDROID_OF.RelativeLayout_Layout)
  if (holder[0] === 'AppBarLayout') add(set, 'app:', APP_OF.AppBarLayout_Layout)
  if (holder[0] === 'CoordinatorLayout') add(set, 'app:', 'layout_behavior layout_anchor layout_anchorGravity @layout_gravity')
  if (holder.includes('ConstraintLayout')) add(set, 'app:', APP_OF.ConstraintLayout_Layout.split(' ').filter((name) => /^@?layout_(constrain|gone|margin|width|height|wrap)/.test(name)).join(' '))
  return [...set]
}
// Atrybuty w części Common Attributes panelu: te same i w tej samej kolejności co w Android Studio. Nazwa zakończona * ma też wersję tools:.
const INSPECTOR = {
  Button: 'style stateListAnimator onClick elevation insetLeft insetRight insetTop insetBottom background backgroundTint backgroundTintMode icon iconPadding iconTint iconTintMode additionalPaddingStartForIcon additionalPaddingEndForIcon strokeColor strokeWidth cornerRadius rippleColor',
  EditText: 'inputType hint style singleLine selectAllOnFocus', ImageView: 'srcCompat* contentDescription background scaleType adjustViewBounds cropToPadding', ImageButton: 'srcCompat* contentDescription style tint background backgroundTint scaleType elevation onClick adjustViewBounds cropToPadding',
  FloatingActionButton: 'srcCompat style backgroundTint backgroundTintMode rippleColor tint fabSize fabCustomSize elevation hoveredFocusedTranslationZ pressedTranslationZ borderWidth useCompatPadding maxImageSize showMotionSpec hideMotionSpec',
  CheckBox: 'style button buttonTint checked focusable clickable duplicateParentState', RadioButton: 'style button buttonTint checked focusable clickable duplicateParentState', Switch: 'style switchTextAppearance switchMinWidth switchPadding thumb thumbTint track trackTint textOn textOff checked* showText splitTrack', ToggleButton: 'style textOff textOn checked',
  AutoCompleteTextView: 'completionHint style backgroundTint popupBackground dropDownHeight dropDownWidth imeOptions', CheckedTextView: 'checkMark checkMarkTint checked', Chronometer: 'format', SeekBar: 'style thumb max progress', RatingBar: 'style numStars rating stepSize isIndicator',
  Spinner: 'spinnerMode entries background popupBackground minWidth dropDownWidth', ListView: 'entries scrollbars style cacheColorHint background divider dividerHeight headerDividersEnabled footerDividersEnabled', RecyclerView: 'scrollbars background tools:itemCount tools:listitem clipToPadding clipChildren',
  ScrollView: 'scrollbarStyle style fillViewport clipToPadding', HorizontalScrollView: 'fillViewport', NestedScrollView: 'tools:context tools:showIn fillViewport clipToPadding', CardView: 'cardBackgroundColor cardCornerRadius contentPadding cardElevation cardPreventCornerOverlap cardUseCompatPadding',
  LinearLayout: 'orientation gravity', RadioGroup: 'checkedButton', ConstraintLayout: 'minWidth maxWidth minHeight maxHeight', Barrier: 'barrierDirection', Toolbar: 'theme background navigationIcon popupTheme minHeight elevation', AppBarLayout: 'theme fitsSystemWindows expanded',
  TextInputLayout: 'textColorHint hint hintEnabled hintAnimationEnabled hintTextAppearance helperText helperTextEnabled helperTextTextAppearance errorEnabled errorTextAppearance counterEnabled counterMaxLength counterTextAppearance counterOverflowTextAppearance passwordToggleEnabled passwordToggleDrawable passwordToggleContentDescription passwordToggleTint passwordToggleTintMode boxBackgroundMode boxCollapsedPaddingTop boxStrokeColor boxBackgroundColor boxStrokeWidth', Space: 'style', include: 'layout visibility',
}
for (const name of ['SwitchCompat', 'SwitchMaterial', 'MaterialSwitch']) INSPECTOR[name] = INSPECTOR.Switch
// Atrybut jest w przestrzeni android:, chyba że widok ma go tylko w bibliotece.
export function fullAttribute(name, known) { if (name.includes(':') || name === 'style' || name === 'layout') return name; return known.has(`android:${name}`) ? `android:${name}` : `app:${name}` }
export function commonAttributes(tag, known) {
  const own = classesOf(tag).find((name) => INSPECTOR[name]) || (tag === 'include' && 'include')
  return (INSPECTOR[own] || '').split(' ').filter(Boolean).flatMap((entry) => { const name = entry.replace('*', ''); const full = fullAttribute(name, known); return entry.endsWith('*') ? [full, `tools:${name}`] : [full] }).filter((full) => full === 'style' || full === 'layout' || full.startsWith('tools:') || known.has(full))
}
export const TEXT_ROWS = ['fontFamily', 'typeface', 'textSize', 'lineSpacingExtra', 'textColor', 'textStyle', 'textAlignment']
// Dodatkowe pozycje części Layout zależne od rodzica.
export const layoutRows = (parent = '') => { const [own] = classesOf(parent || 'View'); return isKind(parent || 'View', 'LinearLayout') && own !== 'AppBarLayout' ? ['android:layout_weight'] : own === 'AppBarLayout' ? ['app:layout_scrollFlags'] : own === 'CoordinatorLayout' ? ['app:layout_behavior', 'app:layout_anchor', 'app:layout_anchorGravity'] : [] }
