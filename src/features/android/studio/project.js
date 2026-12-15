// Pliki projektu Android: szablon, pliki startowe zadania i eksport do ZIP.
import { JAVA, MANIFEST, RES } from './resources.js'

export const PACKAGE = 'com.example.aplikacja'
export const SOURCE = `${JAVA}com/example/aplikacja/`
export const MAIN = `${SOURCE}MainActivity.kt`
export const LAYOUT = `${RES}layout/activity_main.xml`
export const STRINGS = `${RES}values/strings.xml`
const NS = 'xmlns:android="http://schemas.android.com/apk/res/android"'
export const APP_NS = `${NS}\n    xmlns:app="http://schemas.android.com/apk/res-auto"\n    xmlns:tools="http://schemas.android.com/tools"`
const indent = (text, size) => text.trim().split('\n').map((line) => line ? ' '.repeat(size) + line : '').join('\n')

// Układ z wybranym kontenerem głównym.
export const layout = (root, attributes, body) => `<?xml version="1.0" encoding="utf-8"?>\n<${root}\n    ${APP_NS}\n    android:id="@+id/main"\n    android:layout_width="match_parent"\n    android:layout_height="match_parent"${attributes ? `\n    ${attributes}` : ''}\n    tools:context=".MainActivity">\n\n${body ? `${indent(body, 4)}\n\n` : ''}</${root}>\n`
export const linear = (body, attributes = 'android:orientation="vertical"\n    android:padding="16dp"') => layout('LinearLayout', attributes, body)
export const constraint = (body) => layout('androidx.constraintlayout.widget.ConstraintLayout', '', body)
export const row = (body) => `<?xml version="1.0" encoding="utf-8"?>\n${body.trim()}\n`
// Klasa aktywności. body to treść klasy, before — deklaracje nad klasą.
export const activity = (imports, body, { name = 'MainActivity', before = '', after = '' } = {}) => `package ${PACKAGE}\n\n${['android.os.Bundle', 'androidx.appcompat.app.AppCompatActivity', ...imports].sort().map((entry) => `import ${entry}`).join('\n')}\n\n${before ? `${before.trim()}\n\n` : ''}class ${name} : AppCompatActivity() {\n${indent(body, 4)}\n}\n${after ? `\n${after.trim()}\n` : ''}`
export const onCreate = (body = '', view = 'activity_main') => `override fun onCreate(savedInstanceState: Bundle?) {\n    super.onCreate(savedInstanceState)\n    setContentView(R.layout.${view})\n${body ? `\n${indent(body, 4)}\n` : ''}}`
export const strings = (entries) => `<resources>\n${Object.entries({ app_name: 'Moja aplikacja', ...entries }).map(([name, value]) => Array.isArray(value) ? `    <string-array name="${name}">\n${value.map((item) => `        <item>${item}</item>`).join('\n')}\n    </string-array>` : `    <string name="${name}">${value}</string>`).join('\n')}\n</resources>\n`
export const manifest = (more = []) => `<?xml version="1.0" encoding="utf-8"?>\n<manifest ${NS}>\n\n    <application\n        android:allowBackup="true"\n        android:icon="@mipmap/ic_launcher"\n        android:label="@string/app_name"\n        android:supportsRtl="true"\n        android:theme="@style/Theme.Aplikacja">\n        <activity\n            android:name=".MainActivity"\n            android:exported="true">\n            <intent-filter>\n                <action android:name="android.intent.action.MAIN" />\n\n                <category android:name="android.intent.category.LAUNCHER" />\n            </intent-filter>\n        </activity>\n${more.map((name) => `        <activity\n            android:name=".${name}"\n            android:exported="false" />\n`).join('')}    </application>\n\n</manifest>\n`
export const themes = (parent = 'Theme.Material3.DayNight') => `<resources>\n    <!-- Motyw aplikacji. NoActionBar na końcu nazwy ukrywa górny pasek. -->\n    <style name="Theme.Aplikacja" parent="${parent}" />\n</resources>\n`
export const BASE_FILES = {
  [MANIFEST]: manifest(),
  [MAIN]: activity([], onCreate()),
  [LAYOUT]: constraint('<TextView\n    android:layout_width="wrap_content"\n    android:layout_height="wrap_content"\n    android:text="Hello World!"\n    app:layout_constraintBottom_toBottomOf="parent"\n    app:layout_constraintEnd_toEndOf="parent"\n    app:layout_constraintStart_toStartOf="parent"\n    app:layout_constraintTop_toTopOf="parent" />'),
  [STRINGS]: strings({}),
  [`${RES}values/colors.xml`]: '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="black">#FF000000</color>\n    <color name="white">#FFFFFFFF</color>\n</resources>\n',
  [`${RES}values/themes.xml`]: themes(),
  'app/build.gradle.kts': `plugins {\n    id("com.android.application")\n    id("org.jetbrains.kotlin.android")\n}\n\nandroid {\n    namespace = "${PACKAGE}"\n    compileSdk = 35\n\n    defaultConfig {\n        applicationId = "${PACKAGE}"\n        minSdk = 24\n        targetSdk = 35\n        versionCode = 1\n        versionName = "1.0"\n    }\n\n    buildFeatures {\n        viewBinding = true\n    }\n    compileOptions {\n        sourceCompatibility = JavaVersion.VERSION_11\n        targetCompatibility = JavaVersion.VERSION_11\n    }\n    kotlinOptions {\n        jvmTarget = "11"\n    }\n}\n\ndependencies {\n    implementation("androidx.core:core-ktx:1.15.0")\n    implementation("androidx.appcompat:appcompat:1.7.0")\n    implementation("com.google.android.material:material:1.12.0")\n    implementation("androidx.activity:activity-ktx:1.9.3")\n    implementation("androidx.constraintlayout:constraintlayout:2.2.0")\n    implementation("androidx.recyclerview:recyclerview:1.3.2")\n    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")\n    implementation("androidx.lifecycle:lifecycle-viewmodel-ktx:2.8.7")\n    implementation("androidx.lifecycle:lifecycle-livedata-ktx:2.8.7")\n    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")\n}\n`,
}
// Pliki potrzebne tylko w prawdziwym Android Studio.
const GRADLE = {
  'build.gradle.kts': 'plugins {\n    id("com.android.application") version "8.7.3" apply false\n    id("org.jetbrains.kotlin.android") version "2.0.21" apply false\n}\n',
  'settings.gradle.kts': 'pluginManagement {\n    repositories {\n        google()\n        mavenCentral()\n        gradlePluginPortal()\n    }\n}\ndependencyResolutionManagement {\n    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)\n    repositories {\n        google()\n        mavenCentral()\n    }\n}\n\nrootProject.name = "Moja aplikacja"\ninclude(":app")\n',
  'gradle.properties': 'org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8\nandroid.useAndroidX=true\nkotlin.code.style=official\nandroid.nonTransitiveRClass=true\n',
  'gradle/wrapper/gradle-wrapper.properties': 'distributionBase=GRADLE_USER_HOME\ndistributionPath=wrapper/dists\ndistributionUrl=https\\://services.gradle.org/distributions/gradle-8.9-bin.zip\nzipStoreBase=GRADLE_USER_HOME\nzipStorePath=wrapper/dists\n',
  [`${RES}mipmap-anydpi-v26/ic_launcher.xml`]: `<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon ${NS}>\n    <background android:drawable="@color/white" />\n    <foreground android:drawable="@drawable/ic_launcher_foreground" />\n</adaptive-icon>\n`,
  [`${RES}mipmap/ic_launcher.xml`]: `<?xml version="1.0" encoding="utf-8"?>\n<layer-list ${NS}>\n    <item android:drawable="@color/white" />\n    <item android:drawable="@drawable/ic_launcher_foreground" />\n</layer-list>\n`,
  [`${RES}drawable/ic_launcher_foreground.xml`]: `<vector ${NS}\n    android:width="108dp"\n    android:height="108dp"\n    android:viewportWidth="108"\n    android:viewportHeight="108">\n    <path\n        android:fillColor="#3DDC84"\n        android:pathData="M34,64a20,20 0,0 1,40 0z" />\n</vector>\n`,
}
// Pełna lista plików startowych zadania lub lekcji.
export const starterFiles = (item) => ({ ...BASE_FILES, ...item.files, [item.main || MAIN]: item.code })
export const asList = (files) => Object.entries(files).map(([name, content]) => ({ name, content }))
const bytesOf = (content) => { const match = /^data:[^,]*?(;base64)?,([\s\S]*)$/.exec(content); if (!match) return new TextEncoder().encode(content); return match[1] ? Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(match[2])) }
export function exportFiles(files) {
  const folder = 'MojaAplikacja/'
  const own = Object.fromEntries(files.map((file) => [file.name, file.content]))
  return Object.entries({ ...GRADLE, ...own }).map(([name, content]) => [folder + name, bytesOf(content)])
}
export const isImage = (name) => /\.(png|jpe?g|webp|gif)$/i.test(name)
export const isText = (file) => !isImage(file.name)
