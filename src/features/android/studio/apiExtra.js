// Klasy biblioteczne zapisane w Kotlinie razem z działaniem. Wykonuje je ten sam interpreter co kod ucznia.
export const EXTRA_API = `
//! java.util
abstract class TimerTask : Runnable {
    internal var odwolane: Boolean = false
    abstract override fun run()
    fun cancel(): Boolean { val bylo = odwolane; odwolane = true; return !bylo }
}
class Timer {
    private var zatrzymany: Boolean = false
    constructor()
    constructor(isDaemon: Boolean)
    constructor(name: String)
    constructor(name: String, isDaemon: Boolean)
    private fun uruchom(task: TimerTask, delay: Long, period: Long) {
        if (zatrzymany) throw IllegalStateException("Timer already cancelled.")
        if (delay < 0) throw IllegalArgumentException("Negative delay.")
        thread {
            Thread.sleep(delay)
            while (!zatrzymany && !task.odwolane) {
                task.run()
                if (period <= 0) break
                Thread.sleep(period)
            }
        }
    }
    fun schedule(task: TimerTask, delay: Long) { uruchom(task, delay, 0) }
    fun schedule(task: TimerTask, delay: Long, period: Long) {
        if (period <= 0) throw IllegalArgumentException("Non-positive period.")
        uruchom(task, delay, period)
    }
    fun scheduleAtFixedRate(task: TimerTask, delay: Long, period: Long) { schedule(task, delay, period) }
    fun cancel() { zatrzymany = true }
    fun purge(): Int = 0
}
//! kotlin.concurrent
fun timerTask(action: TimerTask.() -> Unit): TimerTask = object : TimerTask() { override fun run() { action() } }
fun timer(name: String? = null, daemon: Boolean = false, initialDelay: Long = 0L, period: Long, action: TimerTask.() -> Unit): Timer {
    val nowy = Timer()
    nowy.schedule(timerTask(action), initialDelay, period)
    return nowy
}
fun fixedRateTimer(name: String? = null, daemon: Boolean = false, initialDelay: Long = 0L, period: Long, action: TimerTask.() -> Unit): Timer = timer(name, daemon, initialDelay, period, action)
fun Timer.schedule(delay: Long, action: TimerTask.() -> Unit): TimerTask { val task = timerTask(action); this.schedule(task, delay); return task }
fun Timer.schedule(delay: Long, period: Long, action: TimerTask.() -> Unit): TimerTask { val task = timerTask(action); this.schedule(task, delay, period); return task }
//! java.time
class DateTimeException(message: String? = null) : RuntimeException(message)
enum class DayOfWeek { MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY;
    val value: Int get() = ordinal + 1
    fun plus(days: Long): DayOfWeek = DayOfWeek.of(((ordinal + days) % 7 + 7).toInt() % 7 + 1)
    companion object { fun of(dayOfWeek: Int): DayOfWeek = DayOfWeek.values()[dayOfWeek - 1] }
}
enum class Month { JANUARY, FEBRUARY, MARCH, APRIL, MAY, JUNE, JULY, AUGUST, SEPTEMBER, OCTOBER, NOVEMBER, DECEMBER;
    val value: Int get() = ordinal + 1
    companion object { fun of(month: Int): Month = Month.values()[month - 1] }
}
class LocalDate private constructor(val year: Int, val monthValue: Int, val dayOfMonth: Int) : Comparable<LocalDate> {
    val month: Month get() = Month.of(monthValue)
    val dayOfWeek: DayOfWeek get() = DayOfWeek.of(((toEpochDay() + 3) % 7 + 7).toInt() % 7 + 1)
    val dayOfYear: Int get() = (toEpochDay() - LocalDate.of(year, 1, 1).toEpochDay()).toInt() + 1
    val isLeapYear: Boolean get() = LocalDate.dni(year, 2) == 29
    fun lengthOfMonth(): Int = LocalDate.dni(year, monthValue)
    fun lengthOfYear(): Int = if (isLeapYear) 366 else 365
    fun toEpochDay(): Long {
        val y = if (monthValue <= 2) year - 1 else year
        val era = (if (y >= 0) y else y - 399) / 400
        val rok = y - era * 400
        val dzien = (153 * (monthValue + (if (monthValue > 2) -3 else 9)) + 2) / 5 + dayOfMonth - 1
        return era * 146097L + rok * 365L + rok / 4 - rok / 100 + dzien - 719468L
    }
    fun plusDays(daysToAdd: Long): LocalDate = LocalDate.ofEpochDay(toEpochDay() + daysToAdd)
    fun minusDays(daysToSubtract: Long): LocalDate = plusDays(-daysToSubtract)
    fun plusWeeks(weeksToAdd: Long): LocalDate = plusDays(weeksToAdd * 7)
    fun minusWeeks(weeksToSubtract: Long): LocalDate = plusDays(-weeksToSubtract * 7)
    fun plusMonths(monthsToAdd: Long): LocalDate {
        val razem = year * 12L + monthValue - 1 + monthsToAdd
        val rok = (razem / 12).toInt()
        val miesiac = (razem % 12).toInt() + 1
        return LocalDate.of(rok, miesiac, minOf(dayOfMonth, LocalDate.dni(rok, miesiac)))
    }
    fun minusMonths(monthsToSubtract: Long): LocalDate = plusMonths(-monthsToSubtract)
    fun plusYears(yearsToAdd: Long): LocalDate = plusMonths(yearsToAdd * 12)
    fun minusYears(yearsToSubtract: Long): LocalDate = plusMonths(-yearsToSubtract * 12)
    fun withDayOfMonth(dayOfMonth: Int): LocalDate = LocalDate.of(year, monthValue, dayOfMonth)
    fun withMonth(month: Int): LocalDate = LocalDate.of(year, month, minOf(dayOfMonth, LocalDate.dni(year, month)))
    fun withYear(year: Int): LocalDate = LocalDate.of(year, monthValue, minOf(dayOfMonth, LocalDate.dni(year, monthValue)))
    fun isBefore(other: LocalDate): Boolean = compareTo(other) < 0
    fun isAfter(other: LocalDate): Boolean = compareTo(other) > 0
    fun isEqual(other: LocalDate): Boolean = compareTo(other) == 0
    fun atTime(hour: Int, minute: Int): LocalDateTime = LocalDateTime.of(year, monthValue, dayOfMonth, hour, minute)
    fun atStartOfDay(): LocalDateTime = atTime(0, 0)
    fun until(end: LocalDate): java.time.Period = java.time.Period.between(this, end)
    fun format(formatter: java.time.format.DateTimeFormatter): String = formatter.format(this)
    override fun compareTo(other: LocalDate): Int = toEpochDay().compareTo(other.toEpochDay())
    override fun equals(other: Any?): Boolean = other is LocalDate && other.toEpochDay() == toEpochDay()
    override fun hashCode(): Int = (year and -2048) xor ((year shl 11) + (monthValue shl 6) + dayOfMonth)
    override fun toString(): String = "%04d-%02d-%02d".format(Locale.ROOT, year, monthValue, dayOfMonth)
    companion object {
        internal fun dni(year: Int, month: Int): Int = when (month) { 2 -> if (year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)) 29 else 28
            4, 6, 9, 11 -> 30
            else -> 31 }
        fun of(year: Int, month: Int, dayOfMonth: Int): LocalDate {
            if (month !in 1..12) throw DateTimeException("Invalid value for MonthOfYear (valid values 1 - 12): $month")
            if (dayOfMonth !in 1..31) throw DateTimeException("Invalid value for DayOfMonth (valid values 1 - 28/31): $dayOfMonth")
            if (dayOfMonth > dni(year, month)) throw DateTimeException("Invalid date '\${Month.of(month)} $dayOfMonth'")
            return LocalDate(year, month, dayOfMonth)
        }
        fun ofEpochDay(epochDay: Long): LocalDate {
            val z = epochDay + 719468L
            val era = (if (z >= 0) z else z - 146096L) / 146097L
            val doe = z - era * 146097L
            val yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365
            val doy = doe - (365 * yoe + yoe / 4 - yoe / 100)
            val mp = (5 * doy + 2) / 153
            val miesiac = (if (mp < 10) mp + 3 else mp - 9).toInt()
            return LocalDate((yoe + era * 400 + (if (miesiac <= 2) 1 else 0)).toInt(), miesiac, (doy - (153 * mp + 2) / 5 + 1).toInt())
        }
        fun now(): LocalDate = LocalDateTime.now().toLocalDate()
        fun parse(text: CharSequence): LocalDate = parse(text, java.time.format.DateTimeFormatter.ISO_LOCAL_DATE)
        fun parse(text: CharSequence, formatter: java.time.format.DateTimeFormatter): LocalDate {
            val pola = formatter.odczytaj(text.toString())
            return try { of(pola['y'] ?: 1970, pola['M'] ?: 1, pola['d'] ?: 1) } catch (e: DateTimeException) { throw java.time.format.DateTimeParseException("Text '$text' could not be parsed: \${e.message}") }
        }
    }
}
class LocalTime private constructor(val hour: Int, val minute: Int, val second: Int) : Comparable<LocalTime> {
    fun toSecondOfDay(): Int = hour * 3600 + minute * 60 + second
    fun plusSeconds(secondstoAdd: Long): LocalTime = LocalTime.ofSecondOfDay(((toSecondOfDay() + secondstoAdd) % 86400 + 86400) % 86400)
    fun minusSeconds(secondsToSubtract: Long): LocalTime = plusSeconds(-secondsToSubtract)
    fun plusMinutes(minutesToAdd: Long): LocalTime = plusSeconds(minutesToAdd * 60)
    fun minusMinutes(minutesToSubtract: Long): LocalTime = plusSeconds(-minutesToSubtract * 60)
    fun plusHours(hoursToAdd: Long): LocalTime = plusSeconds(hoursToAdd * 3600)
    fun minusHours(hoursToSubtract: Long): LocalTime = plusSeconds(-hoursToSubtract * 3600)
    fun isBefore(other: LocalTime): Boolean = compareTo(other) < 0
    fun isAfter(other: LocalTime): Boolean = compareTo(other) > 0
    fun format(formatter: java.time.format.DateTimeFormatter): String = formatter.format(this)
    override fun compareTo(other: LocalTime): Int = toSecondOfDay().compareTo(other.toSecondOfDay())
    override fun equals(other: Any?): Boolean = other is LocalTime && other.toSecondOfDay() == toSecondOfDay()
    override fun hashCode(): Int = toSecondOfDay()
    override fun toString(): String = if (second == 0) "%02d:%02d".format(Locale.ROOT, hour, minute) else "%02d:%02d:%02d".format(Locale.ROOT, hour, minute, second)
    companion object {
        val MIDNIGHT: LocalTime = LocalTime(0, 0, 0)
        val NOON: LocalTime = LocalTime(12, 0, 0)
        fun of(hour: Int, minute: Int): LocalTime = of(hour, minute, 0)
        fun of(hour: Int, minute: Int, second: Int): LocalTime {
            if (hour !in 0..23) throw DateTimeException("Invalid value for HourOfDay (valid values 0 - 23): $hour")
            if (minute !in 0..59) throw DateTimeException("Invalid value for MinuteOfHour (valid values 0 - 59): $minute")
            if (second !in 0..59) throw DateTimeException("Invalid value for SecondOfMinute (valid values 0 - 59): $second")
            return LocalTime(hour, minute, second)
        }
        fun ofSecondOfDay(secondOfDay: Long): LocalTime = LocalTime((secondOfDay / 3600).toInt(), (secondOfDay / 60 % 60).toInt(), (secondOfDay % 60).toInt())
        fun now(): LocalTime = LocalDateTime.now().toLocalTime()
        fun parse(text: CharSequence): LocalTime = parse(text, if (text.count { it == ':' } == 2) java.time.format.DateTimeFormatter.ISO_LOCAL_TIME else java.time.format.DateTimeFormatter.ofPattern("HH:mm"))
        fun parse(text: CharSequence, formatter: java.time.format.DateTimeFormatter): LocalTime {
            val pola = formatter.odczytaj(text.toString())
            return try { of(pola['H'] ?: pola['h'] ?: 0, pola['m'] ?: 0, pola['s'] ?: 0) } catch (e: DateTimeException) { throw java.time.format.DateTimeParseException("Text '$text' could not be parsed: \${e.message}") }
        }
    }
}
class LocalDateTime private constructor(private val data: LocalDate, private val czas: LocalTime) : Comparable<LocalDateTime> {
    val year: Int get() = data.year
    val monthValue: Int get() = data.monthValue
    val month: Month get() = data.month
    val dayOfMonth: Int get() = data.dayOfMonth
    val dayOfWeek: DayOfWeek get() = data.dayOfWeek
    val dayOfYear: Int get() = data.dayOfYear
    val hour: Int get() = czas.hour
    val minute: Int get() = czas.minute
    val second: Int get() = czas.second
    fun toLocalDate(): LocalDate = data
    fun toLocalTime(): LocalTime = czas
    internal fun sekundy(): Long = data.toEpochDay() * 86400L + czas.toSecondOfDay()
    fun plusSeconds(seconds: Long): LocalDateTime { val razem = sekundy() + seconds; val dzien = Math.floor(razem / 86400.0).toLong(); return LocalDateTime(LocalDate.ofEpochDay(dzien), LocalTime.ofSecondOfDay(razem - dzien * 86400L)) }
    fun minusSeconds(seconds: Long): LocalDateTime = plusSeconds(-seconds)
    fun plusMinutes(minutes: Long): LocalDateTime = plusSeconds(minutes * 60)
    fun minusMinutes(minutes: Long): LocalDateTime = plusSeconds(-minutes * 60)
    fun plusHours(hours: Long): LocalDateTime = plusSeconds(hours * 3600)
    fun minusHours(hours: Long): LocalDateTime = plusSeconds(-hours * 3600)
    fun plusDays(days: Long): LocalDateTime = LocalDateTime(data.plusDays(days), czas)
    fun minusDays(days: Long): LocalDateTime = plusDays(-days)
    fun plusWeeks(weeks: Long): LocalDateTime = plusDays(weeks * 7)
    fun plusMonths(months: Long): LocalDateTime = LocalDateTime(data.plusMonths(months), czas)
    fun minusMonths(months: Long): LocalDateTime = plusMonths(-months)
    fun plusYears(years: Long): LocalDateTime = LocalDateTime(data.plusYears(years), czas)
    fun isBefore(other: LocalDateTime): Boolean = compareTo(other) < 0
    fun isAfter(other: LocalDateTime): Boolean = compareTo(other) > 0
    fun format(formatter: java.time.format.DateTimeFormatter): String = formatter.format(this)
    override fun compareTo(other: LocalDateTime): Int = sekundy().compareTo(other.sekundy())
    override fun equals(other: Any?): Boolean = other is LocalDateTime && other.sekundy() == sekundy()
    override fun hashCode(): Int = data.hashCode() xor czas.hashCode()
    override fun toString(): String = "\${data}T$czas"
    companion object {
        fun now(): LocalDateTime { val k = java.util.Calendar.getInstance(); return of(k.get(1), k.get(2) + 1, k.get(5), k.get(11), k.get(12), k.get(13)) }
        fun of(year: Int, month: Int, dayOfMonth: Int, hour: Int, minute: Int): LocalDateTime = of(year, month, dayOfMonth, hour, minute, 0)
        fun of(year: Int, month: Int, dayOfMonth: Int, hour: Int, minute: Int, second: Int): LocalDateTime = LocalDateTime(LocalDate.of(year, month, dayOfMonth), LocalTime.of(hour, minute, second))
        fun of(date: LocalDate, time: LocalTime): LocalDateTime = LocalDateTime(date, time)
        fun parse(text: CharSequence, formatter: java.time.format.DateTimeFormatter): LocalDateTime = LocalDateTime(LocalDate.parse(text, formatter), LocalTime.parse(text, formatter))
    }
}
class Period private constructor(val years: Int, val months: Int, val days: Int) {
    fun toTotalMonths(): Long = years * 12L + months
    override fun toString(): String = if (years == 0 && months == 0 && days == 0) "P0D" else "P" + (if (years != 0) "\${years}Y" else "") + (if (months != 0) "\${months}M" else "") + (if (days != 0) "\${days}D" else "")
    companion object {
        fun between(startDateInclusive: LocalDate, endDateExclusive: LocalDate): java.time.Period {
            var miesiace = (endDateExclusive.year - startDateInclusive.year) * 12 + endDateExclusive.monthValue - startDateInclusive.monthValue
            var dni = endDateExclusive.dayOfMonth - startDateInclusive.dayOfMonth
            if (miesiace > 0 && dni < 0) { miesiace--; dni = (endDateExclusive.toEpochDay() - startDateInclusive.plusMonths(miesiace.toLong()).toEpochDay()).toInt() }
            else if (miesiace < 0 && dni > 0) { miesiace++; dni -= endDateExclusive.lengthOfMonth() }
            return java.time.Period(miesiace / 12, miesiace % 12, dni)
        }
    }
}
//! java.time.temporal
enum class ChronoUnit(private val sekundy: Long) { SECONDS(1L), MINUTES(60L), HOURS(3600L), DAYS(86400L), WEEKS(604800L), MONTHS(0L), YEARS(0L);
    fun between(start: Any, end: Any): Long {
        if (start is LocalTime && end is LocalTime) return (end.toSecondOfDay() - start.toSecondOfDay()) / sekundy
        val a = if (start is LocalDate) start.atStartOfDay() else start as LocalDateTime
        val b = if (end is LocalDate) end.atStartOfDay() else end as LocalDateTime
        if (sekundy > 0L) return (b.sekundy() - a.sekundy()) / sekundy
        var koniec = b.toLocalDate()
        if (b > a && b.toLocalTime() < a.toLocalTime()) koniec = koniec.minusDays(1)
        if (b < a && b.toLocalTime() > a.toLocalTime()) koniec = koniec.plusDays(1)
        val miesiace = java.time.Period.between(a.toLocalDate(), koniec).toTotalMonths()
        return if (this == ChronoUnit.YEARS) miesiace / 12 else miesiace
    }
}
//! java.time.format
class DateTimeParseException(message: String? = null) : RuntimeException(message)
class DateTimeFormatter private constructor(private val wzor: String, private val jezyk: Locale) {
    fun withLocale(locale: Locale): DateTimeFormatter = DateTimeFormatter(wzor, locale)
    fun format(temporal: Any): String {
        val k = java.util.Calendar.getInstance()
        if (temporal is LocalDate) k.set(temporal.year, temporal.monthValue - 1, temporal.dayOfMonth, 0, 0)
        else if (temporal is LocalTime) { k.set(2000, 0, 1, temporal.hour, temporal.minute); k.set(13, temporal.second) }
        else if (temporal is LocalDateTime) { k.set(temporal.year, temporal.monthValue - 1, temporal.dayOfMonth, temporal.hour, temporal.minute); k.set(13, temporal.second) }
        if (temporal is LocalDate && Regex("[Hhmsa]").containsMatchIn(wzor.replace(Regex("'[^']*'"), ""))) throw IllegalArgumentException("Unsupported field: HourOfDay")
        if (temporal is LocalTime && Regex("[yuMLdE]").containsMatchIn(wzor.replace(Regex("'[^']*'"), ""))) throw IllegalArgumentException("Unsupported field: DayOfMonth")
        return java.text.SimpleDateFormat(wzor.replace('u', 'y'), jezyk).format(k.time)
    }
    internal fun odczytaj(tekst: String): Map<Char, Int> {
        val pola = mutableMapOf<Char, Int>()
        val blad = "Text '$tekst' could not be parsed at index "
        var i = 0
        var w = 0
        while (w < wzor.length) {
            val znak = wzor[w]
            if (znak == '\\'') { w++; while (w < wzor.length && wzor[w] != '\\'') { if (i >= tekst.length || tekst[i] != wzor[w]) throw DateTimeParseException(blad + i); i++; w++ }; w++; continue }
            if (!znak.isLetter()) { if (i >= tekst.length || tekst[i] != znak) throw DateTimeParseException(blad + i); i++; w++; continue }
            var ile = 0
            while (w < wzor.length && wzor[w] == znak) { ile++; w++ }
            var cyfry = ""
            val limit = if (ile == 1) 2 else ile
            while (i < tekst.length && cyfry.length < limit && tekst[i].isDigit()) { cyfry += tekst[i]; i++ }
            if (cyfry.length < ile) throw DateTimeParseException(blad + (i - cyfry.length))
            pola[if (znak == 'u') 'y' else znak] = cyfry.toInt() + (if (znak == 'y' && ile == 2) 2000 else 0)
        }
        if (i < tekst.length) throw DateTimeParseException("Text '$tekst' could not be parsed, unparsed text found at index $i")
        return pola
    }
    companion object {
        val ISO_LOCAL_DATE: DateTimeFormatter = DateTimeFormatter("yyyy-MM-dd", Locale.ROOT)
        val ISO_DATE: DateTimeFormatter = DateTimeFormatter("yyyy-MM-dd", Locale.ROOT)
        val ISO_LOCAL_TIME: DateTimeFormatter = DateTimeFormatter("HH:mm:ss", Locale.ROOT)
        fun ofPattern(pattern: String): DateTimeFormatter = DateTimeFormatter(pattern, Locale.getDefault())
        fun ofPattern(pattern: String, locale: Locale): DateTimeFormatter = DateTimeFormatter(pattern, locale)
    }
}
//! androidx.recyclerview.widget
class DiffUtil {
    abstract class ItemCallback<T> {
        abstract fun areItemsTheSame(oldItem: T, newItem: T): Boolean
        abstract fun areContentsTheSame(oldItem: T, newItem: T): Boolean
    }
}
abstract class ListAdapter<T, VH>(diffCallback: DiffUtil.ItemCallback<T>) : RecyclerView.Adapter<VH>() {
    private var elementy: List<T> = emptyList<T>()
    val currentList: List<T> get() = elementy
    fun submitList(list: List<T>?) { elementy = list ?: emptyList<T>(); notifyDataSetChanged() }
    fun getItem(position: Int): T = elementy[position]
    override fun getItemCount(): Int = elementy.size
}
`
