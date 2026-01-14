# 📱 Build APK Without Android Studio

## Problem
The build fails because Android SDK is not properly configured. You have `platform-tools` but need the full SDK.

## Option 1: Install Android Command Line Tools (Easiest)

### Step 1: Download Android Command Line Tools
1. Go to: https://developer.android.com/studio#command-line-tools-only
2. Download "Command line tools only" for Windows
3. Extract to `C:\Android\cmdline-tools\latest\`

### Step 2: Install Required SDK Components
```bash
cd C:\Android\cmdline-tools\latest\bin
sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0"
```

### Step 3: Set ANDROID_HOME
Add to System Environment Variables:
- Variable: `ANDROID_HOME`
- Value: `C:\Android`

### Step 4: Create local.properties
Create file at `C:\Users\Administrator\OneDrive\Desktop\SDAS\android\local.properties`:
```
sdk.dir=C:\\Android
```

### Step 5: Build APK
```bash
cd android
./gradlew assembleDebug
```

APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

---

## Option 2: Use Online Build Service

### Expo EAS Build (Free Tier Available)
1. Install EAS CLI: `npm install -g eas-cli`
2. Create account at expo.dev
3. Configure and build in cloud
4. Download APK when ready

---

## Option 3: Install Android Studio (Full Setup)

1. Download from: https://developer.android.com/studio
2. Install with default settings
3. Open Android Studio > SDK Manager
4. Install: Android 33, Build Tools 33.0.0
5. Set ANDROID_HOME to SDK location
6. Build with: `cd android && ./gradlew assembleDebug`

---

## Quick Fix (If you just want to test)

I can help you set up the local.properties file if you tell me where your Android SDK is installed. Common locations:
- `C:\Users\Administrator\AppData\Local\Android\Sdk`
- `C:\Android`
- `C:\Program Files\Android\Sdk`

Run this to check:
```bash
find /c/Users -name "build-tools" 2>/dev/null | head -5
```
