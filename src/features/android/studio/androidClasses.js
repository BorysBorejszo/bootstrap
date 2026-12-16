// Działanie klas Android SDK opisanych w apiAndroid.js: widoki, okna dialogowe, intencje, preferencje, adaptery.
import { MATCH, WRAP } from './androidLayout.js'
import { NATIVE, PROP, formatText } from './kotlinLibrary.js'
import { DENSITY, attrOf, colorInt, drawableOf, parseXml } from './resources.js'
import { attach, detach, findView, initView, isView, setImage } from './views.js'
import { ClassRef, Dbl, KArray, KFun, KList, KtThrow, Obj, UNIT, dbl, flt, num } from './values.js'

const px = (dp) => Math.round(dp * DENSITY)
const dp = (value) => num(value) / DENSITY
const text = (rt, value) => value === null || value === undefined ? '' : rt.str(value)
const fail = (rt, type, message) => rt.throw(type, message)
const app = (rt) => rt.host
export const make = (rt, name, data = {}) => { const obj = new Obj(rt.cls(name)); Object.assign(obj.n, data); return obj }

// Tekst podany wprost albo jako R.string.nazwa.
export function textOf(rt, value) {
  if (typeof value !== 'number') return value === null ? '' : text(rt, value)
  const entry = app(rt).res.nameOf(value)
  if (entry?.type !== 'string') return fail(rt, 'Resources.NotFoundException', `String resource ID #0x${(value >>> 0).toString(16)}`)
  return app(rt).res.values.string.get(entry.name)
}
const resource = (rt, id, type, label) => { const entry = app(rt).res.nameOf(id); if (!entry || (entry.type !== type && !(type === 'drawable' && ['mipmap', 'color'].includes(entry.type)))) fail(rt, 'Resources.NotFoundException', `${label} resource ID #0x${(id >>> 0).toString(16)}`); return entry }
const drawableById = (rt, id) => { if (!id) return null; const entry = resource(rt, id, 'drawable', 'Drawable'); return drawableOf(app(rt).res, `@${entry.android ? 'android:' : ''}${entry.type}/${entry.name}`) }
const colorById = (rt, id) => { const entry = resource(rt, id, 'color', 'Color'); return app(rt).res.color(`@${entry.android ? 'android:' : ''}color/${entry.name}`) ?? 0 }
const wrapDrawable = (rt, drawable) => drawable ? make(rt, drawable.kind === 'color' ? 'ColorDrawable' : 'Drawable', { drawable }) : null
export const touch = (rt, view) => { const host = app(rt); if (host.fiber?.thread && host.fiber.thread !== 'main' && host.attached(view)) fail(rt, 'CalledFromWrongThreadException', 'Only the original thread that created a view hierarchy can touch its views.'); host.changed() }

// Właściwość przechowywana w stanie widoku.
const stored = (key, read = (value) => value, write = (value) => value) => ({ get: (rt, self) => read(self.n[key], rt), set: (rt, self, value) => { touch(rt, self); self.n[key] = write(value, rt, self) } })
const group = (entries) => { const get = {}; const set = {}; for (const [name, entry] of Object.entries(entries)) { if (entry.get) get[name] = entry.get; if (entry.set) set[name] = entry.set } return { get, set } }
const listener = (key) => (rt, self, [value]) => { self.n.on[key] = value ?? null; if (key === 'click') self.n.clickable = true; return UNIT }
const VISIBILITY = { visible: 0, invisible: 4, gone: 8 }
const visibilityName = (value) => Object.keys(VISIBILITY).find((name) => VISIBILITY[name] === value) || 'visible'
const viewInit = { make: { init: (rt, obj) => { initView(app(rt), obj) } } }
const lpObject = (rt, view) => { const parent = view.n.parent; const name = parent?.kinds.has('ConstraintLayout') ? 'ConstraintLayout.LayoutParams' : parent?.kinds.has('LinearLayout') ? 'LinearLayout.LayoutParams' : parent?.kinds.has('GridLayout') ? 'GridLayout.LayoutParams' : parent?.kinds.has('FrameLayout') ? 'FrameLayout.LayoutParams' : 'ViewGroup.MarginLayoutParams'; return Object.assign(make(rt, name), { n: { lp: view.n.lp, view } }) }
const sizeIn = (value) => value < 0 ? value : dp(value)
const sizeOut = (value) => value < 0 ? value : px(value)
const lpField = (key, read = (value) => value ?? 0, write = (value) => value) => ({ get: (rt, self) => read(self.n.lp[key], rt), set: (rt, self, value) => { self.n.lp[key] = write(value, rt); app(rt).changed() } })
const margin = (key) => lpField(key, (value) => px(value || 0), (value) => dp(value))
const cField = (key, real = false) => ({ get: (rt, self) => { const value = self.n.lp.c?.[key]; return real ? flt(value ?? 0.5) : value === 'parent' ? 0 : value ? app(rt).res.idOf('id', value) || self.n.lp.c[`${key}Id`] || -1 : -1 }, set: (rt, self, value) => { const c = self.n.lp.c ||= {}; if (real) c[key] = num(value); else c[key] = value === 0 ? 'parent' : value === -1 ? undefined : app(rt).res.nameOf(value)?.name || `#${value}`; app(rt).changed() } })

const statics = (entries) => ({ statics: entries })
const K = (name, entry) => { NATIVE[name] = { ...NATIVE[name], ...entry, call: { ...NATIVE[name]?.call, ...entry.call }, static: { ...NATIVE[name]?.static, ...entry.static }, statics: { ...NATIVE[name]?.statics, ...entry.statics } } }
const later = (fn) => Object.assign(fn, { get: true })

// --- android.view.View ---
K('View', {
  ...viewInit,
  statics: { VISIBLE: 0, INVISIBLE: 4, GONE: 8, TEXT_ALIGNMENT_CENTER: 4 },
  ...group({
    id: { get: (rt, self) => self.n.id || -1, set: (rt, self, value) => { self.n.id = value; self.n.idName = app(rt).res.nameOf(value)?.name || `#${value}` } },
    visibility: { get: (rt, self) => VISIBILITY[self.n.visibility], set: (rt, self, value) => { touch(rt, self); self.n.visibility = visibilityName(value) } },
    isEnabled: stored('enabled'), isClickable: stored('clickable', Boolean), isFocusable: stored('focusable', (value) => value ?? true), isSelected: stored('selected', Boolean), isActivated: stored('activated', Boolean),
    alpha: stored('alpha', flt, num), rotation: stored('rotation', flt, num), scaleX: stored('scaleX', flt, num), scaleY: stored('scaleY', flt, num), translationX: stored('tx', (value) => flt(value * DENSITY), dp), translationY: stored('ty', (value) => flt(value * DENSITY), dp), elevation: stored('elevation', (value) => flt(value * DENSITY), dp),
    tag: { get: (rt, self) => self.n.tag ?? null, set: (rt, self, value) => { self.n.tag = value } },
    background: { get: (rt, self) => wrapDrawable(rt, self.n.bg), set: (rt, self, value) => { touch(rt, self); self.n.bg = value?.n.drawable || null; self.n.bgSet = true } },
    backgroundTintList: { get: () => null, set: (rt, self, value) => { touch(rt, self); self.n.bgTint = value ? value.n.color : null } },
    contentDescription: stored('description', (value) => value ?? null, (value, rt) => value === null ? null : text(rt, value)),
    minimumHeight: stored('minH', px, dp),
    layoutParams: { get: lpObject, set: (rt, self, value) => { touch(rt, self); self.n.lp = value.n.lp; value.n.view = self } },
    context: { get: (rt, self) => self.n.context || app(rt).top?.obj || app(rt).context() }, resources: { get: (rt) => app(rt).resourcesObject() }, parent: { get: (rt, self) => self.n.parent },
    width: { get: (rt, self) => px(self.n.box?.w || 0) }, height: { get: (rt, self) => px(self.n.box?.h || 0) }, measuredWidth: { get: (rt, self) => px(self.n.box?.w || 0) }, measuredHeight: { get: (rt, self) => px(self.n.box?.h || 0) },
    x: { get: (rt, self) => flt((self.n.box?.x || 0) * DENSITY + self.n.tx * DENSITY) }, y: { get: (rt, self) => flt((self.n.box?.y || 0) * DENSITY + self.n.ty * DENSITY) },
    paddingLeft: { get: (rt, self) => px(self.n.pad[0]) }, paddingTop: { get: (rt, self) => px(self.n.pad[1]) }, paddingRight: { get: (rt, self) => px(self.n.pad[2]) }, paddingBottom: { get: (rt, self) => px(self.n.pad[3]) },
  }),
  call: {
    setOnClickListener: listener('click'), setOnLongClickListener: listener('longClick'), setOnFocusChangeListener: listener('focus'), setOnTouchListener: listener('touch'),
    setBackgroundColor: (rt, self, [color]) => { touch(rt, self); self.n.bg = { kind: 'color', color }; self.n.bgSet = true; return UNIT },
    setBackgroundResource: (rt, self, [id]) => { touch(rt, self); self.n.bg = drawableById(rt, id); self.n.bgSet = true; return UNIT },
    setPadding: (rt, self, values) => { touch(rt, self); self.n.pad = values.map(dp); return UNIT },
    *performClick(rt, self) { return yield* app(rt).click(self) },
    requestFocus: (rt, self) => { app(rt).focus(self); return true }, clearFocus: (rt, self) => { if (app(rt).focused === self) app(rt).focus(null); return UNIT }, hasFocus: (rt, self) => app(rt).focused === self,
    invalidate: (rt) => { app(rt).changed(); return UNIT }, requestLayout: (rt) => { app(rt).changed(); return UNIT },
    post: (rt, self, [action]) => { app(rt).postDelayed(action, 0); return true }, postDelayed: (rt, self, [action, delay]) => { app(rt).postDelayed(action, num(delay)); return true }, removeCallbacks: (rt, self, [action]) => { app(rt).removeCallbacks(action); return true },
    animate: (rt, self) => make(rt, 'ViewPropertyAnimator', { view: self, to: {}, duration: 300, delay: 0 }),
    setTag: (rt, self, [key, value]) => { (self.n.tags ||= {})[key] = value; return UNIT }, getTag: (rt, self, [key]) => self.n.tags?.[key] ?? null,
    findViewById: (rt, self, [id]) => findView(self, id),
    toString: (rt, self) => `${rt.javaName(self.cls)}{… ${self.n.idName ? `app:id/${self.n.idName}` : ''}}`,
  },
  static: { generateViewId: (rt) => app(rt).nextId(), *inflate(rt, [, id, root]) { return yield* inflateInto(rt, id, root, root !== null) } },
})
PROP.$methods = () => false
Object.assign(PROP, {
  isVisible: (rt, value) => isView(value) ? value.n.visibility === 'visible' : undefined, isGone: (rt, value) => isView(value) ? value.n.visibility === 'gone' : undefined, isInvisible: (rt, value) => isView(value) ? value.n.visibility === 'invisible' : undefined,
  children: (rt, value) => isView(value, 'ViewGroup') ? new KList([...value.n.children]) : undefined,
  lifecycleScope: (rt, value) => value instanceof Obj && value.cls.is(rt.cls('Activity')) ? value.n.scope ||= app(rt).scope() : undefined,
  viewModelScope: (rt, value) => value instanceof Obj && value.cls.is(rt.cls('ViewModel')) ? value.n.scope ||= app(rt).scope() : undefined,
  isActive: (rt, value) => value instanceof Obj && value.n.jobs ? !value.n.cancelled : undefined,
})
const EXTRA_SET = { isVisible: ['visible', 'gone'], isGone: ['gone', 'visible'], isInvisible: ['invisible', 'visible'] }
PROP.$set = (rt, self, name, value) => { if (!isView(self) || !EXTRA_SET[name]) return false; touch(rt, self); self.n.visibility = EXTRA_SET[name][value ? 0 : 1]; return true }
PROP.$has = (rt, self, name) => isView(self) && Boolean(EXTRA_SET[name])
K('ViewPropertyAnimator', { call: Object.fromEntries([['alpha', 'alpha'], ['rotation', 'rotation'], ['scaleX', 'scaleX'], ['scaleY', 'scaleY'], ['translationX', 'tx'], ['translationY', 'ty']].map(([name, key]) => [name, (rt, self, [value]) => { self.n.to[key] = key[0] === 't' ? dp(value) : num(value); app(rt).animate(self); return self }]).concat([['rotationBy', (rt, self, [value]) => { self.n.to.rotation = (self.n.view.n.rotation || 0) + num(value); app(rt).animate(self); return self }], ['setDuration', (rt, self, [value]) => { self.n.duration = num(value); return self }], ['setStartDelay', (rt, self, [value]) => { self.n.delay = num(value); return self }], ['withEndAction', (rt, self, [value]) => { self.n.end = value; return self }], ['start', (rt, self) => { app(rt).animate(self); return UNIT }]])) })
K('MotionEvent', { statics: { ACTION_DOWN: 0, ACTION_UP: 1, ACTION_MOVE: 2 }, get: { action: (rt, self) => self.n.action, x: (rt, self) => flt(self.n.x), y: (rt, self) => flt(self.n.y) } })
K('Gravity', statics({ CENTER: 17, CENTER_HORIZONTAL: 1, CENTER_VERTICAL: 16, TOP: 48, BOTTOM: 80, START: 8388611, END: 8388613, LEFT: 3, RIGHT: 5, FILL: 119 }))
K('KeyEvent', statics({ KEYCODE_ENTER: 66 }))
K('EditorInfo', statics({ IME_ACTION_DONE: 6, IME_ACTION_NEXT: 5, IME_ACTION_SEARCH: 3, IME_ACTION_GO: 2, IME_ACTION_SEND: 4 }))
K('InputMethodManager', { call: { hideSoftInputFromWindow: (rt) => { app(rt).focus(null); return true } } })
K('InputType', statics({ TYPE_CLASS_TEXT: 1, TYPE_CLASS_NUMBER: 2, TYPE_CLASS_PHONE: 3, TYPE_NUMBER_FLAG_DECIMAL: 8192, TYPE_NUMBER_FLAG_SIGNED: 4096, TYPE_TEXT_VARIATION_PASSWORD: 128, TYPE_TEXT_VARIATION_VISIBLE_PASSWORD: 144, TYPE_TEXT_VARIATION_EMAIL_ADDRESS: 32, TYPE_TEXT_FLAG_MULTI_LINE: 131072 }))
K('TextUtils', { static: { isEmpty: (rt, [value]) => value === null || text(rt, value) === '', join: (rt, [separator, list]) => rt.listOf(list).map((value) => rt.str(value)).join(text(rt, separator)) } })

// --- grupy i parametry układu ---
export function* inflateInto(rt, id, root, attachTo) {
  const entry = resource(rt, id, 'layout', 'Layout')
  const view = yield* app(rt).inflateLayout(entry.name, entry.android, root)
  if (root && attachTo) { attach(root, view); app(rt).changed(); return root }
  if (!root) view.n.lp = { w: view.kinds.has('ViewGroup') ? MATCH : WRAP, h: WRAP }
  return view
}
K('ViewGroup', { ...viewInit, get: { childCount: (rt, self) => self.n.children.length }, call: {
  addView: (rt, self, [child, extra]) => { touch(rt, self); if (child.n.parent) fail(rt, 'IllegalStateException', 'The specified child already has a parent. You must call removeView() on the child\'s parent first.'); if (self.kinds.has('ScrollView') && self.n.children.length) fail(rt, 'IllegalStateException', 'ScrollView can host only one direct child'); if (extra instanceof Obj) child.n.lp = extra.n.lp; else if (self.n.orientation === 'vertical' && child.n.lp.w === WRAP && !child.n.lp.touched) child.n.lp.w = MATCH; attach(self, child, typeof extra === 'number' ? extra : -1); return UNIT },
  removeView: (rt, self, [child]) => { touch(rt, self); if (child.n.parent === self) detach(child); return UNIT }, removeViewAt: (rt, self, [index]) => { touch(rt, self); const child = self.n.children[index]; if (child) detach(child); return UNIT }, removeAllViews: (rt, self) => { touch(rt, self); [...self.n.children].forEach(detach); return UNIT },
  getChildAt: (rt, self, [index]) => self.n.children[index] ?? null, indexOfChild: (rt, self, [child]) => self.n.children.indexOf(child),
} })
const lpInit = { make: { init: (rt, obj, [w, h, extra], cls) => { obj.n.lp = { w: sizeIn(w ?? WRAP), h: sizeIn(h ?? WRAP), touched: true }; if (extra !== undefined) { if (extra instanceof Dbl) obj.n.lp.weight = num(extra); else obj.n.lp.gravity = extra } } } }
K('ViewGroup.LayoutParams', { ...lpInit, statics: { MATCH_PARENT: -1, WRAP_CONTENT: -2 }, ...group({ width: lpField('w', sizeOut, sizeIn), height: lpField('h', sizeOut, sizeIn) }) })
K('ViewGroup.MarginLayoutParams', { ...lpInit, ...group({ leftMargin: margin('ml'), topMargin: margin('mt'), rightMargin: margin('mr'), bottomMargin: margin('mb'), marginStart: margin('ml'), marginEnd: margin('mr') }), call: { setMargins: (rt, self, [l, t, r, b]) => { Object.assign(self.n.lp, { ml: dp(l), mt: dp(t), mr: dp(r), mb: dp(b) }); app(rt).changed(); return UNIT } } })
K('LinearLayout.LayoutParams', { ...lpInit, statics: { MATCH_PARENT: -1, WRAP_CONTENT: -2 }, ...group({ weight: lpField('weight', (value) => flt(value || 0), num), gravity: lpField('gravity') }) })
const cellSpec = (axis) => ({ get: (rt, self) => make(rt, 'GridLayout.Spec', { start: self.n.lp[axis], size: self.n.lp[`${axis}Span`] || 1, weight: self.n.lp[`${axis}Weight`] || 0 }), set: (rt, self, { n }) => { Object.assign(self.n.lp, { [axis]: n.start < 0 ? undefined : n.start, [`${axis}Span`]: n.size, [`${axis}Weight`]: n.weight }); app(rt).changed() } })
K('GridLayout.LayoutParams', { make: { init: (rt, obj, [rows, columns], cls) => { lpInit.make.init(rt, obj, [], cls); if (rows) { cellSpec('row').set(rt, obj, rows); cellSpec('column').set(rt, obj, columns) } } }, statics: { MATCH_PARENT: -1, WRAP_CONTENT: -2 }, ...group({ rowSpec: cellSpec('row'), columnSpec: cellSpec('column') }) })
K('GridLayout', { statics: { UNDEFINED: -2147483648 }, static: { spec: (rt, [start, second, third]) => make(rt, 'GridLayout.Spec', { start, size: typeof second === 'number' ? second : 1, weight: num(third ?? (second instanceof Dbl ? second : 0)) }) } })
K('FrameLayout.LayoutParams', { ...lpInit, statics: { MATCH_PARENT: -1, WRAP_CONTENT: -2 }, ...group({ gravity: lpField('gravity') }) })
K('ConstraintLayout.LayoutParams', { ...lpInit, statics: { PARENT_ID: 0, UNSET: -1, MATCH_PARENT: -1, WRAP_CONTENT: -2 }, ...group({ startToStart: cField('startToStart'), startToEnd: cField('startToEnd'), endToEnd: cField('endToEnd'), endToStart: cField('endToStart'), topToTop: cField('topToTop'), topToBottom: cField('topToBottom'), bottomToBottom: cField('bottomToBottom'), bottomToTop: cField('bottomToTop'), horizontalBias: cField('hBias', true), verticalBias: cField('vBias', true) }) })
K('LinearLayout', { ...viewInit, statics: { HORIZONTAL: 0, VERTICAL: 1 }, ...group({ orientation: stored('orientation', (value) => value === 'vertical' ? 1 : 0, (value) => value === 1 ? 'vertical' : 'horizontal'), gravity: stored('gravity') }) })
K('GridLayout', { ...viewInit, ...group({ columnCount: stored('columns', (value) => value ?? 0), rowCount: stored('rows', (value) => value ?? 0) }) })
K('LayoutInflater', { static: { from: (rt, [context]) => make(rt, 'LayoutInflater', { context }) }, call: { *inflate(rt, self, [id, root, attachTo]) { return yield* inflateInto(rt, id, root, attachTo ?? root !== null) } } })

// --- TextView i pochodne ---
const editable = (rt, view) => { const obj = make(rt, 'Editable', { view }); return obj }
K('Editable', { make: {}, get: { length: (rt, self) => value(self).length }, call: { toString: (rt, self) => value(self), clear: (rt, self) => { if (self.n.view) app(rt).setText(self.n.view, ''); else self.n.text = ''; return UNIT }, append: (rt, self, [part]) => { if (self.n.view) app(rt).setText(self.n.view, value(self) + text(rt, part)); else self.n.text += text(rt, part); return self }, get: (rt, self, [index]) => rt.getIndex(value(self), [index]) }, eq: (rt, a, b) => a === b })
function value(self) { return self.n.view ? self.n.view.n.text : self.n.text ?? '' }
// Editable i inne obiekty tekstowe korzystają z tych samych rozszerzeń co String.
export const isTextObject = (obj) => obj instanceof Obj && obj.cls.name === 'Editable'
export const plainText = value
K('Editable.Factory', { static: { getInstance: (rt) => make(rt, 'Editable.Factory') }, call: { newEditable: (rt, self, [source]) => make(rt, 'Editable', { text: text(rt, source) }) } })
const setText = (rt, self, [next]) => { touch(rt, self); const own = textOf(rt, next === undefined ? null : next); const run = app(rt).setText(self, own); return run || UNIT }
K('TextView', {
  ...viewInit,
  ...group({
    text: { get: (rt, self) => self.n.text, set: (rt, self, next) => setText(rt, self, [next]) }, hint: { get: (rt, self) => self.n.hint, set: (rt, self, next) => { touch(rt, self); self.n.hint = next === null ? null : textOf(rt, next) } },
    textSize: stored('textSize', (value) => flt(value * DENSITY), num), gravity: stored('gravity', (value) => value || 0, (next) => next & 112 ? next : next | 48), inputType: stored('inputType', (value) => value || 0, (next, rt, self) => { self.n.singleLine = !(next & 0x20000); return next }), maxLines: stored('maxLines', (value) => value ?? 2147483647), minLines: stored('minLines', (value) => value ?? 1), error: stored('error', (value) => value ?? null, (next, rt) => next === null ? null : text(rt, next)),
    typeface: { get: () => null, set: (rt, self, next) => { touch(rt, self); Object.assign(self.n, { bold: next?.n.style === 1 || next?.n.style === 3, italic: next?.n.style === 2 || next?.n.style === 3, mono: next?.n.family === 'mono', serif: next?.n.family === 'serif' }) } },
    paintFlags: stored('paint', (value) => value || 0), isAllCaps: stored('caps', Boolean), textAlignment: { get: () => 1, set: (rt, self, next) => { touch(rt, self); if (next === 4) self.n.gravity = (self.n.gravity & ~(7 | 8388608)) | 1 } },
    currentTextColor: { get: (rt, self) => self.n.textColor ?? 0 }, lineCount: { get: (rt, self) => self.n.textBlock?.lines || 1 },
  }),
  call: {
    setText, getText: (rt, self) => self.n.text, setHint: (rt, self, [id]) => { touch(rt, self); self.n.hint = textOf(rt, id); return UNIT },
    setTextColor: (rt, self, [color]) => { touch(rt, self); self.n.textColor = color; self.n.textColorSet = true; return UNIT }, setHintTextColor: (rt, self, [color]) => { touch(rt, self); self.n.hintColor = color; return UNIT },
    setTextSize: (rt, self, [unit, size]) => { touch(rt, self); if (size === undefined) self.n.textSize = num(unit); else self.n.textSize = unit === 0 ? dp(size) : num(size); return UNIT },
    setTypeface: (rt, self, [, style]) => { touch(rt, self); self.n.bold = (style & 1) > 0; self.n.italic = (style & 2) > 0; return UNIT },
    setLines: (rt, self, [lines]) => { touch(rt, self); self.n.minLines = self.n.maxLines = lines; return UNIT }, setSingleLine: (rt, self, [single]) => { touch(rt, self); self.n.singleLine = single; return UNIT },
    append: (rt, self, [part]) => setText(rt, self, [self.n.text + text(rt, part)]), length: (rt, self) => self.n.text.length,
    setCompoundDrawablesWithIntrinsicBounds: (rt, self, ids) => { touch(rt, self); self.n.compound = {}; ids.forEach((id, index) => { if (id) self.n.compound[['left', 'top', 'right', 'bottom'][index]] = { drawable: drawableById(rt, id), w: 24, h: 24 } }); return UNIT },
    addTextChangedListener: (rt, self, [watcher]) => { (self.n.watchers ||= []).push(watcher); return UNIT }, removeTextChangedListener: (rt, self, [watcher]) => { self.n.watchers = (self.n.watchers || []).filter((entry) => entry !== watcher); return UNIT }, setOnEditorActionListener: listener('editor'),
  },
})
K('EditText', { ...viewInit, get: { text: editable }, set: { text: (rt, self, next) => setText(rt, self, [next === null ? null : text(rt, next)]) }, call: { getText: editable, setSelection: (rt, self, [index]) => { if (index > self.n.text.length || index < 0) fail(rt, 'IndexOutOfBoundsException', `setSpan (${index} ... ${index}) ends beyond length ${self.n.text.length}`); self.n.caret = index; return UNIT }, selectAll: () => UNIT } })
K('AutoCompleteTextView', { ...viewInit, ...group({ threshold: stored('threshold', (value) => value ?? 2) }), call: { setAdapter: (rt, self, [adapter]) => { self.n.adapter = adapter; return UNIT }, setOnItemClickListener: listener('itemClick') } })
K('CompoundButton', { ...viewInit, get: { isChecked: (rt, self) => Boolean(self.n.checked) }, set: { isChecked: (rt, self, next) => { touch(rt, self); return app(rt).setChecked(self, next, false) } }, call: { *toggle(rt, self) { touch(rt, self); yield* app(rt).setChecked(self, !self.n.checked, false); return UNIT }, setOnCheckedChangeListener: listener('checked') } })
K('ToggleButton', { ...viewInit, ...group({ textOn: stored('textOn'), textOff: stored('textOff') }) })
K('RadioGroup', { ...viewInit, get: { checkedRadioButtonId: (rt, self) => app(rt).radios(self).find((entry) => entry.n.checked)?.n.id ?? -1 }, call: { *check(rt, self, [id]) { const target = app(rt).radios(self).find((entry) => entry.n.id === id); if (target) yield* app(rt).setChecked(target, true, false); return UNIT }, *clearCheck(rt, self) { for (const entry of app(rt).radios(self)) entry.n.checked = false; touch(rt, self); if (self.n.on.checked) yield* rt.listener(self.n.on.checked, 'onCheckedChanged', [self, -1]); return UNIT }, setOnCheckedChangeListener: listener('checked') } })
for (const name of ['Button', 'CheckBox', 'RadioButton', 'Switch', 'SwitchCompat', 'SwitchMaterial', 'MaterialSwitch', 'AppCompatButton', 'MaterialButton', 'TextInputEditText', 'ImageButton', 'FloatingActionButton', 'FrameLayout', 'RelativeLayout', 'TableLayout', 'TableRow', 'HorizontalScrollView', 'ConstraintLayout', 'Guideline', 'Barrier', 'Group', 'Space', 'MaterialToolbar', 'GridView', 'AppBarLayout', 'MaterialCheckBox', 'MaterialRadioButton', 'CoordinatorLayout', 'NestedScrollView']) K(name, viewInit)
const SCALES = ['MATRIX', 'FIT_XY', 'FIT_START', 'FIT_CENTER', 'FIT_END', 'CENTER', 'CENTER_CROP', 'CENTER_INSIDE']
K('ImageView', { ...viewInit, ...group({ scaleType: { get: (rt, self) => rt.staticMember(rt.cls('ImageView.ScaleType'), self.n.scaleType), set: (rt, self, next) => { touch(rt, self); self.n.scaleType = SCALES.includes(next.n.name) ? next.n.name : 'FIT_CENTER' } }, imageAlpha: stored('imageAlpha', (value) => value ?? 255), drawable: { get: (rt, self) => wrapDrawable(rt, self.n.src) } }), call: { setImageResource: (rt, self, [id]) => { touch(rt, self); setImage(self.n, drawableById(rt, id)); self.n.srcId = id; return UNIT }, setImageDrawable: (rt, self, [drawable]) => { touch(rt, self); setImage(self.n, drawable?.n.drawable || null); return UNIT }, setColorFilter: (rt, self, [color]) => { touch(rt, self); self.n.iconTint = color; return UNIT }, clearColorFilter: (rt, self) => { touch(rt, self); self.n.iconTint = null; return UNIT } } })
const limited = (self, value) => Math.max(self.n.min, Math.min(self.n.max, value))
K('ProgressBar', { ...viewInit, ...group({ progress: { get: (rt, self) => self.n.progress, set: (rt, self, next) => { touch(rt, self); return app(rt).setProgress(self, limited(self, next), false) } }, max: stored('max'), min: stored('min'), isIndeterminate: stored('indeterminate') }), call: { *incrementProgressBy(rt, self, [diff]) { touch(rt, self); yield* app(rt).setProgress(self, limited(self, self.n.progress + diff), false); return UNIT }, *setProgress(rt, self, [next]) { touch(rt, self); yield* app(rt).setProgress(self, limited(self, next), false); return UNIT } } })
K('SeekBar', { ...viewInit, call: { setOnSeekBarChangeListener: listener('seek') } })
K('RatingBar', { ...viewInit, ...group({ rating: { get: (rt, self) => flt(self.n.rating), set: (rt, self, next) => { touch(rt, self); return app(rt).setRating(self, num(next), false) } }, numStars: stored('stars'), stepSize: stored('step', flt, num) }), call: { setOnRatingBarChangeListener: listener('rating') } })
K('Slider', { ...viewInit, ...group({ value: stored('value', flt, num), valueFrom: stored('from', flt, num), valueTo: stored('to', flt, num), stepSize: stored('step', flt, num) }), call: { addOnChangeListener: listener('slide') } })
K('NumberPicker', { ...viewInit, ...group({ value: stored('value', undefined, (next, rt, self) => Math.max(self.n.from, Math.min(self.n.to, next))), minValue: stored('from', undefined, (next, rt, self) => { self.n.value = Math.max(next, self.n.value); return next }), maxValue: stored('to', undefined, (next, rt, self) => { self.n.value = Math.min(next, self.n.value); return next }), wrapSelectorWheel: stored('wrap') }), call: { setOnValueChangedListener: listener('value') } })
K('DatePicker', { ...viewInit, ...group({ year: { get: (rt, self) => self.n.date[0] }, month: { get: (rt, self) => self.n.date[1] }, dayOfMonth: { get: (rt, self) => self.n.date[2] }, minDate: stored('minDate', (value) => value ?? 0n), maxDate: stored('maxDate', (value) => value ?? 0n) }) })
K('TimePicker', { ...viewInit, ...group({ hour: { get: (rt, self) => self.n.time[0], set: (rt, self, next) => { self.n.time[0] = next; app(rt).changed() } }, minute: { get: (rt, self) => self.n.time[1], set: (rt, self, next) => { self.n.time[1] = next; app(rt).changed() } } }), call: { setIs24HourView: (rt, self, [next]) => { self.n.is24 = next; app(rt).changed(); return UNIT } } })
K('Chronometer', { ...viewInit, ...group({ base: stored('baseTime', (value) => BigInt(Math.floor(value)), (next, rt, self) => { app(rt).tickChronometer(self, num(next)); return num(next) }) }), call: { start: (rt, self) => { app(rt).startChronometer(self); return UNIT }, stop: (rt, self) => { self.n.running = false; return UNIT } } })
K('ScrollView', { ...viewInit, call: { smoothScrollTo: (rt, self, [, y]) => { self.n.scrollTo = dp(y); app(rt).changed(); return UNIT }, fullScroll: (rt, self, [direction]) => { self.n.scrollTo = direction === 33 ? 0 : 1e6; app(rt).changed(); return true } } })
K('CardView', { ...viewInit, ...group({ radius: stored('radius', (value) => flt(value * DENSITY), dp), cardElevation: stored('elevation', (value) => flt(value * DENSITY), dp) }), call: { setCardBackgroundColor: (rt, self, [color]) => { touch(rt, self); self.n.card = color; return UNIT } } })
K('MaterialCardView', { ...viewInit, ...group({ strokeWidth: stored('strokeWidth', (value) => px(value || 0), dp), strokeColor: stored('strokeColor', (value) => value || 0) }) })
K('TextInputLayout', { ...viewInit, ...group({ error: stored('error', (value) => value ?? null, (next, rt) => next === null ? null : text(rt, next) || null), hint: stored('hint', (value) => value ?? null, (next, rt) => next === null ? null : text(rt, next)), helperText: stored('helperText', (value) => value ?? null, (next, rt) => next === null ? null : text(rt, next)), isErrorEnabled: stored('errorOn', Boolean, (next, rt, self) => { if (!next) self.n.error = null; return next }), editText: { get: (rt, self) => self.n.children.find((child) => child.kinds.has('EditText')) || null } }) })
K('Toolbar', { ...viewInit, ...group({ title: stored('title', undefined, (next, rt) => next === null ? '' : textOf(rt, next)), subtitle: stored('subtitle', undefined, (next, rt) => next === null ? '' : textOf(rt, next)) }), call: { setTitleTextColor: (rt, self, [color]) => { self.n.titleColor = color; app(rt).changed(); return UNIT }, setNavigationOnClickListener: listener('nav'), setNavigationIcon: (rt, self, [id]) => { self.n.navIcon = drawableById(rt, id); app(rt).changed(); return UNIT }, inflateMenu: (rt, self, [id]) => { self.n.menu ||= makeMenu(rt); inflateMenu(rt, id, self.n.menu); return UNIT }, setOnMenuItemClickListener: listener('menuItem') } })
K('SearchView', { ...viewInit, ...group({ query: { get: (rt, self) => self.n.query }, queryHint: stored('queryHint', (value) => value ?? null, (next, rt) => text(rt, next)) }), call: { *setQuery(rt, self, [query, submit]) { self.n.query = text(rt, query); app(rt).changed(); if (self.n.on.query) { yield* rt.listener(self.n.on.query, 'onQueryTextChange', [self.n.query]); if (submit) yield* rt.listener(self.n.on.query, 'onQueryTextSubmit', [self.n.query]) } return UNIT }, setOnQueryTextListener: listener('query') } })

// --- listy i adaptery ---
const setAdapter = (rt, self, adapter) => { touch(rt, self); self.n.adapter = adapter; self.n.dirty = true; if (adapter) (adapter.n.views ||= new Set()).add(self); if (self.kinds.has('Spinner')) { self.n.selected = 0; self.n.pendingSelect = true } else self.n.selected = -1 }
K('AdapterView', { ...viewInit, ...group({ onItemClickListener: { get: (rt, self) => self.n.on.itemClick ?? null, set: (rt, self, next) => { self.n.on.itemClick = next } }, onItemLongClickListener: { get: (rt, self) => self.n.on.itemLong ?? null, set: (rt, self, next) => { self.n.on.itemLong = next } }, onItemSelectedListener: { get: (rt, self) => self.n.on.itemSelected ?? null, set: (rt, self, next) => { self.n.on.itemSelected = next; self.n.pendingSelect = true } }, selectedItem: { get: (rt, self) => self.n.selected < 0 ? null : app(rt).itemAt(self, self.n.selected) }, selectedItemPosition: { get: (rt, self) => self.n.selected }, selectedItemId: { get: (rt, self) => BigInt(self.n.selected) }, count: { get: (rt, self) => app(rt).countOf(self) } }), statics: { INVALID_POSITION: -1 }, call: { getItemAtPosition: (rt, self, [position]) => app(rt).itemAt(self, position), setSelection: (rt, self, [position]) => { touch(rt, self); if (self.kinds.has('Spinner') && self.n.selected !== position) { self.n.selected = position; self.n.dirty = true; self.n.pendingSelect = true } else self.n.selected = position; return UNIT }, setOnItemClickListener: listener('itemClick'), setOnItemLongClickListener: listener('itemLong'), setOnItemSelectedListener: (rt, self, [next]) => { self.n.on.itemSelected = next; self.n.pendingSelect = true; return UNIT } } })
K('AdapterView.AdapterContextMenuInfo', { get: { position: (rt, self) => self.n.position, id: (rt, self) => BigInt(self.n.position) } })
const CHOICES = ['none', 'singleChoice', 'multipleChoice']
K('ListView', { ...viewInit, ...group({ adapter: { get: (rt, self) => self.n.adapter, set: setAdapter }, choiceMode: stored('choice', (value) => Math.max(0, CHOICES.indexOf(value)), (next) => CHOICES[next]), checkedItemPosition: { get: (rt, self) => [...self.n.checkedRows][0] ?? -1 } }), statics: { CHOICE_MODE_NONE: 0, CHOICE_MODE_SINGLE: 1, CHOICE_MODE_MULTIPLE: 2 }, call: { setItemChecked: (rt, self, [position, on]) => { if (self.n.choice !== 'multipleChoice') self.n.checkedRows.clear(); if (on) self.n.checkedRows.add(position); else self.n.checkedRows.delete(position); touch(rt, self); return UNIT }, isItemChecked: (rt, self, [position]) => self.n.checkedRows.has(position) } })
K('GridView', { ...viewInit, ...group({ numColumns: stored('columns', (value) => value ?? 1) }) })
K('Spinner', { ...viewInit, ...group({ adapter: { get: (rt, self) => self.n.adapter, set: setAdapter }, prompt: stored('prompt', (value) => value ?? null, (next, rt) => text(rt, next)) }) })
const refresh = (rt, self) => { for (const view of self.n.views || []) { view.n.dirty = true; if (app(rt).fiber?.thread && app(rt).fiber.thread !== 'main') touch(rt, view) } app(rt).changed(); return UNIT }
K('BaseAdapter', { call: { notifyDataSetChanged: refresh, getItemId: (rt, self, [position]) => BigInt(position), getItem: () => null } })
K('ArrayAdapter', {
  make: { init: (rt, obj, values) => { const [context, resourceId, ...rest] = values; const list = rest.find((entry) => entry instanceof KList || entry instanceof KArray); Object.assign(obj.n, { context, resource: resourceId, textId: rest.find((entry) => typeof entry === 'number'), items: list || new KList([], true), drop: resourceId }) } },
  get: { context: (rt, self) => self.n.context, count: (rt, self) => self.n.items.a.length },
  call: {
    getCount: (rt, self) => self.n.items.a.length, getItem: (rt, self, [position]) => rt.getIndex(self.n.items, [position]), getPosition: (rt, self, [item]) => self.n.items.a.findIndex((entry) => rt.eq(entry, item)),
    *getView(rt, self, [position, convert, parent]) { const view = convert || (yield* inflateInto(rt, self.n.resource, parent, false)); const label = self.n.textId ? findView(view, self.n.textId) : view.kinds.has('TextView') ? view : findView(view, 0x01020014); if (!label?.kinds.has('TextView')) fail(rt, 'IllegalStateException', 'ArrayAdapter requires the resource ID to be a TextView'); label.n.text = rt.str(yield* rt.callMethod(self, 'getItem', { pos: [position], named: null })); return view },
    add: (rt, self, [item]) => { edit(rt, self).push(item); return refresh(rt, self) }, addAll: (rt, self, [items]) => { const given = Array.isArray(items) && items.length === 1 && items[0] instanceof KList ? items[0] : items; edit(rt, self).push(...Array.isArray(given) ? given : rt.listOf(given)); return refresh(rt, self) }, insert: (rt, self, [item, index]) => { edit(rt, self).splice(index, 0, item); return refresh(rt, self) }, remove: (rt, self, [item]) => { const list = edit(rt, self); const index = list.findIndex((entry) => rt.eq(entry, item)); if (index !== -1) list.splice(index, 1); return refresh(rt, self) }, clear: (rt, self) => { edit(rt, self).length = 0; return refresh(rt, self) },
    setDropDownViewResource: (rt, self, [id]) => { self.n.drop = id; return UNIT },
  },
  static: { createFromResource: (rt, [context, id, layout]) => make(rt, 'ArrayAdapter', { context, resource: layout, drop: layout, items: new KList(resource(rt, id, 'array', 'Array') && [...app(rt).res.values.array.get(app(rt).res.nameOf(id).name)]) }) },
})
// Lista z listOf() jest tylko do odczytu, więc dodanie elementu przez adapter kończy się wyjątkiem.
const edit = (rt, self) => { if (!(self.n.items instanceof KList) || !self.n.items.mutable) fail(rt, 'UnsupportedOperationException', null); return self.n.items.a }
K('RecyclerView', { ...viewInit, ...group({ adapter: { get: (rt, self) => self.n.adapter, set: setAdapter }, layoutManager: { get: (rt, self) => self.n.manager ?? null, set: (rt, self, next) => { touch(rt, self); self.n.manager = next; self.n.columns = next?.n.spans || 1; self.n.horizontalList = next?.n.orientation === 0; self.n.dirty = true } } }), statics: { VERTICAL: 1, HORIZONTAL: 0, NO_POSITION: -1 }, call: { setHasFixedSize: () => UNIT, addItemDecoration: (rt, self) => { self.n.divider = 1; app(rt).changed(); return UNIT }, scrollToPosition: (rt, self, [position]) => { self.n.scrollRow = position; app(rt).changed(); return UNIT }, smoothScrollToPosition: (rt, self, [position]) => { self.n.scrollRow = position; app(rt).changed(); return UNIT } } })
const notify = Object.fromEntries(['notifyDataSetChanged', 'notifyItemInserted', 'notifyItemRemoved', 'notifyItemChanged', 'notifyItemRangeChanged', 'notifyItemMoved'].map((name) => [name, refresh]))
K('RecyclerView.Adapter', { call: { ...notify, getItemViewType: () => 0 } })
K('RecyclerView.ViewHolder', { make: { init: (rt, obj, [view]) => { if (view === null || view === undefined) fail(rt, 'IllegalArgumentException', 'itemView may not be null'); obj.n.itemView = view; obj.n.position = -1 } }, get: { itemView: (rt, self) => self.n.itemView, adapterPosition: (rt, self) => self.n.position, bindingAdapterPosition: (rt, self) => self.n.position, layoutPosition: (rt, self) => self.n.position } })
K('LinearLayoutManager', { make: { init: (rt, obj, [, orientation = 1]) => { Object.assign(obj.n, { orientation, spans: 1 }) } }, statics: { VERTICAL: 1, HORIZONTAL: 0 }, ...group({ orientation: { get: (rt, self) => self.n.orientation, set: (rt, self, next) => { self.n.orientation = next } } }) })
K('GridLayoutManager', { make: { init: (rt, obj, [, spans]) => { Object.assign(obj.n, { orientation: 1, spans }) } }, ...group({ spanCount: { get: (rt, self) => self.n.spans, set: (rt, self, next) => { self.n.spans = next } } }) })
K('DividerItemDecoration', { statics: { VERTICAL: 1, HORIZONTAL: 0 } })

// --- kontekst, zasoby i preferencje ---
const context = {
  getString: (rt, self, [id, args]) => { const own = textOf(rt, id); return args?.length ? formatText(rt, own, args) : own },
  getColor: (rt, self, [id]) => colorById(rt, id), getDrawable: (rt, self, [id]) => wrapDrawable(rt, drawableById(rt, id)),
  getSharedPreferences: (rt, self, [name]) => make(rt, 'SharedPreferences', { store: app(rt).preferences(name) }),
  startActivity: (rt, self, [intent]) => { app(rt).startActivity(intent, null); return UNIT },
  getSystemService: (rt, self, [name]) => { const key = name instanceof ClassRef ? name.cls.name : name; return key === 'input_method' || key === 'InputMethodManager' ? make(rt, 'InputMethodManager') : key === 'layout_inflater' || key === 'LayoutInflater' ? make(rt, 'LayoutInflater') : make(rt, 'Vibrator') },
  openFileOutput: (rt, self, [name, mode]) => make(rt, 'FileOutputStream', { name, append: mode === 32768 }), openFileInput: (rt, self, [name]) => { if (!app(rt).internalFiles().has(name)) fail(rt, 'FileNotFoundException', `/data/user/0/${app(rt).packageName}/files/${name}: open failed: ENOENT (No such file or directory)`); return make(rt, 'FileInputStream', { name }) },
  deleteFile: (rt, self, [name]) => app(rt).deleteInternal(name), fileList: (rt) => new KArray([...app(rt).internalFiles().keys()]),
}
K('Context', { statics: { MODE_PRIVATE: 0, MODE_APPEND: 32768, VIBRATOR_SERVICE: 'vibrator', INPUT_METHOD_SERVICE: 'input_method', LAYOUT_INFLATER_SERVICE: 'layout_inflater' }, get: { resources: (rt) => app(rt).resourcesObject(), packageName: (rt) => app(rt).packageName, applicationContext: (rt) => app(rt).context(), assets: () => null }, call: context })
K('FileOutputStream', { call: { write: (rt, self, [bytes]) => { const own = new TextDecoder().decode(new Uint8Array(bytes.a.map((byte) => byte & 255))); const files = app(rt).internalFiles(); app(rt).writeInternal(self.n.name, (self.n.append || self.n.started ? files.get(self.n.name) || '' : '') + own); self.n.started = true; return UNIT }, close: () => UNIT } })
K('FileInputStream', { call: { bufferedReader: (rt, self) => make(rt, 'BufferedReader', { text: app(rt).internalFiles().get(self.n.name), at: 0 }), close: () => UNIT } })
K('BufferedReader', { call: { readText: (rt, self) => self.n.text, readLines: (rt, self) => new KList(self.n.text.replace(/\n$/, '').split('\n')), readLine: (rt, self) => { const rows = self.n.text.replace(/\n$/, '').split('\n'); return rows[self.n.at++] ?? null }, close: () => UNIT } })
K('Vibrator', { call: { vibrate: () => UNIT } })
const quantity = (locale, count) => new Intl.PluralRules(locale).select(count)
K('Resources', { get: { displayMetrics: (rt) => { const { width, height } = app(rt).device; return Object.assign(make(rt, 'DisplayMetrics'), { f: { density: flt(DENSITY), widthPixels: px(width), heightPixels: px(height) } }) }, configuration: (rt) => Object.assign(make(rt, 'Configuration'), { f: { orientation: app(rt).device.width > app(rt).device.height ? 2 : 1 } }) }, call: {
  getString: (rt, self, [id]) => textOf(rt, id), getStringArray: (rt, self, [id]) => new KArray([...app(rt).res.values.array.get(resource(rt, id, 'array', 'String array').name)]), getIntArray: (rt, self, [id]) => new KArray(app(rt).res.values.array.get(resource(rt, id, 'array', 'Int array').name).map(Number), 'IntArray'),
  getColor: (rt, self, [id]) => colorById(rt, id), getDimension: (rt, self, [id]) => flt(app(rt).res.dimen(`@dimen/${resource(rt, id, 'dimen', 'Dimension').name}`) * DENSITY), getInteger: (rt, self, [id]) => Number(app(rt).res.values.integer.get(resource(rt, id, 'integer', 'Integer').name)), getBoolean: (rt, self, [id]) => app(rt).res.values.bool.get(resource(rt, id, 'bool', 'Boolean').name) === 'true',
  getQuantityString: (rt, self, [id, count, args]) => { const own = app(rt).res.values.plurals.get(resource(rt, id, 'plurals', 'Plural').name); return formatText(rt, own[quantity(app(rt).locale, count)] ?? own.other ?? '', args || []) }, getIdentifier: (rt, self, [name, type]) => app(rt).res.idOf(type, name) ?? 0,
} })
K('Configuration', statics({ ORIENTATION_PORTRAIT: 1, ORIENTATION_LANDSCAPE: 2 }))
K('ContextCompat', { static: { getColor: (rt, [, id]) => colorById(rt, id), getDrawable: (rt, [, id]) => wrapDrawable(rt, drawableById(rt, id)), getString: (rt, [, id]) => textOf(rt, id) } })
const prefGet = (convert = (value) => value) => (rt, self, [key, fallback]) => { const { store } = self.n; if (!store.has(key)) return convert(fallback, rt); const own = store.get(key); if (fallback !== null && own !== null && rt.typeName(own) !== rt.typeName(convert(fallback, rt))) fail(rt, 'ClassCastException', `${rt.javaName(rt.clsOf(own))} cannot be cast to ${rt.javaName(rt.clsOf(convert(fallback, rt)))}`); return own }
const prefPut = (convert = (value) => value) => (rt, self, [key, value]) => { self.n.changes.push([key, convert(value)]); return self }
K('SharedPreferences', { get: { all: (rt, self) => rt.map([...self.n.store]) }, call: { getString: prefGet(), getInt: prefGet(), getLong: prefGet((value) => BigInt(num(value))), getFloat: prefGet((value) => flt(num(value))), getBoolean: prefGet(), getStringSet: prefGet(), contains: (rt, self, [key]) => self.n.store.has(key), *edit(rt, self, args) { const editor = make(rt, 'SharedPreferences.Editor', { store: self.n.store, changes: [] }); const action = args.find((entry) => entry instanceof KFun); if (!action) return editor; yield* rt.call(action, [], editor); commit(rt, editor); return UNIT } } })
const commit = (rt, self) => { for (const [key, value] of self.n.changes) if (key === null) self.n.store.clear(); else if (value === undefined || value === null) self.n.store.delete(key); else self.n.store.set(key, value); self.n.changes = []; app(rt).savePreferences(); return true }
K('SharedPreferences.Editor', { call: { putString: prefPut(), putInt: prefPut(), putLong: prefPut((value) => BigInt(num(value))), putFloat: prefPut((value) => flt(num(value))), putBoolean: prefPut(), putStringSet: prefPut(), remove: (rt, self, [key]) => { self.n.changes.push([key, undefined]); return self }, clear: (rt, self) => { self.n.changes.push([null]); return self }, apply: (rt, self) => { commit(rt, self); return UNIT }, commit } })

// --- Bundle i Intent ---
const bundleGet = (fallback) => (rt, self, [key, own]) => { const { data } = self.n; const value = data.has(key) ? data.get(key) : undefined; const empty = own !== undefined ? own : fallback; if (value === undefined || value === null) return empty; const expected = typeof fallback === 'number' ? 'number' : typeof fallback === 'boolean' ? 'boolean' : null; if (expected && typeof value !== expected) return empty; if (fallback instanceof Dbl && !(value instanceof Dbl)) return empty; return value }
const bundlePut = (rt, self, [key, value]) => { self.n.data.set(key, value); return UNIT }
K('Bundle', { make: { init: (rt, obj, [other]) => { obj.n.data = new Map(other?.n.data || []) } }, call: { ...Object.fromEntries(['String', 'Int', 'Double', 'Float', 'Boolean', 'StringArrayList', 'IntegerArrayList', 'IntArray', 'Serializable', 'Parcelable', 'Bundle'].map((name) => [`put${name}`, bundlePut])), putLong: (rt, self, [key, value]) => bundlePut(rt, self, [key, BigInt(num(value))]), getString: (rt, self, [key, own]) => { const value = self.n.data.get(key); return typeof value === 'string' ? value : own ?? null }, getInt: bundleGet(0), getDouble: bundleGet(dbl(0)), getFloat: bundleGet(flt(0)), getLong: (rt, self, [key, own]) => typeof self.n.data.get(key) === 'bigint' ? self.n.data.get(key) : BigInt(num(own ?? 0)), getBoolean: bundleGet(false), getStringArrayList: bundleGet(null), getIntegerArrayList: bundleGet(null), getIntArray: bundleGet(null), getSerializable: bundleGet(null), getBundle: bundleGet(null), containsKey: (rt, self, [key]) => self.n.data.has(key), isEmpty: (rt, self) => self.n.data.size === 0, remove: (rt, self, [key]) => { self.n.data.delete(key); return UNIT }, clear: (rt, self) => { self.n.data.clear(); return UNIT }, toString: (rt, self) => `Bundle[{${[...self.n.data].map(([key, value]) => `${key}=${rt.str(value)}`).join(', ')}}]` } })
export const bundle = (rt, entries = []) => { const obj = make(rt, 'Bundle'); obj.n.data = new Map(entries); return obj }
const extra = (method) => (rt, self, args) => NATIVE.Bundle.call[method](rt, { n: { data: self.n.extras } }, args)
K('Intent', {
  make: { init: (rt, obj, [first, second]) => { Object.assign(obj.n, { action: typeof first === 'string' ? first : null, data: typeof first === 'string' ? second ?? null : null, target: second instanceof ClassRef ? second.cls : null, extras: new Map(), flags: 0, type: null }) } },
  ...group({ action: stored2('action'), data: stored2('data'), type: stored2('type'), extras: { get: (rt, self) => self.n.extras.size ? Object.assign(make(rt, 'Bundle'), { n: { data: self.n.extras } }) : null } }),
  statics: { ACTION_VIEW: 'android.intent.action.VIEW', ACTION_DIAL: 'android.intent.action.DIAL', ACTION_SEND: 'android.intent.action.SEND', ACTION_SENDTO: 'android.intent.action.SENDTO', EXTRA_TEXT: 'android.intent.extra.TEXT', EXTRA_SUBJECT: 'android.intent.extra.SUBJECT', EXTRA_EMAIL: 'android.intent.extra.EMAIL', FLAG_ACTIVITY_CLEAR_TOP: 0x4000000, FLAG_ACTIVITY_NEW_TASK: 0x10000000, FLAG_ACTIVITY_CLEAR_TASK: 0x8000, FLAG_ACTIVITY_SINGLE_TOP: 0x20000000 },
  call: { putExtra: (rt, self, [key, value]) => { self.n.extras.set(key, value); return self }, putExtras: (rt, self, [other]) => { for (const [key, value] of other.n.data) self.n.extras.set(key, value); return self }, putStringArrayListExtra: (rt, self, [key, value]) => { self.n.extras.set(key, value); return self }, getStringExtra: extra('getString'), getIntExtra: extra('getInt'), getDoubleExtra: extra('getDouble'), getFloatExtra: extra('getFloat'), getLongExtra: extra('getLong'), getBooleanExtra: extra('getBoolean'), getSerializableExtra: extra('getSerializable'), getStringArrayListExtra: extra('getStringArrayList'), getStringArrayExtra: extra('getStringArrayList'), hasExtra: (rt, self, [key]) => self.n.extras.has(key), setFlags: (rt, self, [flags]) => { self.n.flags = flags; return self }, addFlags: (rt, self, [flags]) => { self.n.flags |= flags; return self } },
  static: { createChooser: (rt, [intent]) => intent },
})
function stored2(key) { return { get: (rt, self) => self.n[key] ?? null, set: (rt, self, next) => { self.n[key] = next } } }
K('Uri', { static: { parse: (rt, [source]) => make(rt, 'Uri', { text: source }) }, call: { toString: (rt, self) => self.n.text } })

// --- aktywności ---
const base = () => UNIT
const menuItem = (rt, host) => make(rt, 'MenuItem', { id: 0, title: '', visible: true, enabled: true, checkable: false, checked: false, show: 'never', icon: null, host })
export const makeMenu = (rt, name = 'Menu') => make(rt, name, { items: [] })
export function inflateMenu(rt, id, menu) {
  const entry = resource(rt, id, 'menu', 'Menu')
  const { root } = parseXml(app(rt).res.values.menu.get(entry.name).content)
  const { res } = app(rt)
  const read = (node, target) => { for (const child of node.children) { if (child.name === 'group') { read(child, target); continue } if (child.name !== 'item') continue; const at = (name) => attrOf(child, `android:${name}`) ?? attrOf(child, `app:${name}`); const item = menuItem(rt, menu); Object.assign(item.n, { id: res.idOf('id', res.reference(at('id') || '')?.name) || 0, idName: res.reference(at('id') || '')?.name || '', title: at('title') ? res.string(at('title')) ?? '' : '', icon: at('icon') ? drawableOf(res, at('icon')) : null, show: at('showAsAction') || 'never', checkable: at('checkable') === 'true', checked: at('checked') === 'true', visible: at('visible') !== 'false', enabled: at('enabled') !== 'false' }); target.push(item); const sub = child.children.find((inner) => inner.name === 'menu'); if (sub) { item.n.sub = []; read(sub, item.n.sub) } } }
  if (root) read(root, menu.n.items)
  app(rt).changed()
}
const allItems = (items) => items.flatMap((item) => [item, ...item.n.sub ? allItems(item.n.sub) : []])
K('Menu', { statics: { NONE: 0, FIRST: 1 }, call: { add: (rt, self, args) => { const item = menuItem(rt, self); if (args.length === 1 || args[1] === undefined) item.n.title = textOf(rt, args[0]); else Object.assign(item.n, { id: args[1], title: textOf(rt, args[3]) }); self.n.items.push(item); app(rt).changed(); return item }, findItem: (rt, self, [id]) => allItems(self.n.items).find((item) => item.n.id === id) ?? null, clear: (rt, self) => { self.n.items = []; return UNIT }, size: (rt, self) => self.n.items.length } })
K('ContextMenu', { call: { setHeaderTitle: (rt, self, [title]) => { self.n.header = text(rt, title); return self } } })
K('MenuItem', { statics: { SHOW_AS_ACTION_ALWAYS: 2, SHOW_AS_ACTION_IF_ROOM: 1, SHOW_AS_ACTION_NEVER: 0 }, ...group({ itemId: { get: (rt, self) => self.n.id }, menuInfo: { get: (rt, self) => self.n.info ?? null }, title: { get: (rt, self) => self.n.title, set: (rt, self, next) => { self.n.title = textOf(rt, next); app(rt).changed() } }, isChecked: { get: (rt, self) => self.n.checked, set: (rt, self, next) => { self.n.checked = next; self.n.checkable = true; app(rt).changed() } }, isVisible: { get: (rt, self) => self.n.visible, set: (rt, self, next) => { self.n.visible = next; app(rt).changed() } }, isEnabled: { get: (rt, self) => self.n.enabled, set: (rt, self, next) => { self.n.enabled = next; app(rt).changed() } } }), call: { setIcon: (rt, self, [id]) => { self.n.icon = drawableById(rt, id); app(rt).changed(); return self }, setShowAsAction: (rt, self, [mode]) => { self.n.show = ['never', 'ifRoom', 'always'][mode & 3]; app(rt).changed(); return UNIT }, setOnMenuItemClickListener: (rt, self, [next]) => { self.n.listener = next; return self } } })
K('MenuInflater', { call: { inflate: (rt, self, [id, menu]) => { inflateMenu(rt, id, menu); return UNIT } } })
K('Window', { ...group({ statusBarColor: { get: (rt) => app(rt).top?.statusBar ?? 0, set: (rt, self, next) => { if (app(rt).top) app(rt).top.statusBar = next; app(rt).changed() } } }), call: { setFlags: base } })
const record = (rt, self) => self.n.record
K('Application', { call: { onCreate: base } })
K('Activity', {
  statics: { RESULT_OK: -1, RESULT_CANCELED: 0 },
  ...group({ title: { get: (rt, self) => record(rt, self).title, set: (rt, self, next) => { record(rt, self).title = textOf(rt, next); app(rt).changed() } }, intent: { get: (rt, self) => record(rt, self).intent, set: (rt, self, next) => { record(rt, self).intent = next } }, layoutInflater: { get: (rt, self) => make(rt, 'LayoutInflater', { context: self }) }, menuInflater: { get: (rt) => make(rt, 'MenuInflater') }, window: { get: (rt) => make(rt, 'Window') }, isFinishing: { get: (rt, self) => Boolean(record(rt, self).finishing) }, requestedOrientation: { get: () => -1, set: (rt, self, next) => app(rt).requestOrientation(next) } }),
  call: {
    onCreate: (rt, self) => { record(rt, self).created = true; return UNIT }, onStart: base, onResume: base, onPause: base, onStop: base, onRestart: base, onDestroy: base, onActivityResult: base,
    onSaveInstanceState: (rt, self, [state]) => { app(rt).saveViews(record(rt, self), state); return UNIT }, onRestoreInstanceState: (rt, self, [state]) => { app(rt).restoreViews(record(rt, self), state); return UNIT },
    onCreateOptionsMenu: () => true, onPrepareOptionsMenu: () => true, onOptionsItemSelected: () => false, onCreateContextMenu: base, onContextItemSelected: () => false, onBackPressed: (rt, self) => { app(rt).finish(record(rt, self)); return UNIT },
    *setContentView(rt, self, [content]) { const own = record(rt, self); if (!own.created) fail(rt, 'IllegalStateException', 'Najpierw wywołaj super.onCreate(savedInstanceState).'); const view = typeof content === 'number' ? yield* inflateInto(rt, content, null, false) : content; view.n.lp = { ...view.n.lp, w: MATCH, h: MATCH }; own.view = view; app(rt).changed(); return UNIT },
    findViewById: (rt, self, [id]) => { if (!record(rt, self).attached) fail(rt, 'NullPointerException', "Attempt to invoke virtual method 'android.view.View android.view.Window.findViewById(int)' on a null object reference"); return findView(record(rt, self).view, id) },
    finish: (rt, self) => { app(rt).finish(record(rt, self)); return UNIT }, finishAffinity: (rt) => { app(rt).finishAll(); return UNIT }, recreate: (rt, self) => { app(rt).recreate(record(rt, self)); return UNIT },
    *runOnUiThread(rt, self, [action]) { if (app(rt).fiber?.thread === 'main') yield* rt.listener(action, 'run', []); else app(rt).postDelayed(action, 0); return UNIT },
    setResult: (rt, self, [code, data = null]) => { record(rt, self).result = { code, data }; return UNIT }, startActivityForResult: (rt, self, [intent, code]) => { app(rt).startActivity(intent, { code }); return UNIT },
    getPreferences: (rt, self) => make(rt, 'SharedPreferences', { store: app(rt).preferences(self.cls.name) }),
    registerForContextMenu: (rt, self, [view]) => { view.n.contextMenu = self; return UNIT }, invalidateOptionsMenu: (rt, self) => { record(rt, self).menu = null; app(rt).changed(); return UNIT },
  },
})
K('ComponentActivity', { get: { onBackPressedDispatcher: (rt, self) => make(rt, 'OnBackPressedDispatcher', { record: record(rt, self) }) }, call: { registerForActivityResult: (rt, self, [, callback]) => make(rt, 'ActivityResultLauncher', { callback }) } })
K('ActivityResultLauncher', { call: { launch: (rt, self, [intent]) => { app(rt).startActivity(intent, { callback: self.n.callback }); return UNIT } } })
K('ActivityResult', { get: { resultCode: (rt, self) => self.n.code, data: (rt, self) => self.n.data } })
K('OnBackPressedDispatcher', { call: { addCallback: (rt, self, args) => { self.n.record.back.push(args.find((entry) => entry instanceof Obj && entry.cls.is(rt.cls('OnBackPressedCallback')))); return UNIT }, onBackPressed: (rt) => { app(rt).back(); return UNIT } } })
K('OnBackPressedCallback', { make: { init: (rt, obj, [enabled]) => { obj.n.enabled = enabled } }, ...group({ isEnabled: { get: (rt, self) => self.n.enabled, set: (rt, self, next) => { self.n.enabled = next } } }) })
K('AppCompatActivity', { get: { supportActionBar: (rt, self) => { const own = record(rt, self); return own.toolbar || app(rt).res.actionBar ? make(rt, 'ActionBar', { record: own }) : null } }, call: { setSupportActionBar: (rt, self, [toolbar]) => { const own = record(rt, self); own.toolbar = toolbar; if (toolbar && !toolbar.n.title) toolbar.n.title = own.title; own.menu = null; app(rt).changed(); return UNIT }, onSupportNavigateUp: (rt, self) => { app(rt).finish(record(rt, self)); return true } } })
const barField = (key, fallback) => ({ get: (rt, self) => self.n.record.toolbar?.n[key] ?? self.n.record[fallback] ?? null, set: (rt, self, next) => { const own = next === null ? '' : textOf(rt, next); if (self.n.record.toolbar) self.n.record.toolbar.n[key] = own; else self.n.record[fallback] = own; app(rt).changed() } })
K('ActionBar', { ...group({ title: barField('title', 'title'), subtitle: barField('subtitle', 'subtitle') }), call: { hide: (rt, self) => { self.n.record.barHidden = true; app(rt).changed(); return UNIT }, show: (rt, self) => { self.n.record.barHidden = false; app(rt).changed(); return UNIT }, setDisplayHomeAsUpEnabled: (rt, self, [on]) => { self.n.record.up = on; app(rt).changed(); return UNIT }, setBackgroundDrawable: (rt, self, [drawable]) => { self.n.record.barColor = drawable?.n.drawable?.color ?? null; app(rt).changed(); return UNIT } } })
K('ActivityInfo', statics({ SCREEN_ORIENTATION_PORTRAIT: 1, SCREEN_ORIENTATION_LANDSCAPE: 0, SCREEN_ORIENTATION_UNSPECIFIED: -1 }))
K('AppCompatDelegate', { statics: { MODE_NIGHT_YES: 2, MODE_NIGHT_NO: 1, MODE_NIGHT_FOLLOW_SYSTEM: -1 }, static: { setDefaultNightMode: (rt, [mode]) => { app(rt).setNight(mode); return UNIT }, getDefaultNightMode: (rt) => app(rt).nightMode ?? -100 } })

// --- komunikaty i okna ---
K('Toast', { statics: { LENGTH_SHORT: 0, LENGTH_LONG: 1 }, static: { makeText: (rt, [, content, duration]) => make(rt, 'Toast', { text: textOf(rt, content), long: duration === 1 }) }, ...group({ duration: { get: (rt, self) => self.n.long ? 1 : 0, set: (rt, self, next) => { self.n.long = next === 1 } } }), call: { show: (rt, self) => { if (app(rt).fiber?.thread && app(rt).fiber.thread !== 'main') fail(rt, 'NullPointerException', "Can't toast on a thread that has not called Looper.prepare()"); app(rt).toast(self.n); return UNIT }, cancel: (rt, self) => { app(rt).cancelToast(self.n); return UNIT }, setText: (rt, self, [next]) => { self.n.text = textOf(rt, next); return UNIT } } })
K('Snackbar', { statics: { LENGTH_SHORT: -1, LENGTH_LONG: 0, LENGTH_INDEFINITE: -2 }, static: { make: (rt, [, content, duration]) => make(rt, 'Snackbar', { text: textOf(rt, content), duration }) }, call: { show: (rt, self) => { app(rt).snackbar(self.n); return UNIT }, dismiss: (rt, self) => { app(rt).dismissSnackbar(self.n); return UNIT }, setAction: (rt, self, [label, action]) => { self.n.action = { label: textOf(rt, label), listener: action }; return self }, setText: (rt, self, [next]) => { self.n.text = text(rt, next); return self } } })
const builderSet = (key, read = textOf) => (rt, self, [value]) => { self.n.options[key] = value === null ? null : read(rt, value); return self }
const button = (key) => (rt, self, [label, action = null]) => { self.n.options[key] = { text: textOf(rt, label), listener: action }; return self }
const itemsOf = (rt, value) => typeof value === 'number' ? app(rt).res.values.array.get(resource(rt, value, 'array', 'Array').name) : rt.listOf(value).map((entry) => rt.str(entry))
const makeDialog = (rt, self) => { const dialog = make(rt, 'AlertDialog', { options: { ...self.n.options }, showing: false, buttons: {} }); return dialog }
K('AlertDialog.Builder', { make: { init: (rt, obj) => { obj.n.options = { cancelable: true } } }, call: {
  setTitle: builderSet('title'), setMessage: builderSet('message'), setIcon: builderSet('icon', drawableById), setCancelable: builderSet('cancelable', (rt, value) => value),
  *setView(rt, self, [view]) { self.n.options.view = typeof view === 'number' ? yield* inflateInto(rt, view, null, false) : view; return self },
  setPositiveButton: button('positive'), setNegativeButton: button('negative'), setNeutralButton: button('neutral'),
  setItems: (rt, self, [items, action = null]) => { self.n.options.items = { kind: 'plain', list: itemsOf(rt, items), listener: action }; return self },
  setSingleChoiceItems: (rt, self, [items, checked, action = null]) => { self.n.options.items = { kind: 'single', list: itemsOf(rt, items), checked: new Set([checked]), listener: action }; return self },
  setMultiChoiceItems: (rt, self, [items, checked, action = null]) => { self.n.options.items = { kind: 'multi', list: itemsOf(rt, items), checked: new Set(checked ? checked.a.flatMap((on, index) => on ? [index] : []) : []), source: checked, listener: action }; return self },
  setOnDismissListener: (rt, self, [next]) => { self.n.options.onDismiss = next; return self }, setOnCancelListener: (rt, self, [next]) => { self.n.options.onCancel = next; return self },
  create: makeDialog, show: (rt, self) => { const dialog = makeDialog(rt, self); app(rt).showDialog(dialog); return dialog },
} })
K('Dialog', { make: { init: (rt, obj) => { obj.n.options = { cancelable: true }; obj.n.buttons = {} } }, get: { isShowing: (rt, self) => self.n.showing }, call: {
  show: (rt, self) => { app(rt).showDialog(self); return UNIT }, *dismiss(rt, self) { yield* app(rt).closeDialog(self); return UNIT }, *cancel(rt, self) { yield* app(rt).closeDialog(self, true); return UNIT },
  setTitle: (rt, self, [title]) => { self.n.options.title = textOf(rt, title); app(rt).changed(); return UNIT }, *setContentView(rt, self, [content]) { self.n.options.view = typeof content === 'number' ? yield* inflateInto(rt, content, null, false) : content; return UNIT }, setCancelable: (rt, self, [next]) => { self.n.options.cancelable = next; return UNIT }, findViewById: (rt, self, [id]) => self.n.options.view ? findView(self.n.options.view, id) : null, setOnDismissListener: (rt, self, [next]) => { self.n.options.onDismiss = next; return UNIT },
} })
K('AlertDialog', { call: { getButton: (rt, self, [which]) => app(rt).dialogButton(self, { '-1': 'positive', '-2': 'negative', '-3': 'neutral' }[which]), setMessage: (rt, self, [message]) => { self.n.options.message = textOf(rt, message); app(rt).changed(); return UNIT } } })
K('DialogInterface', { statics: { BUTTON_POSITIVE: -1, BUTTON_NEGATIVE: -2, BUTTON_NEUTRAL: -3 }, call: { *dismiss(rt, self) { yield* app(rt).closeDialog(self); return UNIT }, *cancel(rt, self) { yield* app(rt).closeDialog(self, true); return UNIT } } })
const pickerInit = (name, fields) => ({ make: { init: (rt, obj, [, action, ...values]) => { const picker = initView(app(rt), make(rt, name)); fields(picker, values); obj.n.options = { cancelable: true, picker, listener: action }; obj.n.buttons = {} } } })
K('DatePickerDialog', { ...pickerInit('DatePicker', (picker, [year, month, day]) => { picker.n.date = [year, month, day] }), get: { datePicker: (rt, self) => self.n.options.picker } })
K('TimePickerDialog', pickerInit('TimePicker', (picker, [hour, minute, is24]) => { picker.n.time = [hour, minute]; picker.n.is24 = is24 }))
K('PopupMenu', { make: { init: (rt, obj, [, anchor]) => { obj.n.menu = makeMenu(rt); obj.n.anchor = anchor } }, get: { menu: (rt, self) => self.n.menu, menuInflater: (rt) => make(rt, 'MenuInflater') }, call: { inflate: (rt, self, [id]) => { inflateMenu(rt, id, self.n.menu); return UNIT }, show: (rt, self) => { app(rt).popup = self; app(rt).changed(); return UNIT }, dismiss: (rt) => { app(rt).popup = null; app(rt).changed(); return UNIT }, setOnMenuItemClickListener: (rt, self, [next]) => { self.n.listener = next; return UNIT } } })

// --- czas, wątki i dziennik ---
K('Looper', { static: { getMainLooper: (rt) => make(rt, 'Looper', { main: true }), myLooper: (rt) => make(rt, 'Looper', { main: true }) } })
K('Handler', { call: { post: (rt, self, [action]) => { app(rt).postDelayed(action, 0, self); return true }, postDelayed: (rt, self, [action, delay]) => { app(rt).postDelayed(action, num(delay), self); return true }, removeCallbacks: (rt, self, [action]) => { app(rt).removeCallbacks(action); return UNIT }, removeCallbacksAndMessages: (rt, self) => { app(rt).removeCallbacks(null, self); return UNIT } } })
K('CountDownTimer', { make: { init: (rt, obj, [total, step]) => { Object.assign(obj.n, { total: num(total), step: num(step) }) } }, call: { start: (rt, self) => { app(rt).startCountDown(self); return self }, cancel: (rt, self) => { self.n.run = (self.n.run || 0) + 1; return UNIT } } })
K('SystemClock', { static: { elapsedRealtime: (rt) => BigInt(Math.floor(app(rt).uptime())), uptimeMillis: (rt) => BigInt(Math.floor(app(rt).uptime())) } })
K('Build', statics({ MODEL: 'sdk_gphone64_x86_64', MANUFACTURER: 'Google' }))
K('Build.VERSION', statics({ SDK_INT: 35, RELEASE: '15' }))
K('Build.VERSION_CODES', statics({ O: 26, S: 31, TIRAMISU: 33 }))
const log = (level) => (rt, [tag, message, error]) => { app(rt).log(level, tag === null ? '' : tag, text(rt, message) + (error ? `\n${rt.traceText(error)}` : '')); return 0 }
K('Log', { static: { v: log('V'), d: log('D'), i: log('I'), w: log('W'), e: log('E'), wtf: log('E') } })
K('Thread', { make: { init: (rt, obj, [target = null]) => { obj.n.target = target; obj.n.name = `Thread-${app(rt).nextThread()}` } }, ...group({ isAlive: { get: (rt, self) => Boolean(self.n.alive) }, name: { get: (rt, self) => self.n.name, set: (rt, self, next) => { self.n.name = next } } }), call: { *run(rt, self) { if (self.n.target) yield* rt.listener(self.n.target, 'run', []); return UNIT }, start: (rt, self) => { if (self.n.alive !== undefined) fail(rt, 'IllegalStateException', null); app(rt).startThread(self); return UNIT }, interrupt: () => UNIT, *join(rt, self) { if (self.n.alive) yield { op: 'wait', block: true, start: (resume) => { (self.n.joins ||= []).push(resume) } }; return UNIT } }, static: { *sleep(rt, [time]) { yield { op: 'wait', block: true, ms: num(time) }; return UNIT }, currentThread: (rt) => { const name = app(rt).fiber?.thread || 'main'; return app(rt).fiber?.object || make(rt, 'Thread', { name }) } } })
K('Color', { statics: { BLACK: -16777216, WHITE: -1, RED: -65536, GREEN: -16711936, BLUE: -16776961, YELLOW: -256, CYAN: -16711681, MAGENTA: -65281, GRAY: -7829368, LTGRAY: -3355444, DKGRAY: -12303292, TRANSPARENT: 0 }, static: { rgb: (rt, [r, g, b]) => ((255 << 24) | ((r & 255) << 16) | ((g & 255) << 8) | (b & 255)) | 0, argb: (rt, [a, r, g, b]) => (((a & 255) << 24) | ((r & 255) << 16) | ((g & 255) << 8) | (b & 255)) | 0, parseColor: (rt, [source]) => { const names = { red: '#FF0000', blue: '#0000FF', green: '#00FF00', black: '#000000', white: '#FFFFFF', gray: '#888888', cyan: '#00FFFF', magenta: '#FF00FF', yellow: '#FFFF00', lightgray: '#CCCCCC', darkgray: '#444444' }; const own = /^#([\da-f]{6}|[\da-f]{8})$/i.test(source) ? colorInt(source) : names[source.toLowerCase()] ? colorInt(names[source.toLowerCase()]) : null; return own ?? fail(rt, 'IllegalArgumentException', 'Unknown color') }, red: (rt, [color]) => (color >> 16) & 255, green: (rt, [color]) => (color >> 8) & 255, blue: (rt, [color]) => color & 255 } })
const face = (style, family) => later((rt) => make(rt, 'Typeface', { style, family }))
K('Typeface', statics({ NORMAL: 0, BOLD: 1, ITALIC: 2, BOLD_ITALIC: 3, DEFAULT: face(0), DEFAULT_BOLD: face(1), MONOSPACE: face(0, 'mono'), SERIF: face(0, 'serif'), SANS_SERIF: face(0) }))
K('Paint', statics({ STRIKE_THRU_TEXT_FLAG: 16, UNDERLINE_TEXT_FLAG: 8 }))
K('ColorDrawable', { make: { init: (rt, obj, [color]) => { obj.n.drawable = { kind: 'color', color } } }, get: { color: (rt, self) => self.n.drawable.color } })
K('ColorStateList', { static: { valueOf: (rt, [color]) => make(rt, 'ColorStateList', { color }) } })
K('TypedValue', statics({ COMPLEX_UNIT_SP: 2, COMPLEX_UNIT_DIP: 1, COMPLEX_UNIT_PX: 0 }))
K('Patterns', statics({ EMAIL_ADDRESS: later((rt) => make(rt, 'Pattern', { regex: /[a-zA-Z0-9+._%-]{1,256}@[a-zA-Z0-9][a-zA-Z0-9-]{0,64}(\.[a-zA-Z0-9][a-zA-Z0-9-]{0,25})+/ })) }))

// --- ViewModel i LiveData ---
const keep = (rt, owner, cls) => { const store = (owner.n.record || owner.n).models ||= new Map(); return store.has(cls.fq) ? store.get(cls.fq) : null }
export function* viewModel(rt, owner, cls) { const found = keep(rt, owner, cls); if (found) return found; const model = yield* rt.instantiate(cls, { pos: [], named: null }); (owner.n.record || owner.n).models.set(cls.fq, model); return model }
K('ViewModel', { call: { onCleared: base } })
K('ViewModelProvider', { make: { init: (rt, obj, [owner]) => { obj.n.owner = owner } }, call: { *get(rt, self, [ref]) { return yield* viewModel(rt, self.n.owner, ref.cls) } } })
K('LiveData', { make: { init: (rt, obj, [first]) => { obj.n.value = first === undefined ? null : first; obj.n.observers = []; obj.n.version = first === undefined ? 0 : 1 } }, get: { value: (rt, self) => self.n.value }, call: { observe: (rt, self, [owner, observer]) => { const entry = { owner, observer, seen: 0 }; self.n.observers.push(entry); if (self.n.version) app(rt).deliver(self, entry); return UNIT }, removeObservers: (rt, self) => { self.n.observers = []; return UNIT } } })
K('MutableLiveData', { make: { init: NATIVE.LiveData.make.init }, get: { value: (rt, self) => self.n.value }, set: { value: (rt, self, next) => { if (app(rt).fiber?.thread && app(rt).fiber.thread !== 'main') fail(rt, 'IllegalStateException', 'Cannot invoke setValue on a background thread'); return app(rt).emit(self, next) } }, call: { postValue: (rt, self, [next]) => { app(rt).post(function* post() { yield* app(rt).emit(self, next) }); return UNIT } } })
K('WindowInsetsCompat', { call: { getInsets: (rt) => Object.assign(make(rt, 'Insets'), { f: { left: 0, top: 0, right: 0, bottom: 0 } }) } })
K('WindowInsetsCompat.Type', { static: { systemBars: () => 7, ime: () => 8 } })
K('ViewCompat', { static: { *setOnApplyWindowInsetsListener(rt, [view, action]) { const pad = view ? [...view.n.pad] : null; if (!view) fail(rt, 'NullPointerException', "Attempt to invoke virtual method 'void android.view.View.setOnApplyWindowInsetsListener(…)' on a null object reference"); yield* rt.call(action, [view, make(rt, 'WindowInsetsCompat')]); if (view.n.pad.every((side) => side === 0)) view.n.pad = pad; return UNIT } } })

// --- korutyny ---
const dispatcher = (name) => later((rt) => make(rt, 'CoroutineDispatcher', { name }))
K('Dispatchers', statics({ Main: dispatcher('main'), IO: dispatcher('DefaultDispatcher-worker-1'), Default: dispatcher('DefaultDispatcher-worker-2') }))
K('Job', { get: { isActive: (rt, self) => !self.n.done && !self.n.cancelled, isCompleted: (rt, self) => Boolean(self.n.done || self.n.cancelled), isCancelled: (rt, self) => Boolean(self.n.cancelled) }, call: { cancel: (rt, self) => { app(rt).cancelJob(self); return UNIT }, *join(rt, self) { if (!self.n.done && !self.n.cancelled) yield { op: 'wait', start: (resume) => self.n.waiting.push(resume) }; return UNIT } } })
K('Deferred', { call: { *await(rt, self) { if (!self.n.done) yield { op: 'wait', start: (resume) => self.n.waiting.push(resume) }; if (self.n.error) throw new KtThrow(self.n.error); return self.n.value } } })

