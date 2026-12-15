// Deklaracje biblioteki standardowej Kotlina i Javy znanej symulacji. Z tych samych zapisów korzystają analiza błędów, podpowiedzi i wywołania z nazwanymi argumentami.
// „//! pakiet” ustawia pakiet kolejnych deklaracji. Przed tekstem API czyta je zwykły parser Kotlina.
export const KOTLIN_API = `
//! kotlin
open class Any { open fun equals(other: Any?): Boolean
 open fun hashCode(): Int
 open fun toString(): String }
class Unit
class Nothing
interface Comparable<T> { fun compareTo(other: T): Int }
interface CharSequence { val length: Int }
abstract class Number { fun toInt(): Int
 fun toLong(): Long
 fun toDouble(): Double
 fun toFloat(): Float
 fun toShort(): Short
 fun toByte(): Byte
 fun toChar(): Char }
class Int : Number, Comparable<Int> { fun toString(radix: Int): String
 infix fun and(other: Int): Int
 infix fun or(other: Int): Int
 infix fun xor(other: Int): Int
 infix fun shl(bitCount: Int): Int
 infix fun shr(bitCount: Int): Int
 infix fun ushr(bitCount: Int): Int
 fun inv(): Int
 companion object { const val MAX_VALUE: Int
 const val MIN_VALUE: Int } }
class Long : Number, Comparable<Long> { fun toString(radix: Int): String
 companion object { const val MAX_VALUE: Long
 const val MIN_VALUE: Long } }
class Short : Number, Comparable<Short>
class Byte : Number, Comparable<Byte>
class Double : Number, Comparable<Double> { fun isNaN(): Boolean
 fun isInfinite(): Boolean
 fun isFinite(): Boolean
 companion object { const val MAX_VALUE: Double
 const val MIN_VALUE: Double
 const val NaN: Double
 const val POSITIVE_INFINITY: Double
 const val NEGATIVE_INFINITY: Double } }
class Float : Number, Comparable<Float> { fun isNaN(): Boolean
 companion object { const val MAX_VALUE: Float
 const val MIN_VALUE: Float } }
class Boolean : Comparable<Boolean> { infix fun and(other: Boolean): Boolean
 infix fun or(other: Boolean): Boolean
 infix fun xor(other: Boolean): Boolean
 fun not(): Boolean }
class Char : Comparable<Char> { val code: Int
 fun isDigit(): Boolean
 fun isLetter(): Boolean
 fun isLetterOrDigit(): Boolean
 fun isWhitespace(): Boolean
 fun isUpperCase(): Boolean
 fun isLowerCase(): Boolean
 fun uppercaseChar(): Char
 fun lowercaseChar(): Char
 fun uppercase(): String
 fun lowercase(): String
 fun digitToInt(): Int
 fun digitToIntOrNull(): Int?
 fun toInt(): Int }
fun Int.toChar(): Char
fun Int.digitToChar(): Char
class String : CharSequence, Comparable<String> { fun get(index: Int): Char
 fun plus(other: Any?): String
 companion object { fun format(format: String, vararg args: Any?): String
 fun format(locale: java.util.Locale?, format: String, vararg args: Any?): String } }
fun CharSequence.get(index: Int): Char
fun String.format(vararg args: Any?): String
fun String.format(locale: java.util.Locale?, vararg args: Any?): String
fun CharSequence.isEmpty(): Boolean
fun CharSequence.isNotEmpty(): Boolean
fun CharSequence.isBlank(): Boolean
fun CharSequence.isNotBlank(): Boolean
fun CharSequence?.isNullOrEmpty(): Boolean
fun CharSequence?.isNullOrBlank(): Boolean
fun String?.orEmpty(): String
fun String.ifEmpty(defaultValue: () -> String): String
fun String.ifBlank(defaultValue: () -> String): String
fun CharSequence.trim(): CharSequence
fun String.trim(): String
fun String.trimStart(): String
fun String.trimEnd(): String
fun String.trimIndent(): String
fun String.trimMargin(marginPrefix: String = "|"): String
fun String.uppercase(): String
fun String.lowercase(): String
fun String.toUpperCase(): String
fun String.toLowerCase(): String
fun String.replaceFirstChar(transform: (Char) -> Any): String
fun CharSequence.substring(startIndex: Int): String
fun CharSequence.substring(startIndex: Int, endIndex: Int): String
fun CharSequence.substring(range: IntRange): String
fun String.substringBefore(delimiter: String, missingDelimiterValue: String = ""): String
fun String.substringAfter(delimiter: String, missingDelimiterValue: String = ""): String
fun String.substringBeforeLast(delimiter: String, missingDelimiterValue: String = ""): String
fun String.substringAfterLast(delimiter: String, missingDelimiterValue: String = ""): String
fun String.replace(oldValue: String, newValue: String, ignoreCase: Boolean = false): String
fun String.replace(oldChar: Char, newChar: Char, ignoreCase: Boolean = false): String
fun String.replace(regex: Regex, replacement: String): String
fun String.replaceFirst(oldValue: String, newValue: String, ignoreCase: Boolean = false): String
fun CharSequence.startsWith(prefix: CharSequence, ignoreCase: Boolean = false): Boolean
fun CharSequence.endsWith(suffix: CharSequence, ignoreCase: Boolean = false): Boolean
fun CharSequence.startsWith(char: Char, ignoreCase: Boolean = false): Boolean
fun CharSequence.endsWith(char: Char, ignoreCase: Boolean = false): Boolean
fun CharSequence.contains(other: CharSequence, ignoreCase: Boolean = false): Boolean
fun CharSequence.contains(char: Char, ignoreCase: Boolean = false): Boolean
fun CharSequence.contains(regex: Regex): Boolean
fun CharSequence.indexOf(string: String, startIndex: Int = 0, ignoreCase: Boolean = false): Int
fun CharSequence.indexOf(char: Char, startIndex: Int = 0, ignoreCase: Boolean = false): Int
fun CharSequence.lastIndexOf(string: String, startIndex: Int = 0, ignoreCase: Boolean = false): Int
fun CharSequence.lastIndexOf(char: Char, startIndex: Int = 0, ignoreCase: Boolean = false): Int
fun CharSequence.split(vararg delimiters: String, ignoreCase: Boolean = false, limit: Int = 0): List<String>
fun CharSequence.split(vararg delimiters: Char, ignoreCase: Boolean = false, limit: Int = 0): List<String>
fun CharSequence.split(regex: Regex, limit: Int = 0): List<String>
fun CharSequence.lines(): List<String>
fun String.equals(other: String?, ignoreCase: Boolean = false): Boolean
fun String.compareTo(other: String, ignoreCase: Boolean = false): Int
fun CharSequence.matches(regex: Regex): Boolean
fun CharSequence.repeat(n: Int): String
fun CharSequence.reversed(): CharSequence
fun String.reversed(): String
fun CharSequence.padStart(length: Int, padChar: Char = ' '): String
fun CharSequence.padEnd(length: Int, padChar: Char = ' '): String
fun String.removePrefix(prefix: CharSequence): String
fun String.removeSuffix(suffix: CharSequence): String
fun String.toInt(): Int
fun String.toInt(radix: Int): Int
fun String.toIntOrNull(): Int?
fun String.toIntOrNull(radix: Int): Int?
fun String.toLong(): Long
fun String.toLongOrNull(): Long?
fun String.toDouble(): Double
fun String.toDoubleOrNull(): Double?
fun String.toFloat(): Float
fun String.toFloatOrNull(): Float?
fun String.toBoolean(): Boolean
fun String.toCharArray(): CharArray
fun CharSequence.toList(): List<Char>
fun CharSequence.toSet(): Set<Char>
fun String.toRegex(): Regex
fun CharSequence.first(): Char
fun CharSequence.first(predicate: (Char) -> Boolean): Char
fun CharSequence.last(): Char
fun CharSequence.firstOrNull(): Char?
fun CharSequence.lastOrNull(): Char?
fun CharSequence.random(): Char
fun CharSequence.getOrNull(index: Int): Char?
fun CharSequence.any(predicate: (Char) -> Boolean): Boolean
fun CharSequence.all(predicate: (Char) -> Boolean): Boolean
fun CharSequence.none(predicate: (Char) -> Boolean): Boolean
fun CharSequence.count(): Int
fun CharSequence.count(predicate: (Char) -> Boolean): Int
fun CharSequence.forEach(action: (Char) -> Unit)
fun CharSequence.forEachIndexed(action: (Int, Char) -> Unit)
fun <R> CharSequence.map(transform: (Char) -> R): List<R>
fun <R> CharSequence.mapIndexed(transform: (Int, Char) -> R): List<R>
fun String.filter(predicate: (Char) -> Boolean): String
fun String.filterNot(predicate: (Char) -> Boolean): String
fun String.take(n: Int): String
fun String.takeLast(n: Int): String
fun String.takeWhile(predicate: (Char) -> Boolean): String
fun String.drop(n: Int): String
fun String.dropLast(n: Int): String
fun CharSequence.sumOf(selector: (Char) -> Int): Int
fun CharSequence.chunked(size: Int): List<String>
fun <K> CharSequence.groupBy(keySelector: (Char) -> K): Map<K, List<Char>>
fun CharSequence.withIndex(): Iterable<IndexedValue<Char>>
fun CharSequence.toSortedSet(): MutableSet<Char>
val CharSequence.indices: IntRange
val CharSequence.lastIndex: Int
fun <T> T.toString(): String
infix fun <A, B> A.to(that: B): Pair<A, B>
class Pair<A, B>(val first: A, val second: B) { fun component1(): A
 fun component2(): B
 fun toList(): List<A>
 fun copy(first: A = 0, second: B = 0): Pair<A, B> }
class Triple<A, B, C>(val first: A, val second: B, val third: C) { fun component1(): A
 fun component2(): B
 fun component3(): C }
inline fun <T, R> T.let(block: (T) -> R): R
inline fun <T> T.also(block: (T) -> Unit): T
inline fun <T> T.apply(block: T.() -> Unit): T
inline fun <T, R> T.run(block: T.() -> R): R
inline fun <R> run(block: () -> R): R
inline fun <T, R> with(receiver: T, block: T.() -> R): R
inline fun <T> T.takeIf(predicate: (T) -> Boolean): T?
inline fun <T> T.takeUnless(predicate: (T) -> Boolean): T?
inline fun repeat(times: Int, action: (Int) -> Unit)
fun <T> lazy(initializer: () -> T): Lazy<T>
class Lazy<T> { val value: T }
fun require(value: Boolean)
fun require(value: Boolean, lazyMessage: () -> Any)
fun check(value: Boolean)
fun check(value: Boolean, lazyMessage: () -> Any)
fun <T> requireNotNull(value: T?): T
fun <T> checkNotNull(value: T?): T
fun error(message: Any): Nothing
fun TODO(): Nothing
fun TODO(reason: String): Nothing
fun <R> runCatching(block: () -> R): Result<R>
class Result<T> { val isSuccess: Boolean
 val isFailure: Boolean
 fun getOrNull(): T?
 fun exceptionOrNull(): Throwable?
 fun getOrThrow(): T }
fun <T> Result<T>.getOrDefault(defaultValue: T): T
fun <T> Result<T>.getOrElse(onFailure: (Throwable) -> T): T
fun <T> Result<T>.onSuccess(action: (T) -> Unit): Result<T>
fun <T> Result<T>.onFailure(action: (Throwable) -> Unit): Result<T>
open class Throwable(message: String? = null, cause: Throwable? = null) { open val message: String?
 open val cause: Throwable?
 val localizedMessage: String?
 fun printStackTrace() }
fun Throwable.stackTraceToString(): String
open class Error(message: String? = null, cause: Throwable? = null) : Throwable
open class Exception(message: String? = null, cause: Throwable? = null) : Throwable
open class RuntimeException(message: String? = null, cause: Throwable? = null) : Exception
open class IllegalArgumentException(message: String? = null, cause: Throwable? = null) : RuntimeException
open class IllegalStateException(message: String? = null, cause: Throwable? = null) : RuntimeException
open class NumberFormatException(message: String? = null) : IllegalArgumentException
open class NullPointerException(message: String? = null) : RuntimeException
open class ArithmeticException(message: String? = null) : RuntimeException
open class ClassCastException(message: String? = null) : RuntimeException
open class IndexOutOfBoundsException(message: String? = null) : RuntimeException
open class ArrayIndexOutOfBoundsException(message: String? = null) : IndexOutOfBoundsException
open class NoSuchElementException(message: String? = null) : RuntimeException
open class UnsupportedOperationException(message: String? = null) : RuntimeException
open class ConcurrentModificationException(message: String? = null) : RuntimeException
open class NotImplementedError(message: String? = null) : Error
open class OutOfMemoryError(message: String? = null) : Error
open class StackOverflowError(message: String? = null) : Error
open class UninitializedPropertyAccessException(message: String? = null) : RuntimeException
class Array<T> { val size: Int
 fun get(index: Int): T
 fun set(index: Int, value: T) }
class IntArray(size: Int, init: (Int) -> Int = 0) { val size: Int
 fun get(index: Int): Int
 fun set(index: Int, value: Int) }
class DoubleArray(size: Int, init: (Int) -> Double = 0) { val size: Int
 fun get(index: Int): Double
 fun set(index: Int, value: Double) }
class LongArray(size: Int, init: (Int) -> Long = 0) { val size: Int
 fun get(index: Int): Long
 fun set(index: Int, value: Long) }
class BooleanArray(size: Int, init: (Int) -> Boolean = 0) { val size: Int
 fun get(index: Int): Boolean
 fun set(index: Int, value: Boolean) }
class CharArray(size: Int, init: (Int) -> Char = 0) { val size: Int
 fun get(index: Int): Char
 fun set(index: Int, value: Char) }
fun <T> Array(size: Int, init: (Int) -> T): Array<T>
fun <T> arrayOf(vararg elements: T): Array<T>
fun <T> arrayOfNulls(size: Int): Array<T?>
fun <T> emptyArray(): Array<T>
fun intArrayOf(vararg elements: Int): IntArray
fun doubleArrayOf(vararg elements: Double): DoubleArray
fun longArrayOf(vararg elements: Long): LongArray
fun booleanArrayOf(vararg elements: Boolean): BooleanArray
fun charArrayOf(vararg elements: Char): CharArray
fun CharArray.concatToString(): String
fun IntArray.contentToString(): String
fun IntArray.contentEquals(other: IntArray?): Boolean
fun DoubleArray.contentToString(): String
fun DoubleArray.contentEquals(other: DoubleArray?): Boolean
fun LongArray.contentToString(): String
fun LongArray.contentEquals(other: LongArray?): Boolean
fun BooleanArray.contentToString(): String
fun BooleanArray.contentEquals(other: BooleanArray?): Boolean
fun CharArray.contentToString(): String
fun CharArray.contentEquals(other: CharArray?): Boolean
fun <T> Array<T>.contentToString(): String
fun <T> Array<T>.contentDeepToString(): String
fun <T> Array<T>.contentEquals(other: Array<T>?): Boolean
fun <T> List<T>.binarySearch(element: T): Int
fun <T> compareValues(a: T, b: T): Int
annotation class Deprecated(val message: String)
annotation class Suppress(vararg val names: String)
//! kotlin.io
fun println(message: Any? = "")
fun print(message: Any?)
fun readLine(): String?
fun readln(): String
//! kotlin.math
const val PI: Double
const val E: Double
fun abs(x: Int): Int
fun abs(x: Double): Double
fun abs(x: Float): Float
fun abs(x: Long): Long
fun sqrt(x: Double): Double
fun cbrt(x: Double): Double
fun sin(x: Double): Double
fun cos(x: Double): Double
fun tan(x: Double): Double
fun asin(x: Double): Double
fun acos(x: Double): Double
fun atan(x: Double): Double
fun atan2(y: Double, x: Double): Double
fun hypot(x: Double, y: Double): Double
fun exp(x: Double): Double
fun ln(x: Double): Double
fun log10(x: Double): Double
fun log2(x: Double): Double
fun ceil(x: Double): Double
fun floor(x: Double): Double
fun round(x: Double): Double
fun truncate(x: Double): Double
fun sign(x: Double): Double
fun min(a: Int, b: Int): Int
fun min(a: Double, b: Double): Double
fun min(a: Long, b: Long): Long
fun max(a: Int, b: Int): Int
fun max(a: Double, b: Double): Double
fun max(a: Long, b: Long): Long
fun Double.pow(x: Double): Double
fun Double.pow(n: Int): Double
fun Double.roundToInt(): Int
fun Double.roundToLong(): Long
fun Float.roundToInt(): Int
val Int.absoluteValue: Int
val Double.absoluteValue: Double
//! kotlin.random
open class Random { fun nextInt(): Int
 fun nextInt(until: Int): Int
 fun nextInt(from: Int, until: Int): Int
 fun nextLong(): Long
 fun nextDouble(): Double
 fun nextDouble(from: Double, until: Double): Double
 fun nextFloat(): Float
 fun nextBoolean(): Boolean
 companion object Default : Random }
fun Random(seed: Int): Random
//! kotlin.ranges
interface ClosedRange<T> { val start: T
 val endInclusive: T
 fun contains(value: T): Boolean
 fun isEmpty(): Boolean }
open class IntProgression : Iterable<Int> { val first: Int
 val last: Int
 val step: Int }
class IntRange(start: Int, endInclusive: Int) : IntProgression, ClosedRange<Int>
open class LongProgression : Iterable<Long> { val first: Long
 val last: Long
 val step: Long }
class LongRange(start: Long, endInclusive: Long) : LongProgression, ClosedRange<Long>
open class CharProgression : Iterable<Char> { val first: Char
 val last: Char }
class CharRange(start: Char, endInclusive: Char) : CharProgression, ClosedRange<Char>
infix fun Int.until(to: Int): IntRange
infix fun Long.until(to: Long): LongRange
infix fun Char.until(to: Char): CharRange
infix fun Int.downTo(to: Int): IntProgression
infix fun Char.downTo(to: Char): CharProgression
infix fun IntProgression.step(step: Int): IntProgression
fun IntProgression.reversed(): IntProgression
fun CharProgression.reversed(): CharProgression
fun IntRange.random(): Int
fun CharRange.random(): Char
fun IntRange.random(random: Random): Int
fun <T : Comparable<T>> T.coerceIn(minimumValue: T, maximumValue: T): T
fun Int.coerceIn(range: IntRange): Int
fun <T : Comparable<T>> T.coerceAtLeast(minimumValue: T): T
fun <T : Comparable<T>> T.coerceAtMost(maximumValue: T): T
//! kotlin.collections
interface Iterator<T> { fun hasNext(): Boolean
 fun next(): T }
interface MutableIterator<T> : Iterator<T> { fun remove() }
interface Iterable<T> { fun iterator(): Iterator<T> }
class IndexedValue<T>(val index: Int, val value: T) { fun component1(): Int
 fun component2(): T }
interface Collection<T> : Iterable<T> { val size: Int
 fun isEmpty(): Boolean
 fun contains(element: T): Boolean
 fun containsAll(elements: Collection<T>): Boolean }
interface List<T> : Collection<T> { fun get(index: Int): T
 fun indexOf(element: T): Int
 fun lastIndexOf(element: T): Int
 fun subList(fromIndex: Int, toIndex: Int): List<T> }
interface Set<T> : Collection<T>
interface MutableCollection<T> : Collection<T> { fun add(element: T): Boolean
 fun remove(element: T): Boolean
 fun addAll(elements: Collection<T>): Boolean
 fun removeAll(elements: Collection<T>): Boolean
 fun retainAll(elements: Collection<T>): Boolean
 fun clear()
 fun iterator(): MutableIterator<T> }
interface MutableList<T> : List<T>, MutableCollection<T> { fun set(index: Int, element: T): T
 fun add(index: Int, element: T)
 fun addAll(index: Int, elements: Collection<T>): Boolean
 fun removeAt(index: Int): T }
interface MutableSet<T> : Set<T>, MutableCollection<T>
class ArrayList<T>(initialCapacity: Int = 0) : MutableList<T> { constructor(elements: Collection<T>) }
class HashSet<T>(elements: Collection<T> = 0) : MutableSet<T>
class LinkedHashSet<T>(elements: Collection<T> = 0) : MutableSet<T>
class ArrayDeque<T>(elements: Collection<T> = 0) : MutableList<T> { fun addFirst(element: T)
 fun addLast(element: T)
 fun removeFirst(): T
 fun removeLast(): T
 fun firstOrNull(): T?
 fun lastOrNull(): T? }
interface MapEntry<K, V> { val key: K
 val value: V
 fun component1(): K
 fun component2(): V }
interface Map<K, V> { val size: Int
 val keys: Set<K>
 val values: Collection<V>
 val entries: Set<MapEntry<K, V>>
 fun isEmpty(): Boolean
 fun get(key: K): V?
 fun containsKey(key: K): Boolean
 fun containsValue(value: V): Boolean }
interface MutableMap<K, V> : Map<K, V> { fun put(key: K, value: V): V?
 fun set(key: K, value: V)
 fun remove(key: K): V?
 fun putAll(from: Map<K, V>)
 fun clear() }
class HashMap<K, V> : MutableMap<K, V>
class LinkedHashMap<K, V> : MutableMap<K, V>
fun <T> listOf(vararg elements: T): List<T>
fun <T> listOfNotNull(vararg elements: T?): List<T>
fun <T> mutableListOf(vararg elements: T): MutableList<T>
fun <T> arrayListOf(vararg elements: T): ArrayList<T>
fun <T> emptyList(): List<T>
fun <T> List(size: Int, init: (Int) -> T): List<T>
fun <T> MutableList(size: Int, init: (Int) -> T): MutableList<T>
fun <T> buildList(builderAction: MutableList<T>.() -> Unit): List<T>
fun <T> setOf(vararg elements: T): Set<T>
fun <T> mutableSetOf(vararg elements: T): MutableSet<T>
fun <T> hashSetOf(vararg elements: T): HashSet<T>
fun <T> emptySet(): Set<T>
fun <K, V> mapOf(vararg pairs: Pair<K, V>): Map<K, V>
fun <K, V> mutableMapOf(vararg pairs: Pair<K, V>): MutableMap<K, V>
fun <K, V> hashMapOf(vararg pairs: Pair<K, V>): HashMap<K, V>
fun <K, V> linkedMapOf(vararg pairs: Pair<K, V>): LinkedHashMap<K, V>
fun <K, V> emptyMap(): Map<K, V>
val <T> Collection<T>.indices: IntRange
val <T> List<T>.lastIndex: Int
val <T> Array<T>.indices: IntRange
val <T> Array<T>.lastIndex: Int
val IntArray.indices: IntRange
val IntArray.lastIndex: Int
fun <T> Collection<T>.isNotEmpty(): Boolean
fun <T> Collection<T>?.isNullOrEmpty(): Boolean
fun <T> List<T>?.orEmpty(): List<T>
fun <T> Iterable<T>.forEach(action: (T) -> Unit)
fun <T> Iterable<T>.forEachIndexed(action: (Int, T) -> Unit)
fun <T> Iterable<T>.onEach(action: (T) -> Unit): List<T>
fun <T, R> Iterable<T>.map(transform: (T) -> R): List<R>
fun <T, R> Iterable<T>.mapIndexed(transform: (Int, T) -> R): List<R>
fun <T, R> Iterable<T>.mapNotNull(transform: (T) -> R?): List<R>
fun <T, R> Iterable<T>.flatMap(transform: (T) -> Iterable<R>): List<R>
fun <T> Iterable<Iterable<T>>.flatten(): List<T>
fun <T> Iterable<T>.filter(predicate: (T) -> Boolean): List<T>
fun <T> Iterable<T>.filterNot(predicate: (T) -> Boolean): List<T>
fun <T> Iterable<T>.filterIndexed(predicate: (Int, T) -> Boolean): List<T>
fun <T> Iterable<T?>.filterNotNull(): List<T>
fun <R> Iterable<Any?>.filterIsInstance(): List<R>
fun <T> Iterable<T>.any(): Boolean
fun <T> Iterable<T>.any(predicate: (T) -> Boolean): Boolean
fun <T> Iterable<T>.all(predicate: (T) -> Boolean): Boolean
fun <T> Iterable<T>.none(): Boolean
fun <T> Iterable<T>.none(predicate: (T) -> Boolean): Boolean
fun <T> Iterable<T>.count(): Int
fun <T> Iterable<T>.count(predicate: (T) -> Boolean): Int
fun <T> Iterable<T>.find(predicate: (T) -> Boolean): T?
fun <T> Iterable<T>.findLast(predicate: (T) -> Boolean): T?
fun <T> Iterable<T>.first(): T
fun <T> Iterable<T>.first(predicate: (T) -> Boolean): T
fun <T> Iterable<T>.firstOrNull(): T?
fun <T> Iterable<T>.firstOrNull(predicate: (T) -> Boolean): T?
fun <T> Iterable<T>.last(): T
fun <T> Iterable<T>.last(predicate: (T) -> Boolean): T
fun <T> Iterable<T>.lastOrNull(): T?
fun <T> Iterable<T>.lastOrNull(predicate: (T) -> Boolean): T?
fun <T> Iterable<T>.single(): T
fun <T> Iterable<T>.single(predicate: (T) -> Boolean): T
fun <T> Iterable<T>.singleOrNull(): T?
fun <T> Iterable<T>.contains(element: T): Boolean
fun <T> List<T>.getOrNull(index: Int): T?
fun <T> List<T>.getOrElse(index: Int, defaultValue: (Int) -> T): T
fun <T> List<T>.elementAt(index: Int): T
fun <T> Iterable<T>.indexOfFirst(predicate: (T) -> Boolean): Int
fun <T> Iterable<T>.indexOfLast(predicate: (T) -> Boolean): Int
fun <T> Iterable<T>.sum(): T
fun <T, R> Iterable<T>.sumOf(selector: (T) -> R): R
fun <T> Iterable<T>.average(): Double
fun <T> Iterable<T>.max(): T
fun <T> Iterable<T>.min(): T
fun <T> Iterable<T>.maxOrNull(): T?
fun <T> Iterable<T>.minOrNull(): T?
fun <T, R> Iterable<T>.maxBy(selector: (T) -> R): T
fun <T, R> Iterable<T>.minBy(selector: (T) -> R): T
fun <T, R> Iterable<T>.maxByOrNull(selector: (T) -> R): T?
fun <T, R> Iterable<T>.minByOrNull(selector: (T) -> R): T?
fun <T, R> Iterable<T>.maxOf(selector: (T) -> R): R
fun <T, R> Iterable<T>.minOf(selector: (T) -> R): R
fun <T> Iterable<T>.sorted(): List<T>
fun <T> Iterable<T>.sortedDescending(): List<T>
fun <T, R> Iterable<T>.sortedBy(selector: (T) -> R?): List<T>
fun <T, R> Iterable<T>.sortedByDescending(selector: (T) -> R?): List<T>
fun <T> Iterable<T>.sortedWith(comparator: Comparator<T>): List<T>
fun <T> Iterable<T>.reversed(): List<T>
fun <T> Iterable<T>.shuffled(): List<T>
fun <T> Iterable<T>.shuffled(random: Random): List<T>
fun <T> Iterable<T>.distinct(): List<T>
fun <T, K> Iterable<T>.distinctBy(selector: (T) -> K): List<T>
fun <T> Collection<T>.random(): T
fun <T> Collection<T>.random(random: Random): T
fun <T> Collection<T>.randomOrNull(): T?
fun <T> Iterable<T>.take(n: Int): List<T>
fun <T> List<T>.takeLast(n: Int): List<T>
fun <T> Iterable<T>.takeWhile(predicate: (T) -> Boolean): List<T>
fun <T> Iterable<T>.drop(n: Int): List<T>
fun <T> List<T>.dropLast(n: Int): List<T>
fun <T> Iterable<T>.dropWhile(predicate: (T) -> Boolean): List<T>
fun <T> List<T>.slice(indices: IntRange): List<T>
fun <T> Iterable<T>.chunked(size: Int): List<List<T>>
fun <T> Iterable<T>.windowed(size: Int, step: Int = 1, partialWindows: Boolean = false): List<List<T>>
fun <T, R> Iterable<T>.zip(other: Iterable<R>): List<Pair<T, R>>
fun <T> Iterable<T>.zipWithNext(): List<Pair<T, T>>
fun <T> Iterable<T>.withIndex(): Iterable<IndexedValue<T>>
fun <T> Iterable<T>.partition(predicate: (T) -> Boolean): Pair<List<T>, List<T>>
fun <T, K> Iterable<T>.groupBy(keySelector: (T) -> K): Map<K, List<T>>
fun <T, K, V> Iterable<T>.groupBy(keySelector: (T) -> K, valueTransform: (T) -> V): Map<K, List<V>>
fun <T, K, V> Iterable<T>.associate(transform: (T) -> Pair<K, V>): Map<K, V>
fun <T, K> Iterable<T>.associateBy(keySelector: (T) -> K): Map<K, T>
fun <T, V> Iterable<T>.associateWith(valueSelector: (T) -> V): Map<T, V>
fun <T, R> Iterable<T>.fold(initial: R, operation: (R, T) -> R): R
fun <T> Iterable<T>.reduce(operation: (T, T) -> T): T
fun <T> Iterable<T>.joinToString(separator: CharSequence = ", ", prefix: CharSequence = "", postfix: CharSequence = "", limit: Int = -1, truncated: CharSequence = "...", transform: (T) -> CharSequence = 0): String
fun <T> Iterable<T>.toList(): List<T>
fun <T> Iterable<T>.toMutableList(): MutableList<T>
fun <T> Iterable<T>.toSet(): Set<T>
fun <T> Iterable<T>.toMutableSet(): MutableSet<T>
fun <T> Iterable<T>.toSortedSet(): MutableSet<T>
fun <T> Iterable<T>.toHashSet(): HashSet<T>
fun <K, V> Iterable<Pair<K, V>>.toMap(): Map<K, V>
fun <T> Collection<T>.toTypedArray(): Array<T>
fun Collection<Int>.toIntArray(): IntArray
fun <T> Collection<T>.plus(element: T): List<T>
fun <T> Collection<T>.minus(element: T): List<T>
infix fun <T> Iterable<T>.union(other: Iterable<T>): Set<T>
infix fun <T> Iterable<T>.intersect(other: Iterable<T>): Set<T>
infix fun <T> Iterable<T>.subtract(other: Iterable<T>): Set<T>
fun <T> Iterable<T>.asSequence(): Sequence<T>
interface Sequence<T> : Iterable<T>
fun <T> generateSequence(seed: T?, nextFunction: (T) -> T?): Sequence<T>
fun <T> MutableList<T>.sort()
fun <T> MutableList<T>.sortDescending()
fun <T, R> MutableList<T>.sortBy(selector: (T) -> R?)
fun <T, R> MutableList<T>.sortByDescending(selector: (T) -> R?)
fun <T> MutableList<T>.sortWith(comparator: Comparator<T>)
fun <T> MutableList<T>.reverse()
fun <T> MutableList<T>.shuffle()
fun <T> MutableList<T>.fill(value: T)
fun <T> MutableList<T>.removeFirst(): T
fun <T> MutableList<T>.removeLast(): T
fun <T> MutableList<T>.removeAll(predicate: (T) -> Boolean): Boolean
fun <T> MutableList<T>.removeIf(filter: (T) -> Boolean): Boolean
fun <K, V> Map<K, V>.getOrDefault(key: K, defaultValue: V): V
fun <K, V> Map<K, V>.getOrElse(key: K, defaultValue: () -> V): V
fun <K, V> Map<K, V>.getValue(key: K): V
fun <K, V> MutableMap<K, V>.getOrPut(key: K, defaultValue: () -> V): V
fun <K, V> Map<K, V>.isNotEmpty(): Boolean
fun <K, V> Map<K, V>.contains(key: K): Boolean
fun <K, V> Map<K, V>.forEach(action: (MapEntry<K, V>) -> Unit)
fun <K, V, R> Map<K, V>.map(transform: (MapEntry<K, V>) -> R): List<R>
fun <K, V> Map<K, V>.filter(predicate: (MapEntry<K, V>) -> Boolean): Map<K, V>
fun <K, V> Map<K, V>.filterKeys(predicate: (K) -> Boolean): Map<K, V>
fun <K, V> Map<K, V>.filterValues(predicate: (V) -> Boolean): Map<K, V>
fun <K, V, R> Map<K, V>.mapValues(transform: (MapEntry<K, V>) -> R): Map<K, R>
fun <K, V, R> Map<K, V>.mapKeys(transform: (MapEntry<K, V>) -> R): Map<R, V>
fun <K, V> Map<K, V>.any(predicate: (MapEntry<K, V>) -> Boolean): Boolean
fun <K, V> Map<K, V>.all(predicate: (MapEntry<K, V>) -> Boolean): Boolean
fun <K, V> Map<K, V>.count(predicate: (MapEntry<K, V>) -> Boolean): Int
fun <K, V, R> Map<K, V>.maxByOrNull(selector: (MapEntry<K, V>) -> R): MapEntry<K, V>?
fun <K, V, R> Map<K, V>.minByOrNull(selector: (MapEntry<K, V>) -> R): MapEntry<K, V>?
fun <K, V> Map<K, V>.toList(): List<Pair<K, V>>
fun <K, V> Map<K, V>.toMap(): Map<K, V>
fun <K, V> Map<K, V>.toMutableMap(): MutableMap<K, V>
fun <K, V> Map<K, V>.toSortedMap(): Map<K, V>
fun <K, V> Map<K, V>.plus(pair: Pair<K, V>): Map<K, V>
fun <K, V> Map<K, V>.minus(key: K): Map<K, V>
//! kotlin.comparisons
fun <T> compareBy(vararg selectors: (T) -> Any?): Comparator<T>
fun <T> compareByDescending(selector: (T) -> Any?): Comparator<T>
fun <T> Comparator<T>.thenBy(selector: (T) -> Any?): Comparator<T>
fun <T> Comparator<T>.thenByDescending(selector: (T) -> Any?): Comparator<T>
fun <T> Comparator<T>.reversed(): Comparator<T>
fun <T> maxOf(a: T, b: T): T
fun <T> maxOf(a: T, b: T, c: T): T
fun <T> minOf(a: T, b: T): T
fun <T> minOf(a: T, b: T, c: T): T
fun interface Comparator<T> { fun compare(a: T, b: T): Int }
//! kotlin.text
class Regex(pattern: String) { constructor(pattern: String, option: RegexOption)
 val pattern: String
 infix fun matches(input: CharSequence): Boolean
 fun containsMatchIn(input: CharSequence): Boolean
 fun find(input: CharSequence, startIndex: Int = 0): MatchResult?
 fun findAll(input: CharSequence): Sequence<MatchResult>
 fun replace(input: CharSequence, replacement: String): String
 fun matchEntire(input: CharSequence): MatchResult? }
enum class RegexOption { IGNORE_CASE, MULTILINE }
interface MatchResult { val value: String
 val groupValues: List<String>
 val range: IntRange }
class StringBuilder(content: String = "") : CharSequence { fun append(value: Any?): StringBuilder
 fun appendLine(value: Any? = ""): StringBuilder
 fun insert(index: Int, value: Any?): StringBuilder
 fun reverse(): StringBuilder
 fun deleteCharAt(index: Int): StringBuilder
 fun clear(): StringBuilder
 fun setLength(length: Int)
 fun setCharAt(index: Int, char: Char) }
fun buildString(builderAction: StringBuilder.() -> Unit): String
//! java.lang
open class StringIndexOutOfBoundsException(message: String? = null) : IndexOutOfBoundsException
open class InstantiationException(message: String? = null) : Exception
open class ClassNotFoundException(message: String? = null) : Exception
open class AbstractMethodError(message: String? = null) : Error
open class NoSuchFieldError(message: String? = null) : Error
open class NoSuchMethodError(message: String? = null) : Error
class System { companion object { fun currentTimeMillis(): Long
 fun nanoTime(): Long
 fun exit(status: Int) } }
class Math { companion object { val PI: Double
 fun random(): Double
 fun abs(a: Int): Int
 fun abs(a: Double): Double
 fun sqrt(a: Double): Double
 fun pow(a: Double, b: Double): Double
 fun round(a: Double): Long
 fun floor(a: Double): Double
 fun ceil(a: Double): Double
 fun max(a: Int, b: Int): Int
 fun max(a: Double, b: Double): Double
 fun min(a: Int, b: Int): Int
 fun min(a: Double, b: Double): Double
 fun sin(a: Double): Double
 fun cos(a: Double): Double
 fun toRadians(a: Double): Double } }
fun interface Runnable { fun run() }
open class Thread(target: Runnable? = null) : Runnable { open fun run()
 fun start()
 fun interrupt()
 fun join()
 val isAlive: Boolean
 var name: String
 companion object { fun sleep(millis: Long)
 fun currentThread(): Thread } }
open class InterruptedException(message: String? = null) : Exception
//! kotlin.concurrent
fun thread(start: Boolean = true, block: () -> Unit): Thread
//! java.io
open class IOException(message: String? = null) : Exception
open class FileNotFoundException(message: String? = null) : IOException
interface Serializable
//! java.util
class Locale(language: String, country: String = "") { constructor(language: String)
 val language: String
 companion object { val US: Locale
 val ENGLISH: Locale
 val UK: Locale
 val GERMANY: Locale
 val ROOT: Locale
 fun getDefault(): Locale
 fun forLanguageTag(tag: String): Locale } }
class Date(time: Long = 0) { constructor()
 var time: Long
 fun before(other: Date): Boolean
 fun after(other: Date): Boolean }
class Calendar { var time: Date
 var timeInMillis: Long
 var firstDayOfWeek: Int
 fun get(field: Int): Int
 fun set(field: Int, value: Int)
 fun set(year: Int, month: Int, date: Int)
 fun set(year: Int, month: Int, date: Int, hourOfDay: Int, minute: Int)
 fun add(field: Int, amount: Int)
 fun getActualMaximum(field: Int): Int
 companion object { fun getInstance(): Calendar
 const val YEAR: Int
 const val MONTH: Int
 const val DAY_OF_MONTH: Int
 const val DATE: Int
 const val DAY_OF_WEEK: Int
 const val DAY_OF_YEAR: Int
 const val HOUR: Int
 const val HOUR_OF_DAY: Int
 const val MINUTE: Int
 const val SECOND: Int
 const val MILLISECOND: Int
 const val MONDAY: Int
 const val TUESDAY: Int
 const val WEDNESDAY: Int
 const val THURSDAY: Int
 const val FRIDAY: Int
 const val SATURDAY: Int
 const val SUNDAY: Int } }
class UUID { companion object { fun randomUUID(): UUID } }
//! java.text
class SimpleDateFormat(pattern: String, locale: Locale = 0) { fun format(date: Any): String
 fun parse(source: String): Date? }
class DecimalFormat(pattern: String) { fun format(number: Number): String }
//! java.util.concurrent
class TimeUnit { companion object { val SECONDS: TimeUnit } }
//! kotlinx.coroutines
interface CoroutineScope
interface Job { val isActive: Boolean
 val isCompleted: Boolean
 val isCancelled: Boolean
 fun cancel()
 suspend fun join() }
interface Deferred<T> : Job { suspend fun await(): T }
interface CoroutineDispatcher
class Dispatchers { companion object { val Main: CoroutineDispatcher
 val IO: CoroutineDispatcher
 val Default: CoroutineDispatcher } }
fun CoroutineScope(context: CoroutineDispatcher): CoroutineScope
fun MainScope(): CoroutineScope
fun CoroutineScope.launch(context: CoroutineDispatcher = 0, block: suspend CoroutineScope.() -> Unit): Job
fun <T> CoroutineScope.async(context: CoroutineDispatcher = 0, block: suspend CoroutineScope.() -> T): Deferred<T>
fun CoroutineScope.cancel()
val CoroutineScope.isActive: Boolean
suspend fun delay(timeMillis: Long)
suspend fun <T> withContext(context: CoroutineDispatcher, block: suspend CoroutineScope.() -> T): T
class CancellationException(message: String? = null) : IllegalStateException
`
// Pakiety widoczne bez importu.
export const DEFAULT_IMPORTS = new Set(['kotlin', 'kotlin.io', 'kotlin.collections', 'kotlin.ranges', 'kotlin.comparisons', 'kotlin.text', 'java.lang'])
