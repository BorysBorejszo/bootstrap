// Polecenia projektanta: menu pod prawym przyciskiem i pasek narzędzi zależny od zaznaczonego układu.
import { attrOf } from './resources.js'
import { clearConstraints, connect, idOf, isConstraintLayout, newId, pathOf } from './designModel.js'
import { Scene, arrange, chainStyle, clearWeights, distributeWeights, inChain, isVertical, nearChain, wouldLoop } from './arrange.js'
import { isKind, shortTag } from './layoutInfo.js'

const helper = (node) => /^(Guideline|Barrier|Group)$/.test(shortTag(node.name))
const linear = (node) => Boolean(node) && isKind(node.name, 'LinearLayout')
const HELPERS = [['Vertical Guideline', '6.4'], ['Horizontal Guideline', '6.3'], ['Vertical Barrier', '6.2'], ['Horizontal Barrier', '6.1'], ['Group', '6.0']]

// ctx: { text, nodes, map, margin, apply(zmiany), insert(klucz, miejsce), setBaseline, baseline }
export function constraintActions(ctx) {
  const { nodes, map } = ctx
  const [first] = nodes
  const container = first && isConstraintLayout(first.parent) ? first.parent : first && isConstraintLayout(first) ? first : null
  if (!container || !map.view(container)) return null
  const scene = new Scene(ctx.text, map.box(container), map.widgets(container))
  scene.margin = ctx.margin
  const picked = first === container ? [] : nodes.filter((node) => node.parent === container).map((node) => scene.widgets.find((widget) => widget.node === node)).filter(Boolean)
  const movable = picked.filter((widget) => !helper(widget.node))
  const run = (action, option) => { arrange(scene, action, movable, option); ctx.apply(scene.changes()) }
  const entry = (label, action, count = 1, more = {}) => ({ label, disabled: movable.length < count, run: () => run(action), ...more })
  const [own] = movable
  const one = movable.length === 1
  const chained = (axis) => own && inChain(scene, own, axis)
  const organize = [entry('Pack Horizontally', 'packX', 2), entry('Pack Vertically', 'packY', 2), entry('Expand Horizontally', 'expandX'), entry('Expand Vertically', 'expandY')]
  const align = [entry('Left Edges', 'left', 2), entry('Horizontal Centers', 'centerX', 2), entry('Right Edges', 'right', 2), '-', entry('Top Edges', 'top', 2), entry('Vertical Centers', 'centerY', 2), entry('Bottom Edges', 'bottom', 2), entry('Baselines', 'baseline', 2, { disabled: movable.length < 2 || movable.some((widget) => widget.base < 0) })]
  const styles = (axis) => [['Spread', 'spread'], ['Spread Inside', 'spread_inside'], ['Packed', 'packed']].map(([label, value]) => ({ label, checked: Boolean(chained(axis)) && chainStyle(scene, own, axis) === value, run: () => run(`style${axis.toUpperCase()}`, value) }))
  const chain = (label, action, axis) => ({ label, disabled: !one || !chained(axis), run: () => run(action) })
  const chains = [{ label: 'Horizontal Chain Style', disabled: !chained('x'), items: styles('x') }, { label: 'Vertical Chain Style', disabled: !chained('y'), items: styles('y') }, entry('Create Horizontal Chain', 'chainX', 2), entry('Create Vertical Chain', 'chainY', 2), { label: 'Insert in Horizontal Chain', disabled: !one || chained('x') || !nearChain(scene, own, 'x'), run: () => run('insertX') }, { label: 'Insert in Vertical Chain', disabled: !one || chained('y') || !nearChain(scene, own, 'y'), run: () => run('insertY') }, chain('Remove from Vertical Chain', 'chainRemoveY', 'y'), chain('Remove from Horizontal Chain', 'chainRemoveX', 'x'), chain('Move Up Vertical Chain', 'chainBackY', 'y'), chain('Move Down Vertical Chain', 'chainForwardY', 'y'), chain('Move Left Horizontal Chain', 'chainBackX', 'x'), chain('Move Right Horizontal Chain', 'chainForwardX', 'x')]
  const center = [entry('Horizontally', 'middleX'), entry('Vertically', 'middleY'), entry('Horizontally in Parent', 'parentX'), entry('Vertically in Parent', 'parentY')]
  const title = (widget) => idOf(widget.node) || shortTag(widget.node.name)
  const link = (from, to, side, edge) => ({ label: edge, disabled: wouldLoop(scene, from, side, to), run: () => run('link', { from, side, edge, to }) })
  const constrain = one ? ['top', 'bottom', 'start', 'end'].map((side) => ({ label: `parent ${side}`, run: () => run('link', { side, edge: side, to: null }) })) : movable.length === 2 ? [[movable[0], movable[1]], [movable[1], movable[0]]].map(([from, to]) => ({ label: title(from), items: [...[['top', ['top', 'bottom']], ['bottom', ['top', 'bottom']], ['start', ['start', 'end']], ['end', ['start', 'end']]].map(([side, edges]) => ({ label: `${side} to`, items: edges.map((edge) => ({ ...link(from, to, side, edge), label: `${edge} of ${title(to)}` })) })), { label: `baseline to baseline of ${title(to)}`, disabled: from.base < 0 || to.base < 0 || wouldLoop(scene, from, 'baseline', to), run: () => { const name = idOf(to.node) || newId(ctx.text, to.node.name); ctx.apply(new Map([...(idOf(to.node) ? [] : [[to.path, { id: `@+id/${name}` }]]), [from.path, connect(from.node, from, 'baseline', name)]])) } }] })) : []
  const helpers = HELPERS.map(([label, key]) => ({ label: `Add ${label}`, run: () => addHelper(ctx, container, key, label, scene, movable) }))
  const clearAll = (list) => ctx.apply(new Map(list.filter((widget) => !helper(widget.node)).map((widget) => [widget.path, clearConstraints(widget.node, widget)])))
  return { container, scene, movable, organize, align, chains, center, constrain, helpers, distribute: [entry('Distribute Horizontally', 'distributeX', 3), entry('Distribute Vertically', 'distributeY', 3)], clear: () => clearAll(movable), clearAll: () => clearAll(scene.widgets), infer: () => { arrange(scene, 'infer', []); ctx.apply(scene.changes()) }, attach: (side) => run('attach', side) }
}
// Nowa bariera albo grupa od razu obejmuje zaznaczone widoki.
function addHelper(ctx, container, key, label, scene, movable) {
  const values = {}
  const extra = new Map()
  if (/Barrier|Group/.test(label) && movable.length) { const ids = movable.map((widget) => { const id = scene.id(widget); if (!idOf(widget.node)) extra.set(widget.path, { id: `@+id/${id}` }); return id }); values['app:constraint_referenced_ids'] = ids.join(',') }
  ctx.insert(key, { container, values, guide: /Guideline/.test(label) ? 20 : undefined, extra })
}

export function linearActions(ctx) {
  const [first] = ctx.nodes
  const container = linear(first?.parent) ? first.parent : linear(first) ? first : null
  if (!container) return null
  const children = first === container ? container.children : ctx.nodes.filter((node) => node.parent === container)
  const to = (values) => ctx.apply(new Map(children.map((node, index) => [pathOf(node), Array.isArray(values) ? values[index] : values])))
  const vertical = isVertical(container)
  const size = (name) => { const every = children.length && children.every((node) => attrOf(node, `android:${name}`) === 'match_parent'); const next = every ? 'wrap_content' : 'match_parent'; return { label: `Set ${name} to ${next}`, disabled: !children.length, run: () => to({ [name]: next }) } }
  return { container, children, vertical, items: [
    { label: `Convert orientation to ${vertical ? 'horizontal' : 'vertical'}`, disabled: !/^LinearLayout$|^RadioGroup$/.test(shortTag(container.name)), run: () => ctx.apply(new Map([[pathOf(container), { orientation: vertical ? 'horizontal' : 'vertical' }]])) },
    ...(vertical ? [] : [{ label: attrOf(container, 'android:baselineAligned') === 'false' ? 'Align with the baseline' : 'Do not align with the baseline', run: () => ctx.apply(new Map([[pathOf(container), { 'android:baselineAligned': attrOf(container, 'android:baselineAligned') === 'false' ? null : 'false' }]])) }]),
    { label: 'Distribute Weights Evenly', disabled: !children.length, run: () => to(distributeWeights(container, children)) },
    { label: 'Clear All Weights', disabled: !children.some((node) => attrOf(node, 'android:layout_weight')), run: () => to(clearWeights(container, children)) }, '-', size('layout_width'), size('layout_height')] }
}

// Menu pod prawym przyciskiem w kolejności Android Studio: polecenia układu, zamiana widoku, schowek, usuwanie, XML.
export function componentMenu(ctx, { command, convert, toConstraint, extractLayout, extractStyle, zoom, goToXml, pasted }) {
  const { nodes } = ctx
  const [first] = nodes
  if (!first) return [{ label: 'Paste', keys: 'Ctrl+V', disabled: !pasted, run: () => command('paste') }]
  const movable = nodes.some((node) => node.parent)
  const own = []
  const constraints = constraintActions(ctx)
  if (constraints?.movable.length) {
    const { movable: widgets } = constraints
    const path = widgets[0].path
    if (widgets.length === 1 && widgets[0].base >= 0) own.push({ label: ctx.baseline === path ? 'Hide Baseline' : 'Show Baseline', run: () => ctx.setBaseline(ctx.baseline === path ? null : path) })
    own.push({ label: 'Clear Constraints of Selection', run: constraints.clear })
    if (constraints.constrain.length) own.push({ label: 'Constrain', items: constraints.constrain })
    own.push({ label: 'Organize', items: [...constraints.organize, ...constraints.distribute] }, { label: 'Align', items: constraints.align }, { label: 'Chains', items: constraints.chains }, { label: 'Center', items: constraints.center })
  }
  if (constraints) own.push({ label: 'Helpers', items: constraints.helpers })
  const weights = linearActions(ctx)
  if (weights) own.push({ label: shortTag(weights.container.name), items: weights.items })
  if (own.length) own.push('-')
  const single = nodes.length === 1
  return [...own,
    { label: 'Convert view...', disabled: !single, run: () => convert(first) },
    ...(single && isKind(first.name, 'ViewGroup') && first.children.length && !isConstraintLayout(first) ? [{ label: `Convert ${idOf(first) || shortTag(first.name)} to ConstraintLayout`, run: () => toConstraint(first) }] : []),
    { label: 'Refactor', items: [{ label: 'Extract Style...', disabled: !single, run: () => extractStyle(first) }, { label: 'Extract Layout...', disabled: !single || !first.parent, run: () => extractLayout(first) }, { label: 'Wrap in LinearLayout', disabled: !movable || !single, run: () => command('wrap', 'LinearLayout') }, { label: 'Wrap in ScrollView', disabled: !movable || !single, run: () => command('wrap', 'ScrollView') }] }, '-',
    { label: 'Cut', keys: 'Ctrl+X', disabled: !movable, run: () => command('cut') },
    { label: 'Copy', keys: 'Ctrl+C', disabled: !movable, run: () => command('copy') },
    { label: 'Paste', keys: 'Ctrl+V', disabled: !pasted, run: () => command('paste') },
    { label: 'Paste with existing ids', disabled: !pasted, run: () => command('paste', 'ids') },
    { label: 'Duplicate', keys: 'Ctrl+D', disabled: !movable, run: () => command('duplicate') }, '-',
    { label: 'Delete', keys: 'Delete', disabled: !movable, run: () => command('delete') }, '-',
    { label: 'Zoom to Selection', disabled: !single, run: () => zoom(first) },
    { label: 'Go to XML', keys: 'Ctrl+B', run: () => goToXml(first) }]
}
