plugins { id("com.android.application") }

android {
    namespace = "com.wentitech.kadr"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.wentitech.kadr"
        minSdk = 29
        targetSdk = 36
        versionCode = 4
        versionName = "1.2.1"
    }
    // Stały klucz testowy: dzięki niemu nowsza wersja instaluje się na starszej bez utraty projektów.
    // To nie jest klucz do Google Play. Do sklepu wygeneruj własny i trzymaj go poza repozytorium.
    signingConfigs.getByName("debug") {
        storeFile = file("kadr-test.keystore")
        storePassword = "android"
        keyAlias = "androiddebugkey"
        keyPassword = "android"
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("debug")
        }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    lint { abortOnError = true; warningsAsErrors = false }
}
