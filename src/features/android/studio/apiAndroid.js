// Deklaracje części Android SDK i AndroidX, którą potrafi uruchomić symulacja. Format jak w apiKotlin.js.
export const ANDROID_API = `
//! kotlin
class ByteArray { val size: Int }
fun String.toByteArray(): ByteArray
//! kotlin.io
fun <T, R> T.use(block: (T) -> R): R
//! kotlin.reflect
interface KClass<T> { val java: KClass<T>
 val simpleName: String
 val name: String }
//! android.os
open class Bundle { constructor()
 constructor(other: Bundle)
 fun putString(key: String?, value: String?)
 fun putInt(key: String?, value: Int)
 fun putDouble(key: String?, value: Double)
 fun putFloat(key: String?, value: Float)
 fun putLong(key: String?, value: Long)
 fun putBoolean(key: String?, value: Boolean)
 fun putStringArrayList(key: String?, value: ArrayList<String>?)
 fun putIntegerArrayList(key: String?, value: ArrayList<Int>?)
 fun putIntArray(key: String?, value: IntArray?)
 fun putSerializable(key: String?, value: Any?)
 fun putParcelable(key: String?, value: Any?)
 fun putBundle(key: String?, value: Bundle?)
 fun getString(key: String?): String?
 fun getString(key: String?, defaultValue: String): String
 fun getInt(key: String?): Int
 fun getInt(key: String?, defaultValue: Int): Int
 fun getDouble(key: String?): Double
 fun getDouble(key: String?, defaultValue: Double): Double
 fun getFloat(key: String?): Float
 fun getLong(key: String?): Long
 fun getLong(key: String?, defaultValue: Long): Long
 fun getBoolean(key: String?): Boolean
 fun getBoolean(key: String?, defaultValue: Boolean): Boolean
 fun getStringArrayList(key: String?): ArrayList<String>?
 fun getIntegerArrayList(key: String?): ArrayList<Int>?
 fun getIntArray(key: String?): IntArray?
 fun getSerializable(key: String?): Any?
 fun getBundle(key: String?): Bundle?
 fun containsKey(key: String?): Boolean
 fun isEmpty(): Boolean
 fun remove(key: String?)
 fun clear() }
class Looper { companion object { fun getMainLooper(): Looper
 fun myLooper(): Looper? } }
open class Handler { constructor()
 constructor(looper: Looper)
 fun post(r: Runnable): Boolean
 fun postDelayed(r: Runnable, delayMillis: Long): Boolean
 fun removeCallbacks(r: Runnable)
 fun removeCallbacksAndMessages(token: Any?) }
abstract class CountDownTimer(millisInFuture: Long, countDownInterval: Long) { abstract fun onTick(millisUntilFinished: Long)
 abstract fun onFinish()
 fun start(): CountDownTimer
 fun cancel() }
class SystemClock { companion object { fun elapsedRealtime(): Long
 fun uptimeMillis(): Long } }
class Build { class VERSION { companion object { val SDK_INT: Int
 val RELEASE: String } }
 class VERSION_CODES { companion object { const val O: Int
 const val S: Int
 const val TIRAMISU: Int } }
 companion object { val MODEL: String
 val MANUFACTURER: String } }
abstract class Vibrator { fun vibrate(milliseconds: Long) }
//! android.util
class Log { companion object { fun v(tag: String?, msg: String): Int
 fun d(tag: String?, msg: String?): Int
 fun i(tag: String?, msg: String?): Int
 fun w(tag: String?, msg: String?): Int
 fun e(tag: String?, msg: String?): Int
 fun e(tag: String?, msg: String?, tr: Throwable?): Int
 fun w(tag: String?, msg: String?, tr: Throwable?): Int
 fun wtf(tag: String?, msg: String?): Int } }
class TypedValue { companion object { const val COMPLEX_UNIT_SP: Int
 const val COMPLEX_UNIT_DIP: Int
 const val COMPLEX_UNIT_PX: Int } }
class DisplayMetrics { val density: Float
 val widthPixels: Int
 val heightPixels: Int }
class Patterns { companion object { val EMAIL_ADDRESS: java.util.regex.Pattern } }
interface AttributeSet
//! java.util.regex
class Pattern { fun matcher(input: CharSequence): Matcher
 companion object { fun compile(regex: String): Pattern } }
class Matcher { fun matches(): Boolean
 fun find(): Boolean }
//! android.net
class Uri { companion object { fun parse(uriString: String): Uri } }
//! android.graphics
class Color { companion object { const val BLACK: Int
 const val WHITE: Int
 const val RED: Int
 const val GREEN: Int
 const val BLUE: Int
 const val YELLOW: Int
 const val CYAN: Int
 const val MAGENTA: Int
 const val GRAY: Int
 const val LTGRAY: Int
 const val DKGRAY: Int
 const val TRANSPARENT: Int
 fun rgb(red: Int, green: Int, blue: Int): Int
 fun argb(alpha: Int, red: Int, green: Int, blue: Int): Int
 fun parseColor(colorString: String): Int
 fun red(color: Int): Int
 fun green(color: Int): Int
 fun blue(color: Int): Int } }
class Typeface { companion object { const val NORMAL: Int
 const val BOLD: Int
 const val ITALIC: Int
 const val BOLD_ITALIC: Int
 val DEFAULT: Typeface
 val DEFAULT_BOLD: Typeface
 val MONOSPACE: Typeface
 val SERIF: Typeface
 val SANS_SERIF: Typeface } }
class Paint { companion object { const val STRIKE_THRU_TEXT_FLAG: Int
 const val UNDERLINE_TEXT_FLAG: Int } }
//! android.graphics.drawable
open class Drawable
class ColorDrawable(color: Int) : Drawable { val color: Int }
//! android.content.res
class Resources { fun getString(id: Int): String
 fun getStringArray(id: Int): Array<String>
 fun getIntArray(id: Int): IntArray
 fun getColor(id: Int, theme: Any?): Int
 fun getDimension(id: Int): Float
 fun getInteger(id: Int): Int
 fun getBoolean(id: Int): Boolean
 fun getQuantityString(id: Int, quantity: Int, vararg formatArgs: Any): String
 fun getIdentifier(name: String, defType: String?, defPackage: String?): Int
 val displayMetrics: android.util.DisplayMetrics
 val configuration: Configuration
 open class NotFoundException(message: String? = null) : RuntimeException }
class Configuration { val orientation: Int
 companion object { const val ORIENTATION_PORTRAIT: Int
 const val ORIENTATION_LANDSCAPE: Int } }
class ColorStateList { companion object { fun valueOf(color: Int): ColorStateList } }
//! android.content
abstract class Context { fun getString(resId: Int): String
 fun getString(resId: Int, vararg formatArgs: Any?): String
 fun getColor(id: Int): Int
 fun getDrawable(id: Int): android.graphics.drawable.Drawable?
 fun getSharedPreferences(name: String, mode: Int): SharedPreferences
 fun startActivity(intent: Intent)
 fun getSystemService(name: String): Any
 fun <T> getSystemService(serviceClass: KClass<T>): T
 fun openFileOutput(name: String, mode: Int): FileOutputStream
 fun openFileInput(name: String): FileInputStream
 fun deleteFile(name: String): Boolean
 fun fileList(): Array<String>
 val resources: android.content.res.Resources
 val packageName: String
 val applicationContext: Context
 val assets: Any
 companion object { const val MODE_PRIVATE: Int
 const val MODE_APPEND: Int
 const val VIBRATOR_SERVICE: String
 const val INPUT_METHOD_SERVICE: String
 const val LAYOUT_INFLATER_SERVICE: String } }
class FileOutputStream { fun write(b: ByteArray)
 fun close() }
class FileInputStream { fun bufferedReader(): BufferedReader
 fun close() }
class BufferedReader { fun readText(): String
 fun readLines(): List<String>
 fun readLine(): String?
 fun close() }
abstract class ContextWrapper : Context
class Intent { constructor()
 constructor(action: String)
 constructor(action: String, uri: android.net.Uri?)
 constructor(packageContext: Context, cls: KClass<*>)
 var action: String?
 var data: android.net.Uri?
 var type: String?
 val extras: android.os.Bundle?
 fun putExtra(name: String, value: Any?): Intent
 fun putExtras(extras: android.os.Bundle): Intent
 fun putStringArrayListExtra(name: String, value: ArrayList<String>?): Intent
 fun getStringExtra(name: String): String?
 fun getIntExtra(name: String, defaultValue: Int): Int
 fun getDoubleExtra(name: String, defaultValue: Double): Double
 fun getFloatExtra(name: String, defaultValue: Float): Float
 fun getLongExtra(name: String, defaultValue: Long): Long
 fun getBooleanExtra(name: String, defaultValue: Boolean): Boolean
 fun getSerializableExtra(name: String): Any?
 fun getStringArrayListExtra(name: String): ArrayList<String>?
 fun getStringArrayExtra(name: String): Array<String>?
 fun hasExtra(name: String): Boolean
 fun setFlags(flags: Int): Intent
 fun addFlags(flags: Int): Intent
 companion object { const val ACTION_VIEW: String
 const val ACTION_DIAL: String
 const val ACTION_SEND: String
 const val ACTION_SENDTO: String
 const val EXTRA_TEXT: String
 const val EXTRA_SUBJECT: String
 const val EXTRA_EMAIL: String
 const val FLAG_ACTIVITY_CLEAR_TOP: Int
 const val FLAG_ACTIVITY_NEW_TASK: Int
 const val FLAG_ACTIVITY_CLEAR_TASK: Int
 const val FLAG_ACTIVITY_SINGLE_TOP: Int
 fun createChooser(target: Intent, title: CharSequence?): Intent } }
open class ActivityNotFoundException(message: String? = null) : RuntimeException
interface SharedPreferences { fun getString(key: String, defValue: String?): String?
 fun getInt(key: String, defValue: Int): Int
 fun getLong(key: String, defValue: Long): Long
 fun getFloat(key: String, defValue: Float): Float
 fun getBoolean(key: String, defValue: Boolean): Boolean
 fun getStringSet(key: String, defValues: Set<String>?): Set<String>?
 fun contains(key: String): Boolean
 fun edit(): Editor
 val all: Map<String, Any?>
 interface Editor { fun putString(key: String, value: String?): Editor
 fun putInt(key: String, value: Int): Editor
 fun putLong(key: String, value: Long): Editor
 fun putFloat(key: String, value: Float): Editor
 fun putBoolean(key: String, value: Boolean): Editor
 fun putStringSet(key: String, values: Set<String>?): Editor
 fun remove(key: String): Editor
 fun clear(): Editor
 fun apply()
 fun commit(): Boolean } }
interface DialogInterface { fun dismiss()
 fun cancel()
 fun interface OnClickListener { fun onClick(dialog: DialogInterface, which: Int) }
 fun interface OnDismissListener { fun onDismiss(dialog: DialogInterface) }
 fun interface OnCancelListener { fun onCancel(dialog: DialogInterface) }
 fun interface OnMultiChoiceClickListener { fun onClick(dialog: DialogInterface, which: Int, isChecked: Boolean) }
 companion object { const val BUTTON_POSITIVE: Int
 const val BUTTON_NEGATIVE: Int
 const val BUTTON_NEUTRAL: Int } }
//! android.app
open class SuperNotCalledException(message: String? = null) : RuntimeException
open class Application : android.content.ContextWrapper { open fun onCreate() }
open class Activity : android.content.ContextWrapper { var title: CharSequence
 fun getPreferences(mode: Int): android.content.SharedPreferences
 var intent: android.content.Intent
 val layoutInflater: android.view.LayoutInflater
 val menuInflater: android.view.MenuInflater
 val window: android.view.Window
 val isFinishing: Boolean
 var requestedOrientation: Int
 open fun onCreate(savedInstanceState: android.os.Bundle?)
 open fun onStart()
 open fun onResume()
 open fun onPause()
 open fun onStop()
 open fun onRestart()
 open fun onDestroy()
 open fun onSaveInstanceState(outState: android.os.Bundle)
 open fun onRestoreInstanceState(savedInstanceState: android.os.Bundle)
 open fun onCreateOptionsMenu(menu: android.view.Menu): Boolean
 open fun onPrepareOptionsMenu(menu: android.view.Menu): Boolean
 open fun onOptionsItemSelected(item: android.view.MenuItem): Boolean
 open fun onCreateContextMenu(menu: android.view.ContextMenu, v: android.view.View, menuInfo: Any?)
 open fun onContextItemSelected(item: android.view.MenuItem): Boolean
 open fun onActivityResult(requestCode: Int, resultCode: Int, data: android.content.Intent?)
 open fun onBackPressed()
 fun setContentView(layoutResID: Int)
 fun setContentView(view: android.view.View)
 fun <T : android.view.View> findViewById(id: Int): T
 fun finish()
 fun recreate()
 fun finishAffinity()
 fun runOnUiThread(action: Runnable)
 fun setResult(resultCode: Int)
 fun setResult(resultCode: Int, data: android.content.Intent)
 fun startActivityForResult(intent: android.content.Intent, requestCode: Int)
 fun registerForContextMenu(view: android.view.View)
 fun invalidateOptionsMenu()
 companion object { const val RESULT_OK: Int
 const val RESULT_CANCELED: Int } }
open class Dialog(context: android.content.Context) : android.content.DialogInterface { fun show()
 fun dismiss()
 fun cancel()
 fun setTitle(title: CharSequence)
 fun setTitle(titleId: Int)
 fun setContentView(layoutResID: Int)
 fun setContentView(view: android.view.View)
 fun setCancelable(flag: Boolean)
 fun <T : android.view.View> findViewById(id: Int): T
 fun setOnDismissListener(listener: android.content.DialogInterface.OnDismissListener)
 val isShowing: Boolean }
class DatePickerDialog(context: android.content.Context, listener: OnDateSetListener, year: Int, month: Int, dayOfMonth: Int) : Dialog { val datePicker: android.widget.DatePicker
 fun interface OnDateSetListener { fun onDateSet(view: android.widget.DatePicker, year: Int, month: Int, dayOfMonth: Int) } }
class TimePickerDialog(context: android.content.Context, listener: OnTimeSetListener, hourOfDay: Int, minute: Int, is24HourView: Boolean) : Dialog { fun interface OnTimeSetListener { fun onTimeSet(view: android.widget.TimePicker, hourOfDay: Int, minute: Int) } }
//! android.content.pm
class ActivityInfo { companion object { const val SCREEN_ORIENTATION_PORTRAIT: Int
 const val SCREEN_ORIENTATION_LANDSCAPE: Int
 const val SCREEN_ORIENTATION_UNSPECIFIED: Int } }
//! android.view
open class View { constructor(context: android.content.Context)
 constructor(context: android.content.Context, attrs: android.util.AttributeSet?)
 var id: Int
 var visibility: Int
 var isEnabled: Boolean
 var isClickable: Boolean
 var isFocusable: Boolean
 var isSelected: Boolean
 var isActivated: Boolean
 var alpha: Float
 var rotation: Float
 var scaleX: Float
 var scaleY: Float
 var translationX: Float
 var translationY: Float
 var elevation: Float
 var tag: Any?
 var background: android.graphics.drawable.Drawable?
 var contentDescription: CharSequence?
 var layoutParams: ViewGroup.LayoutParams
 var minimumHeight: Int
 var backgroundTintList: android.content.res.ColorStateList?
 val context: android.content.Context
 val resources: android.content.res.Resources
 val parent: ViewParent
 val width: Int
 val height: Int
 val measuredWidth: Int
 val measuredHeight: Int
 val x: Float
 val y: Float
 val paddingLeft: Int
 val paddingTop: Int
 val paddingRight: Int
 val paddingBottom: Int
 fun setOnClickListener(l: OnClickListener?)
 fun setOnLongClickListener(l: OnLongClickListener?)
 fun setOnFocusChangeListener(l: OnFocusChangeListener?)
 fun setOnTouchListener(l: OnTouchListener?)
 fun setBackgroundColor(color: Int)
 fun setBackgroundResource(resid: Int)
 fun setPadding(left: Int, top: Int, right: Int, bottom: Int)
 fun performClick(): Boolean
 fun requestFocus(): Boolean
 fun clearFocus()
 fun hasFocus(): Boolean
 fun invalidate()
 fun requestLayout()
 fun post(action: Runnable): Boolean
 fun postDelayed(action: Runnable, delayMillis: Long): Boolean
 fun removeCallbacks(action: Runnable): Boolean
 fun animate(): ViewPropertyAnimator
 fun setTag(key: Int, tag: Any?)
 fun getTag(key: Int): Any?
 fun <T : View> findViewById(id: Int): T
 fun interface OnClickListener { fun onClick(v: View) }
 fun interface OnLongClickListener { fun onLongClick(v: View): Boolean }
 fun interface OnFocusChangeListener { fun onFocusChange(v: View, hasFocus: Boolean) }
 fun interface OnTouchListener { fun onTouch(v: View, event: MotionEvent): Boolean }
 companion object { const val VISIBLE: Int
 const val INVISIBLE: Int
 const val GONE: Int
 const val TEXT_ALIGNMENT_CENTER: Int
 fun generateViewId(): Int
 fun inflate(context: android.content.Context, resource: Int, root: ViewGroup?): View } }
class MotionEvent { val action: Int
 val x: Float
 val y: Float
 companion object { const val ACTION_DOWN: Int
 const val ACTION_UP: Int
 const val ACTION_MOVE: Int } }
interface ViewParent
open class InflateException(message: String? = null) : RuntimeException
open class CalledFromWrongThreadException(message: String? = null) : RuntimeException
class ViewPropertyAnimator { fun alpha(value: Float): ViewPropertyAnimator
 fun rotation(value: Float): ViewPropertyAnimator
 fun rotationBy(value: Float): ViewPropertyAnimator
 fun scaleX(value: Float): ViewPropertyAnimator
 fun scaleY(value: Float): ViewPropertyAnimator
 fun translationX(value: Float): ViewPropertyAnimator
 fun translationY(value: Float): ViewPropertyAnimator
 fun setDuration(duration: Long): ViewPropertyAnimator
 fun setStartDelay(startDelay: Long): ViewPropertyAnimator
 fun withEndAction(runnable: Runnable): ViewPropertyAnimator
 fun start() }
abstract class ViewGroup : View, ViewParent { val childCount: Int
 fun addView(child: View)
 fun addView(child: View, index: Int)
 fun addView(child: View, params: LayoutParams)
 fun removeView(view: View)
 fun removeViewAt(index: Int)
 fun removeAllViews()
 fun getChildAt(index: Int): View
 fun indexOfChild(child: View): Int
 open class LayoutParams(width: Int, height: Int) { var width: Int
 var height: Int
 companion object { const val MATCH_PARENT: Int
 const val WRAP_CONTENT: Int } }
 open class MarginLayoutParams(width: Int, height: Int) : LayoutParams { var leftMargin: Int
 var topMargin: Int
 var rightMargin: Int
 var bottomMargin: Int
 var marginStart: Int
 var marginEnd: Int
 fun setMargins(left: Int, top: Int, right: Int, bottom: Int) } }
abstract class LayoutInflater { fun inflate(resource: Int, root: ViewGroup?): View
 fun inflate(resource: Int, root: ViewGroup?, attachToRoot: Boolean): View
 companion object { fun from(context: android.content.Context): LayoutInflater } }
class Window { var statusBarColor: Int
 fun setFlags(flags: Int, mask: Int) }
class Gravity { companion object { const val CENTER: Int
 const val CENTER_HORIZONTAL: Int
 const val CENTER_VERTICAL: Int
 const val TOP: Int
 const val BOTTOM: Int
 const val START: Int
 const val END: Int
 const val LEFT: Int
 const val RIGHT: Int
 const val FILL: Int } }
class MenuInflater { fun inflate(menuRes: Int, menu: Menu) }
interface Menu { fun add(title: CharSequence): MenuItem
 fun add(groupId: Int, itemId: Int, order: Int, title: CharSequence): MenuItem
 fun findItem(id: Int): MenuItem
 fun clear()
 fun size(): Int
 companion object { const val NONE: Int
 const val FIRST: Int } }
interface ContextMenu : Menu { fun setHeaderTitle(title: CharSequence): ContextMenu }
interface MenuItem { val itemId: Int
 val menuInfo: Any?
 var title: CharSequence?
 var isChecked: Boolean
 var isVisible: Boolean
 var isEnabled: Boolean
 fun setIcon(iconRes: Int): MenuItem
 fun setShowAsAction(actionEnum: Int)
 fun setOnMenuItemClickListener(l: (MenuItem) -> Boolean): MenuItem
 companion object { const val SHOW_AS_ACTION_ALWAYS: Int
 const val SHOW_AS_ACTION_IF_ROOM: Int
 const val SHOW_AS_ACTION_NEVER: Int } }
class KeyEvent { companion object { const val KEYCODE_ENTER: Int } }
//! android.view.inputmethod
class EditorInfo { companion object { const val IME_ACTION_DONE: Int
 const val IME_ACTION_NEXT: Int
 const val IME_ACTION_SEARCH: Int
 const val IME_ACTION_GO: Int
 const val IME_ACTION_SEND: Int } }
class InputMethodManager { fun hideSoftInputFromWindow(windowToken: Any?, flags: Int): Boolean }
//! android.text
interface Editable : CharSequence { fun clear()
 fun append(text: CharSequence): Editable
 class Factory { fun newEditable(source: CharSequence): Editable
 companion object { fun getInstance(): Factory } } }
interface TextWatcher { fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int)
 fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int)
 fun afterTextChanged(s: Editable?) }
class InputType { companion object { const val TYPE_CLASS_TEXT: Int
 const val TYPE_CLASS_NUMBER: Int
 const val TYPE_CLASS_PHONE: Int
 const val TYPE_NUMBER_FLAG_DECIMAL: Int
 const val TYPE_NUMBER_FLAG_SIGNED: Int
 const val TYPE_TEXT_VARIATION_PASSWORD: Int
 const val TYPE_TEXT_VARIATION_VISIBLE_PASSWORD: Int
 const val TYPE_TEXT_VARIATION_EMAIL_ADDRESS: Int
 const val TYPE_TEXT_FLAG_MULTI_LINE: Int } }
class TextUtils { companion object { fun isEmpty(str: CharSequence?): Boolean
 fun join(delimiter: CharSequence, tokens: Iterable<Any?>): String } }
//! android.widget
open class TextView : android.view.View { constructor(context: android.content.Context)
 constructor(context: android.content.Context, attrs: android.util.AttributeSet?)
 var text: CharSequence
 var hint: CharSequence?
 var textSize: Float
 var gravity: Int
 var inputType: Int
 var maxLines: Int
 var minLines: Int
 var error: CharSequence?
 var typeface: android.graphics.Typeface?
 var paintFlags: Int
 var textAlignment: Int
 var isAllCaps: Boolean
 val currentTextColor: Int
 val lineCount: Int
 fun setText(text: CharSequence?)
 fun setText(resid: Int)
 fun setText(text: CharSequence?, type: BufferType)
 fun setHint(resid: Int)
 fun setTextColor(color: Int)
 fun setHintTextColor(color: Int)
 fun setTextSize(unit: Int, size: Float)
 fun setTypeface(tf: android.graphics.Typeface?, style: Int)
 fun setLines(lines: Int)
 fun setSingleLine(singleLine: Boolean)
 fun append(text: CharSequence)
 fun length(): Int
 fun setCompoundDrawablesWithIntrinsicBounds(left: Int, top: Int, right: Int, bottom: Int)
 fun addTextChangedListener(watcher: android.text.TextWatcher)
 fun removeTextChangedListener(watcher: android.text.TextWatcher)
 fun setOnEditorActionListener(l: OnEditorActionListener?)
 fun interface OnEditorActionListener { fun onEditorAction(v: TextView, actionId: Int, event: Any?): Boolean }
 enum class BufferType { NORMAL, SPANNABLE, EDITABLE } }
open class EditText : TextView { constructor(context: android.content.Context)
 constructor(context: android.content.Context, attrs: android.util.AttributeSet?)
 var text: android.text.Editable
 fun setSelection(index: Int)
 fun selectAll() }
open class AutoCompleteTextView : EditText { constructor(context: android.content.Context)
 var threshold: Int
 fun <T> setAdapter(adapter: ArrayAdapter<T>)
 fun setOnItemClickListener(l: AdapterView.OnItemClickListener?)
 fun setText(text: CharSequence?, filter: Boolean) }
open class Button : TextView { constructor(context: android.content.Context)
 constructor(context: android.content.Context, attrs: android.util.AttributeSet?) }
abstract class CompoundButton : Button { var isChecked: Boolean
 fun toggle()
 fun setOnCheckedChangeListener(listener: OnCheckedChangeListener?)
 fun interface OnCheckedChangeListener { fun onCheckedChanged(buttonView: CompoundButton, isChecked: Boolean) } }
open class CheckBox : CompoundButton { constructor(context: android.content.Context) }
open class RadioButton : CompoundButton { constructor(context: android.content.Context) }
open class Switch : CompoundButton { constructor(context: android.content.Context) }
open class ToggleButton : CompoundButton { constructor(context: android.content.Context)
 var textOn: CharSequence
 var textOff: CharSequence }
open class ImageView : android.view.View { constructor(context: android.content.Context)
 constructor(context: android.content.Context, attrs: android.util.AttributeSet?)
 var scaleType: ScaleType
 var imageAlpha: Int
 val drawable: android.graphics.drawable.Drawable?
 fun setImageResource(resId: Int)
 fun setImageDrawable(drawable: android.graphics.drawable.Drawable?)
 fun setColorFilter(color: Int)
 fun clearColorFilter()
 enum class ScaleType { MATRIX, FIT_XY, FIT_START, FIT_CENTER, FIT_END, CENTER, CENTER_CROP, CENTER_INSIDE } }
open class ImageButton : ImageView { constructor(context: android.content.Context) }
open class LinearLayout : android.view.ViewGroup { constructor(context: android.content.Context)
 constructor(context: android.content.Context, attrs: android.util.AttributeSet?)
 var orientation: Int
 var gravity: Int
 open class LayoutParams(width: Int, height: Int, weight: Float = 0) : android.view.ViewGroup.MarginLayoutParams { var weight: Float
 var gravity: Int }
 companion object { const val HORIZONTAL: Int
 const val VERTICAL: Int } }
open class FrameLayout : android.view.ViewGroup { constructor(context: android.content.Context)
 open class LayoutParams(width: Int, height: Int, gravity: Int = 0) : android.view.ViewGroup.MarginLayoutParams { var gravity: Int } }
open class RelativeLayout : android.view.ViewGroup { constructor(context: android.content.Context) }
open class GridLayout : android.view.ViewGroup { constructor(context: android.content.Context)
 var columnCount: Int
 var rowCount: Int
 class Spec
 class LayoutParams : android.view.ViewGroup.MarginLayoutParams { constructor()
 constructor(rowSpec: Spec, columnSpec: Spec)
 var rowSpec: Spec
 var columnSpec: Spec }
 companion object { fun spec(start: Int): Spec
 fun spec(start: Int, weight: Float): Spec
 fun spec(start: Int, size: Int): Spec
 fun spec(start: Int, size: Int, weight: Float): Spec
 const val UNDEFINED: Int } }
open class TableLayout : LinearLayout { constructor(context: android.content.Context) }
open class TableRow : LinearLayout { constructor(context: android.content.Context) }
open class RadioGroup : LinearLayout { constructor(context: android.content.Context)
 val checkedRadioButtonId: Int
 fun check(id: Int)
 fun clearCheck()
 fun setOnCheckedChangeListener(listener: OnCheckedChangeListener?)
 fun interface OnCheckedChangeListener { fun onCheckedChanged(group: RadioGroup, checkedId: Int) } }
open class ScrollView : FrameLayout { constructor(context: android.content.Context)
 fun smoothScrollTo(x: Int, y: Int)
 fun fullScroll(direction: Int): Boolean }
open class HorizontalScrollView : FrameLayout { constructor(context: android.content.Context) }
open class ProgressBar : android.view.View { constructor(context: android.content.Context)
 var progress: Int
 var max: Int
 var min: Int
 var isIndeterminate: Boolean
 fun incrementProgressBy(diff: Int)
 fun setProgress(progress: Int, animate: Boolean) }
open class SeekBar : ProgressBar { constructor(context: android.content.Context)
 fun setOnSeekBarChangeListener(l: OnSeekBarChangeListener?)
 interface OnSeekBarChangeListener { fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean)
 fun onStartTrackingTouch(seekBar: SeekBar?)
 fun onStopTrackingTouch(seekBar: SeekBar?) } }
open class RatingBar : ProgressBar { constructor(context: android.content.Context)
 var rating: Float
 var numStars: Int
 var stepSize: Float
 fun setOnRatingBarChangeListener(listener: OnRatingBarChangeListener?)
 fun interface OnRatingBarChangeListener { fun onRatingChanged(ratingBar: RatingBar, rating: Float, fromUser: Boolean) } }
open class NumberPicker : LinearLayout { constructor(context: android.content.Context)
 var value: Int
 var minValue: Int
 var maxValue: Int
 var wrapSelectorWheel: Boolean
 fun setOnValueChangedListener(l: OnValueChangeListener?)
 fun interface OnValueChangeListener { fun onValueChange(picker: NumberPicker, oldVal: Int, newVal: Int) } }
open class DatePicker : FrameLayout { constructor(context: android.content.Context)
 val year: Int
 val month: Int
 val dayOfMonth: Int
 var minDate: Long
 var maxDate: Long }
open class TimePicker : FrameLayout { constructor(context: android.content.Context)
 var hour: Int
 var minute: Int
 fun setIs24HourView(is24HourView: Boolean) }
open class Chronometer : TextView { constructor(context: android.content.Context)
 var base: Long
 fun start()
 fun stop() }
interface Adapter
abstract class BaseAdapter : Adapter { open fun getCount(): Int
 open fun getItem(position: Int): Any?
 open fun getItemId(position: Int): Long
 open fun getView(position: Int, convertView: android.view.View?, parent: android.view.ViewGroup): android.view.View
 fun notifyDataSetChanged() }
open class ArrayAdapter<T> : BaseAdapter { constructor(context: android.content.Context, resource: Int)
 constructor(context: android.content.Context, resource: Int, objects: List<T>)
 constructor(context: android.content.Context, resource: Int, objects: Array<T>)
 constructor(context: android.content.Context, resource: Int, textViewResourceId: Int, objects: List<T>)
 constructor(context: android.content.Context, resource: Int, textViewResourceId: Int, objects: Array<T>)
 val context: android.content.Context
 open fun getItem(position: Int): T?
 fun add(item: T?)
 fun addAll(vararg items: T)
 fun addAll(collection: Collection<T>)
 fun insert(item: T?, index: Int)
 fun remove(item: T?)
 fun clear()
 fun getPosition(item: T?): Int
 fun setDropDownViewResource(resource: Int)
 companion object { fun createFromResource(context: android.content.Context, textArrayResId: Int, textViewResId: Int): ArrayAdapter<CharSequence> } }
abstract class AdapterView<T> : android.view.ViewGroup { var onItemClickListener: OnItemClickListener?
 var onItemLongClickListener: OnItemLongClickListener?
 var onItemSelectedListener: OnItemSelectedListener?
 val selectedItem: Any?
 val selectedItemPosition: Int
 val selectedItemId: Long
 val count: Int
 fun getItemAtPosition(position: Int): Any?
 fun setSelection(position: Int)
 fun setOnItemClickListener(listener: OnItemClickListener?)
 fun setOnItemLongClickListener(listener: OnItemLongClickListener?)
 fun setOnItemSelectedListener(listener: OnItemSelectedListener?)
 fun interface OnItemClickListener { fun onItemClick(parent: AdapterView<*>, view: android.view.View, position: Int, id: Long) }
 fun interface OnItemLongClickListener { fun onItemLongClick(parent: AdapterView<*>, view: android.view.View, position: Int, id: Long): Boolean }
 interface OnItemSelectedListener { fun onItemSelected(parent: AdapterView<*>?, view: android.view.View?, position: Int, id: Long)
 fun onNothingSelected(parent: AdapterView<*>?) }
 class AdapterContextMenuInfo { val position: Int
 val id: Long }
 companion object { const val INVALID_POSITION: Int } }
open class ListView : AdapterView<BaseAdapter> { constructor(context: android.content.Context)
 var adapter: BaseAdapter?
 var choiceMode: Int
 val checkedItemPosition: Int
 fun setItemChecked(position: Int, value: Boolean)
 fun isItemChecked(position: Int): Boolean
 companion object { const val CHOICE_MODE_NONE: Int
 const val CHOICE_MODE_SINGLE: Int
 const val CHOICE_MODE_MULTIPLE: Int } }
open class GridView : ListView { constructor(context: android.content.Context)
 var numColumns: Int }
open class Spinner : AdapterView<BaseAdapter> { constructor(context: android.content.Context)
 var adapter: BaseAdapter?
 var prompt: CharSequence? }
open class Space : android.view.View { constructor(context: android.content.Context) }
open class SearchView : LinearLayout { constructor(context: android.content.Context)
 val query: CharSequence
 var queryHint: CharSequence?
 fun setQuery(query: CharSequence?, submit: Boolean)
 fun setOnQueryTextListener(listener: OnQueryTextListener?)
 interface OnQueryTextListener { fun onQueryTextSubmit(query: String?): Boolean
 fun onQueryTextChange(newText: String?): Boolean } }
class PopupMenu(context: android.content.Context, anchor: android.view.View) { val menu: android.view.Menu
 val menuInflater: android.view.MenuInflater
 fun inflate(menuRes: Int)
 fun show()
 fun dismiss()
 fun setOnMenuItemClickListener(listener: OnMenuItemClickListener?)
 fun interface OnMenuItemClickListener { fun onMenuItemClick(item: android.view.MenuItem): Boolean } }
class Toast { fun show()
 fun cancel()
 fun setText(s: CharSequence)
 var duration: Int
 companion object { const val LENGTH_SHORT: Int
 const val LENGTH_LONG: Int
 fun makeText(context: android.content.Context, text: CharSequence?, duration: Int): Toast
 fun makeText(context: android.content.Context, resId: Int, duration: Int): Toast } }
//! androidx.core.view
var android.view.View.isVisible: Boolean
var android.view.View.isGone: Boolean
var android.view.View.isInvisible: Boolean
fun android.view.View.setPadding(size: Int)
fun android.view.View.updatePadding(left: Int = 0, top: Int = 0, right: Int = 0, bottom: Int = 0)
val android.view.ViewGroup.children: Sequence<android.view.View>
class ViewCompat { companion object { fun setOnApplyWindowInsetsListener(view: android.view.View, listener: (android.view.View, WindowInsetsCompat) -> WindowInsetsCompat) } }
class WindowInsetsCompat { fun getInsets(typeMask: Int): Insets
 class Type { companion object { fun systemBars(): Int
 fun ime(): Int } } }
class Insets { val left: Int
 val top: Int
 val right: Int
 val bottom: Int }
//! androidx.core.widget
fun android.widget.TextView.addTextChangedListener(beforeTextChanged: (CharSequence?, Int, Int, Int) -> Unit = 0, onTextChanged: (CharSequence?, Int, Int, Int) -> Unit = 0, afterTextChanged: (android.text.Editable?) -> Unit = 0): android.text.TextWatcher
fun android.widget.TextView.doAfterTextChanged(action: (android.text.Editable?) -> Unit): android.text.TextWatcher
fun android.widget.TextView.doOnTextChanged(action: (CharSequence?, Int, Int, Int) -> Unit): android.text.TextWatcher
open class NestedScrollView : android.widget.ScrollView { constructor(context: android.content.Context) }
//! androidx.core.content
class ContextCompat { companion object { fun getColor(context: android.content.Context, id: Int): Int
 fun getDrawable(context: android.content.Context, id: Int): android.graphics.drawable.Drawable?
 fun getString(context: android.content.Context, resId: Int): String } }
fun android.content.SharedPreferences.edit(commit: Boolean = false, action: android.content.SharedPreferences.Editor.() -> Unit)
//! androidx.core.net
fun String.toUri(): android.net.Uri
//! androidx.core.os
fun bundleOf(vararg pairs: Pair<String, Any?>): android.os.Bundle
//! androidx.activity
open class ComponentActivity : android.app.Activity { val onBackPressedDispatcher: OnBackPressedDispatcher
 fun <I, O> registerForActivityResult(contract: androidx.activity.result.contract.ActivityResultContract<I, O>, callback: (O) -> Unit): androidx.activity.result.ActivityResultLauncher<I> }
class OnBackPressedDispatcher { fun addCallback(owner: Any, onBackPressedCallback: OnBackPressedCallback)
 fun onBackPressed() }
abstract class OnBackPressedCallback(enabled: Boolean) { abstract fun handleOnBackPressed()
 var isEnabled: Boolean }
fun ComponentActivity.enableEdgeToEdge()
fun <T> ComponentActivity.viewModels(): Lazy<T>
//! androidx.activity.result
class ActivityResult { val resultCode: Int
 val data: android.content.Intent? }
abstract class ActivityResultLauncher<I> { fun launch(input: I) }
//! androidx.activity.result.contract
abstract class ActivityResultContract<I, O>
class ActivityResultContracts { class StartActivityForResult : ActivityResultContract<android.content.Intent, androidx.activity.result.ActivityResult> }
//! androidx.appcompat.app
open class AppCompatActivity : androidx.activity.ComponentActivity { val supportActionBar: ActionBar?
 fun setSupportActionBar(toolbar: androidx.appcompat.widget.Toolbar?)
 open fun onSupportNavigateUp(): Boolean }
abstract class ActionBar { var title: CharSequence?
 var subtitle: CharSequence?
 fun hide()
 fun show()
 fun setDisplayHomeAsUpEnabled(showHomeAsUp: Boolean)
 fun setBackgroundDrawable(d: android.graphics.drawable.Drawable?) }
open class AlertDialog : android.app.Dialog { fun getButton(whichButton: Int): android.widget.Button
 fun setMessage(message: CharSequence)
 open class Builder(context: android.content.Context) { fun setTitle(title: CharSequence?): Builder
 fun setTitle(titleId: Int): Builder
 fun setMessage(message: CharSequence?): Builder
 fun setMessage(messageId: Int): Builder
 fun setIcon(iconId: Int): Builder
 fun setCancelable(cancelable: Boolean): Builder
 fun setView(view: android.view.View): Builder
 fun setView(layoutResId: Int): Builder
 fun setPositiveButton(text: CharSequence, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setPositiveButton(textId: Int, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setNegativeButton(text: CharSequence, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setNegativeButton(textId: Int, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setNeutralButton(text: CharSequence, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setNeutralButton(textId: Int, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setItems(items: Array<String>, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setItems(itemsId: Int, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setSingleChoiceItems(items: Array<String>, checkedItem: Int, listener: android.content.DialogInterface.OnClickListener?): Builder
 fun setMultiChoiceItems(items: Array<String>, checkedItems: BooleanArray?, listener: android.content.DialogInterface.OnMultiChoiceClickListener?): Builder
 fun setOnDismissListener(listener: android.content.DialogInterface.OnDismissListener?): Builder
 fun setOnCancelListener(listener: android.content.DialogInterface.OnCancelListener?): Builder
 fun create(): AlertDialog
 fun show(): AlertDialog } }
class AppCompatDelegate { companion object { const val MODE_NIGHT_YES: Int
 const val MODE_NIGHT_NO: Int
 const val MODE_NIGHT_FOLLOW_SYSTEM: Int
 fun setDefaultNightMode(mode: Int)
 fun getDefaultNightMode(): Int } }
//! androidx.appcompat.widget
open class Toolbar : android.view.ViewGroup { constructor(context: android.content.Context)
 var title: CharSequence?
 var subtitle: CharSequence?
 fun setTitleTextColor(color: Int)
 fun setNavigationOnClickListener(listener: android.view.View.OnClickListener?)
 fun setNavigationIcon(resId: Int)
 fun inflateMenu(resId: Int)
 fun setOnMenuItemClickListener(listener: (android.view.MenuItem) -> Boolean) }
open class SwitchCompat : android.widget.CompoundButton { constructor(context: android.content.Context) }
open class AppCompatButton : android.widget.Button { constructor(context: android.content.Context) }
//! androidx.constraintlayout.widget
open class ConstraintLayout : android.view.ViewGroup { constructor(context: android.content.Context)
 open class LayoutParams(width: Int, height: Int) : android.view.ViewGroup.MarginLayoutParams { var startToStart: Int
 var startToEnd: Int
 var endToEnd: Int
 var endToStart: Int
 var topToTop: Int
 var topToBottom: Int
 var bottomToBottom: Int
 var bottomToTop: Int
 var horizontalBias: Float
 var verticalBias: Float
 companion object { const val PARENT_ID: Int
 const val UNSET: Int } } }
open class Guideline : android.view.View
open class Barrier : android.view.View
open class Group : android.view.View
//! androidx.cardview.widget
open class CardView : android.widget.FrameLayout { constructor(context: android.content.Context)
 var radius: Float
 var cardElevation: Float
 fun setCardBackgroundColor(color: Int) }
//! androidx.recyclerview.widget
open class RecyclerView : android.view.ViewGroup { constructor(context: android.content.Context)
 var adapter: Adapter<*>?
 var layoutManager: LayoutManager?
 fun setHasFixedSize(hasFixedSize: Boolean)
 fun addItemDecoration(decor: ItemDecoration)
 fun scrollToPosition(position: Int)
 fun smoothScrollToPosition(position: Int)
 abstract class Adapter<VH> { abstract fun onCreateViewHolder(parent: android.view.ViewGroup, viewType: Int): VH
 abstract fun onBindViewHolder(holder: VH, position: Int)
 abstract fun getItemCount(): Int
 open fun getItemViewType(position: Int): Int
 fun notifyDataSetChanged()
 fun notifyItemInserted(position: Int)
 fun notifyItemRemoved(position: Int)
 fun notifyItemChanged(position: Int)
 fun notifyItemRangeChanged(positionStart: Int, itemCount: Int)
 fun notifyItemMoved(fromPosition: Int, toPosition: Int) }
 abstract class ViewHolder(itemView: android.view.View) { val itemView: android.view.View
 val adapterPosition: Int
 val bindingAdapterPosition: Int
 val layoutPosition: Int }
 abstract class LayoutManager
 abstract class ItemDecoration
 companion object { const val VERTICAL: Int
 const val HORIZONTAL: Int
 const val NO_POSITION: Int } }
open class LinearLayoutManager : RecyclerView.LayoutManager { constructor(context: android.content.Context)
 constructor(context: android.content.Context, orientation: Int, reverseLayout: Boolean)
 var orientation: Int
 companion object { const val VERTICAL: Int
 const val HORIZONTAL: Int } }
open class GridLayoutManager(context: android.content.Context, spanCount: Int) : LinearLayoutManager { var spanCount: Int }
open class DividerItemDecoration(context: android.content.Context, orientation: Int) : RecyclerView.ItemDecoration { companion object { const val VERTICAL: Int
 const val HORIZONTAL: Int } }
//! androidx.lifecycle
abstract class ViewModel { open fun onCleared() }
val ViewModel.viewModelScope: CoroutineScope
val android.app.Activity.lifecycleScope: CoroutineScope
class ViewModelProvider(owner: Any) { fun <T> get(modelClass: kotlin.reflect.KClass<T>): T }
interface LifecycleOwner
abstract class LiveData<T> { val value: T?
 fun observe(owner: Any, observer: (T) -> Unit)
 fun removeObservers(owner: Any) }
class MutableLiveData<T> : LiveData<T> { constructor()
 constructor(value: T)
 var value: T?
 fun postValue(value: T) }
//! com.google.android.material.snackbar
class Snackbar { fun show()
 fun dismiss()
 fun setAction(text: CharSequence, listener: android.view.View.OnClickListener?): Snackbar
 fun setAction(resId: Int, listener: android.view.View.OnClickListener?): Snackbar
 fun setText(message: CharSequence): Snackbar
 companion object { const val LENGTH_SHORT: Int
 const val LENGTH_LONG: Int
 const val LENGTH_INDEFINITE: Int
 fun make(view: android.view.View, text: CharSequence, duration: Int): Snackbar
 fun make(view: android.view.View, resId: Int, duration: Int): Snackbar } }
//! com.google.android.material.button
open class MaterialButton : androidx.appcompat.widget.AppCompatButton { constructor(context: android.content.Context) }
//! com.google.android.material.textfield
open class TextInputLayout : android.widget.LinearLayout { constructor(context: android.content.Context)
 var error: CharSequence?
 var hint: CharSequence?
 var helperText: CharSequence?
 var isErrorEnabled: Boolean
 val editText: android.widget.EditText? }
open class TextInputEditText : android.widget.EditText { constructor(context: android.content.Context) }
//! com.google.android.material.floatingactionbutton
open class FloatingActionButton : android.widget.ImageButton { constructor(context: android.content.Context) }
//! com.google.android.material.card
open class MaterialCardView : androidx.cardview.widget.CardView { constructor(context: android.content.Context)
 var strokeWidth: Int
 var strokeColor: Int }
//! com.google.android.material.switchmaterial
open class SwitchMaterial : androidx.appcompat.widget.SwitchCompat { constructor(context: android.content.Context) }
//! com.google.android.material.materialswitch
open class MaterialSwitch : androidx.appcompat.widget.SwitchCompat { constructor(context: android.content.Context) }
//! com.google.android.material.slider
open class Slider : android.view.View { constructor(context: android.content.Context)
 var value: Float
 var valueFrom: Float
 var valueTo: Float
 var stepSize: Float
 fun addOnChangeListener(listener: (Slider, Float, Boolean) -> Unit) }
//! com.google.android.material.appbar
open class MaterialToolbar : androidx.appcompat.widget.Toolbar { constructor(context: android.content.Context) }
open class AppBarLayout : android.widget.LinearLayout { constructor(context: android.content.Context) }
//! com.google.android.material.checkbox
open class MaterialCheckBox : android.widget.CheckBox { constructor(context: android.content.Context) }
//! com.google.android.material.radiobutton
open class MaterialRadioButton : android.widget.RadioButton { constructor(context: android.content.Context) }
//! androidx.coordinatorlayout.widget
open class CoordinatorLayout : android.widget.FrameLayout { constructor(context: android.content.Context) }
//! com.google.android.material.dialog
open class MaterialAlertDialogBuilder(context: android.content.Context) : androidx.appcompat.app.AlertDialog.Builder
`
