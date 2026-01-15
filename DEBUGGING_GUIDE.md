# Debugging Guide - Alert Ranges

## How to Debug the Alert System

### 1. Open Browser Console (Chrome DevTools)
- Right-click on the app → Inspect → Console tab
- Or press `F12` → Console tab

### 2. Check for These Log Messages

#### When Connecting a Device:
```
BLE initialized
Device selected: {deviceId: "...", name: "SDAS-Bluetooth"}
Connected successfully, discovering services...
Available services: [...]
```

#### When Starting Navigation:
```
✅ Navigation destination set for 1 devices: {lat: ..., lng: ..., name: "..."}
  - SDAS-Bluetooth: target set to ..., ...
```

#### Every 3 Seconds (Distance Checking):
```
🔍 === Starting checkDistances ===
Connected devices: [{name: "SDAS-Bluetooth", hasTarget: true, ...}]
📍 Getting GPS position...
✅ Got position: <latitude>, <longitude>
Checking distances for 1 devices
Device SDAS-Bluetooth: distance=27m, early=120m, alert=30m, level=alert, prevLevel=none
🚨 Device SDAS-Bluetooth ENTERING ALERT range (vibrate + buzzer)
✅ Alert command sent successfully
```

#### In Navigation UI (Home.vue):
```
[AlertLevel] Checking devices: [{name: "SDAS-Bluetooth", alertLevel: "alert", ...}]
[AlertLevel] ALERT level detected!
```

### 3. Common Issues & Solutions

#### ❌ Issue: "No devices with targets"
**Problem:** Device doesn't have targetLocation set
**Solution:** 
- Make sure you started navigation AFTER connecting the device
- Or reconnect the device while navigation is active
- Check: `console.log(connectedDevices.value[0].targetLocation)` should show coordinates

#### ❌ Issue: Alert level stays 'none'
**Problem:** Distance calculation or alert level logic not working
**Check:**
1. Is `device.currentDistance` being updated?
2. Is `device.alertLevel` changing from 'none'?
3. Compare `currentDistance` vs `alertDistance` and `earlyWarningDistance`

#### ❌ Issue: Colors not changing
**Problem:** Computed property not reactive
**Check:**
1. Look for `[AlertLevel]` logs in console
2. Verify `alertLevel` is actually changing in devices
3. Try clicking "Test Alert" button to manually verify BLE connection

#### ❌ Issue: Device not vibrating
**Problem:** BLE command not sent or ESP32 not receiving
**Check:**
1. Look for "Sent command" log messages
2. Check ESP32 Serial Monitor for "[BLE] ... command received"
3. Verify ESP32 has the updated code with '2' command support

### 4. Manual Testing Commands

Open Console and type:

```javascript
// Check connected devices
connectedDevices.value

// Check alert levels
connectedDevices.value.map(d => ({ name: d.name, alertLevel: d.alertLevel, distance: d.currentDistance }))

// Force a distance check
checkDistances()

// Check navigation destination
navigationDestination.value
```

### 5. Expected Behavior

#### Distance: 150m, Early: 200m, Alert: 100m
- **Result:** alertLevel = 'early', card = YELLOW, device = VIBRATE ONLY

#### Distance: 50m, Early: 200m, Alert: 100m
- **Result:** alertLevel = 'alert', card = RED + PULSE, device = VIBRATE + BUZZER

#### Distance: 250m, Early: 200m, Alert: 100m
- **Result:** alertLevel = 'none', card = BLUE, device = STOPPED

### 6. Quick Fixes

#### If nothing works:
1. **Clear app data** and reconnect device
2. **Reload the app** (Ctrl+R or Cmd+R)
3. **Check ESP32** - upload the new iot_code.txt
4. **Verify GPS permission** - the app needs location access

#### If colors don't change:
- The computed property relies on `device.alertLevel`
- Make sure Profile.vue is running and updating the devices
- Navigation must be active (isNavigating = true)

#### If device doesn't activate:
- Check Serial Monitor on ESP32 for received commands
- Verify BLE connection is stable
- Try "Test Alert" button first to validate connection

## Step-by-Step Test Process

1. ✅ Connect ESP32 device
2. ✅ Set Early Warning to 200m, Alert to 30m (like in your screenshot)
3. ✅ Go to Map tab
4. ✅ Search for a location
5. ✅ Start navigation
6. ✅ Open Console (F12)
7. ✅ Watch for distance check logs every 3 seconds
8. ✅ As you approach, watch alertLevel change: none → early → alert
9. ✅ Watch navigation card color: blue → yellow → red (pulsing)
10. ✅ Device should vibrate only (early) then vibrate+buzz (alert)

## Expected Console Output

```
🔍 === Starting checkDistances ===
Connected devices: [{name: "SDAS-Bluetooth", hasTarget: true, earlyWarningDistance: 200, alertDistance: 30, alertLevel: "none", currentDistance: null}]
📍 Getting GPS position...
✅ Got position: 14.5995, 120.9842
Checking distances for 1 devices
Device SDAS-Bluetooth: distance=150m, early=200m, alert=30m, level=early, prevLevel=none
⚠️ Device SDAS-Bluetooth ENTERING EARLY WARNING range (vibrate only)
✅ Early warning command sent successfully

[AlertLevel] Checking devices: [{name: "SDAS-Bluetooth", alertLevel: "early", currentDistance: 150, hasTarget: true}]
[AlertLevel] EARLY level detected!

... 3 seconds later ...

🔍 === Starting checkDistances ===
Device SDAS-Bluetooth: distance=25m, early=200m, alert=30m, level=alert, prevLevel=early
🚨 Device SDAS-Bluetooth ENTERING ALERT range (vibrate + buzzer)
✅ Alert command sent successfully

[AlertLevel] Checking devices: [{name: "SDAS-Bluetooth", alertLevel: "alert", currentDistance: 25, hasTarget: true}]
[AlertLevel] ALERT level detected!
```

If you see this output, everything is working! 🎉
