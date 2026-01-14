# 🤖 Android Setup Guide

## Prerequisites
- Android Studio installed
- Java JDK (version 17 recommended)

## Step 1: Add Android Platform
```bash
npx cap add android
```

## Step 2: Build the Web Assets
```bash
npm run build
```

## Step 3: Sync Capacitor
```bash
npx cap sync android
```

## Step 4: Open in Android Studio
```bash
npx cap open android
```

## Step 5: Configure Permissions
The app needs these permissions. Add to `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest>
    <!-- Inside <manifest> tag -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.BLUETOOTH" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
    <uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-permission android:name="android.permission.VIBRATE" />
</manifest>
```

## Step 6: Run on Android Device
1. Connect your Android device via USB (with USB debugging enabled)
2. Or use an Android emulator
3. Click the green "Run" button in Android Studio
4. Select your device

## Development Workflow
After making changes to your web code:
```bash
npm run build && npx cap sync android
```

Then rebuild in Android Studio.

## Testing IoT Device Features
The Bluetooth features will only work on a real Android device, not in the browser or emulator.

### What to Test:
1. **Map Navigation**: Should show your real GPS location
2. **Bluetooth Scanning**: Tap the + button in Devices tab
3. **Device Connection**: Connect to your IoT device
4. **Proximity Alerts**: Set a destination and alert distance
5. **Vibration**: Test the alert when you get within range

## Troubleshooting
- **Location not working**: Make sure Location permission is granted in app settings
- **Bluetooth not scanning**: Enable Bluetooth on your device and grant permissions
- **App crashes**: Check Android Studio Logcat for error messages
