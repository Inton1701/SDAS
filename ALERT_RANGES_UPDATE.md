# Alert Ranges Update - Implementation Summary

## Overview
Added two-tier alert system with early warning and critical alert ranges, plus dynamic navigation UI that changes color based on proximity.

## Changes Made

### 1. **Profile.vue (IoT Devices Page)**

#### New Features:
- **Two Alert Range Sliders:**
  - 🟡 **Early Warning Range** (50m - 1km): Vibration only
  - 🔴 **Alert Range** (10m - 500m): Vibration + Buzzer
  
- **Alert Logic:**
  - When distance <= Alert Range → Send command '1' (vibrate + buzzer)
  - When distance <= Early Warning Range → Send command '2' (vibrate only)
  - When distance > both ranges → Send command '0' (stop)

#### Device State:
```javascript
{
  earlyWarningDistance: 200, // Default 200m
  alertDistance: 100,        // Default 100m
  alertLevel: 'none'         // 'none', 'early', 'alert'
}
```

### 2. **Home.vue (Navigation Page)**

#### Dynamic Navigation Card Colors:
- **🔵 Blue** (Normal): Outside all alert ranges
- **🟡 Yellow** (Early Warning): Within early warning range
- **🔴 Red + Pulsing** (Critical Alert): Within alert range

#### Features:
- Real-time color changes based on proximity to destination
- Pulsing animation when in critical alert range
- Alert status indicator showing current warning level
- Fixed icon display issues with proper sizing and flex layout

### 3. **IoT Code (ESP32 Firmware)**

#### New Commands:
- **'0' (byte 48)**: Stop all outputs
- **'1' (byte 49)**: Full alert - Vibration + Buzzer
- **'2' (byte 50)**: Early warning - Vibration only (NEW)

#### Implementation:
```cpp
void setVibrateOnly(bool high) {
  digitalWrite(BUZZER_PIN, LOW);           // Buzzer OFF
  digitalWrite(VIBRATION_PIN, high ? HIGH : LOW);
  digitalWrite(LED_PIN, high ? HIGH : LOW);
}
```

#### Pattern State:
```cpp
struct PatternState {
  bool active = false;
  bool outputHigh = false;
  bool vibrateOnly = false;  // NEW: tracks vibrate-only mode
  uint32_t lastToggleMs = 0;
} pattern;
```

### 4. **useDevices.js (Shared State)**

Added `currentUserPosition` export to enable alert level checking in navigation UI.

## How It Works

### Distance Checking Flow:
```
Every 3 seconds:
1. Get current GPS position
2. Calculate distance to destination for each device
3. Determine alert level:
   - distance <= alertDistance → 'alert'
   - distance <= earlyWarningDistance → 'early'  
   - otherwise → 'none'
4. If level changed:
   - Send appropriate BLE command ('0', '1', or '2')
   - Update navigation UI colors
```

### Navigation UI Updates:
```
- Monitors all connected devices' alert levels
- Shows highest priority level (alert > early > none)
- Changes card gradient and adds pulse animation
- Displays alert status message
```

## Testing Instructions

### 1. Upload New IoT Code to ESP32
- Flash the updated `iot_code.txt` to your ESP32 device
- Verify in Serial Monitor that it shows: `"0=Stop, 1=Vibrate+Buzzer, 2=Vibrate Only"`

### 2. Test in App
1. **Connect Device:** Go to Devices tab → Scan and connect to ESP32
2. **Configure Ranges:**
   - Set Early Warning: 200m (yellow slider)
   - Set Alert Range: 100m (red slider)
3. **Set Destination:** Go to Map tab → Search for a location
4. **Navigate:** Start navigation and observe:
   - Navigation card is **blue** when far away
   - Turns **yellow** when within 200m (device vibrates only)
   - Turns **red and pulses** when within 100m (device vibrates + buzzes)

### 3. Manual Test Alert
- In Devices tab, click "Test Alert" to verify device connectivity
- Should trigger 2-second vibrate + buzzer pattern

## Visual Changes

### Device Card (Profile.vue):
```
┌─────────────────────────────────────┐
│  🔷 ESP32 Device        ● Online    │
│  ─────────────────────────────────  │
│  ⚠️  Early Warning (Vibrate Only)   │
│  [━━━━━━○────────────] 200m         │
│  50m                          1km    │
│                                      │
│  🚨 Alert Range (Vibrate + Buzzer)  │
│  [━━○─────────] 100m                │
│  10m              500m               │
│                                      │
│  Current Distance: 150 m            │
│  ⚠️ Early Warning - Approaching!    │
│  ─────────────────────────────────  │
│  [Test Alert]    [Disconnect]       │
└─────────────────────────────────────┘
```

### Navigation Card Colors:
- **Blue**: `linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)`
- **Yellow**: `linear-gradient(135deg, #f59e0b 0%, #d97706 100%)`
- **Red**: `linear-gradient(135deg, #dc2626 0%, #991b1b 100%)` + pulse animation

## Technical Notes

- Alert level transitions are immediate (no debouncing)
- Distance checks run every 3 seconds for battery efficiency
- Navigation destination is shared across all connected devices
- BLE commands are queued and sent sequentially
- Icon display fixed with proper flex-shrink and sizing constraints

## Next Steps

1. Upload updated IoT code to ESP32
2. Test both alert ranges with real navigation
3. Adjust default ranges if needed (in Profile.vue line 253-254)
4. Consider adding haptic feedback in app for alert transitions
