<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>IoT Devices</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="scanForDevices" fill="solid" color="light">
            <ion-icon slot="start" :icon="addCircleOutline"></ion-icon>
            Scan
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="bg-gray-50">
      <!-- Scanning Banner -->
      <div v-if="isScanning" class="bg-blue-600 text-white p-4 text-center">
        <div class="animate-pulse">🔍 Select your ESP32 device from the list...</div>
      </div>

      <!-- Connected Devices -->
      <div class="p-4">
        <h2 class="text-lg font-bold text-gray-800 mb-3 flex items-center">
          <ion-icon :icon="radioOutline" class="text-blue-600 mr-2" style="font-size: 24px;"></ion-icon>
          Connected Devices ({{ connectedDevices.length }})
        </h2>

        <div v-if="connectedDevices.length === 0" class="bg-white rounded-2xl shadow p-6 text-center text-gray-500">
          <ion-icon :icon="bluetoothOutline" class="text-gray-300 mb-4" style="font-size: 80px;"></ion-icon>
          <div class="text-lg font-semibold mb-2">No devices connected</div>
          <div class="text-sm mb-4">Scan for nearby Bluetooth devices</div>
          <ion-button @click="scanForDevices" expand="block" size="large" color="primary">
            <ion-icon slot="start" :icon="addCircleOutline"></ion-icon>
            Scan for Devices
          </ion-button>
        </div>

        <div v-else class="space-y-3">
          <div v-for="device in connectedDevices" :key="device.id" 
               class="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div class="p-4">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center flex-1">
                  <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-3">
                    <ion-icon :icon="bluetoothSharp" class="text-white" style="font-size: 28px;"></ion-icon>
                  </div>
                  <div>
                    <div class="font-bold text-gray-800">{{ device.name }}</div>
                    <div class="text-xs text-gray-500">{{ device.id }}</div>
                  </div>
                </div>
                <div :class="device.status === 'connected' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'" 
                     class="px-3 py-1 rounded-full text-xs font-semibold">
                  {{ device.status === 'connected' ? '● Online' : '● Offline' }}
                </div>
              </div>

              <!-- Alert Settings -->
              <div class="bg-gray-50 rounded-xl p-3 mb-3">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-sm font-semibold text-gray-700">Alert Distance</span>
                  <span class="text-sm font-bold text-blue-600">{{ device.alertDistance }}m</span>
                </div>
                <input 
                  type="range" 
                  v-model="device.alertDistance" 
                  min="10" 
                  max="1000" 
                  step="10"
                  class="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
                />
                <div class="flex justify-between text-xs text-gray-500 mt-1">
                  <span>10m</span>
                  <span>1km</span>
                </div>
              </div>

              <!-- Distance Status -->
              <div v-if="device.currentDistance !== null" class="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-3 mb-3">
                <div class="text-xs text-gray-600 mb-1">Current Distance</div>
                <div class="text-2xl font-bold text-purple-600">{{ formatDistance(device.currentDistance) }}</div>
                <div v-if="device.currentDistance <= device.alertDistance" class="text-xs text-red-600 font-semibold mt-1 animate-pulse">
                  <ion-icon :icon="alertCircleOutline" class="mr-1" style="font-size: 14px; vertical-align: middle;"></ion-icon> Within alert range!
                </div>
              </div>

              <!-- Actions -->
              <div class="flex space-x-2">
                <button 
                  @click="testAlert(device)"
                  style="background-color: #eab308; color: #ffffff; padding: 10px 16px; border-radius: 8px; border: none; flex: 1;"
                  class="font-semibold transition-all">
                  Test Alert
                </button>
                <button 
                  @click="disconnectDevice(device)"
                  style="background-color: #ef4444; color: #ffffff; padding: 10px 16px; border-radius: 8px; border: none;"
                  class="font-semibold transition-all">
                  Disconnect
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Available Devices -->
        <div v-if="availableDevices.length > 0" class="mt-6">
          <h2 class="text-lg font-bold text-gray-800 mb-3">Available Devices</h2>
          <div class="space-y-2">
            <div v-for="device in availableDevices" :key="device.id"
                 @click="connectDevice(device)"
                 class="bg-white rounded-xl shadow p-4 flex items-center justify-between cursor-pointer hover:bg-blue-50 transition-all">
              <div class="flex items-center">
                <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                  <ion-icon :icon="bluetoothOutline" class="text-blue-600" style="font-size: 24px;"></ion-icon>
                </div>
                <div>
                  <div class="font-semibold text-gray-800">{{ device.name }}</div>
                  <div class="text-xs text-gray-500">{{ device.id }}</div>
                </div>
              </div>
              <button 
                style="background-color: #2563eb; color: #ffffff; padding: 8px 16px; border-radius: 8px; border: none;"
                class="text-sm font-semibold">
                Connect
              </button>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButtons,
  IonButton,
  IonIcon
} from '@ionic/vue';
import { addCircleOutline, bluetoothOutline, radioOutline, alertCircleOutline, bluetoothSharp } from 'ionicons/icons';
import { BleClient } from '@capacitor-community/bluetooth-le';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { useDevices } from '../composables/useDevices';

// ESP32 BLE Configuration (matching your IoT device)
const SERVICE_UUID = '12345678-1234-5678-1234-56789abcdef0';
const COMMAND_CHAR_UUID = '12345678-1234-5678-1234-56789abcdef1';

const { connectedDevices, navigationDestination, currentUserPosition } = useDevices();
const availableDevices = ref([]);
const isScanning = ref(false);
let distanceCheckInterval = null;

// Format distance to show meters if < 1km, otherwise km
const formatDistance = (meters) => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  const km = (meters / 1000).toFixed(1);
  return `${km} km`;
};

const scanForDevices = async () => {
  try {
    isScanning.value = true;
    
    // Initialize Bluetooth first
    await BleClient.initialize();
    console.log('BLE initialized');
    
    // Use requestDevice() like the web version - shows native picker dialog
    const device = await BleClient.requestDevice({
      services: [SERVICE_UUID],
      optionalServices: [SERVICE_UUID]
    });
    
    console.log('Device selected:', device);
    
    // Immediately try to connect to the selected device
    if (device) {
      await connectDevice({
        id: device.deviceId,
        name: device.name || 'ESP32 Device'
      });
    }
    
    isScanning.value = false;
    
  } catch (error) {
    console.error('Error requesting device:', error);
    if (error.message && !error.message.includes('cancel')) {
      alert('Error connecting to device. Make sure Bluetooth is enabled and the device is nearby.');
    }
    isScanning.value = false;
  }
};

const connectDevice = async (device) => {
  try {
    console.log('Attempting to connect to:', device.id);
    
    // Connect to the device
    await BleClient.connect(
      device.id,
      (deviceId) => {
        console.log('Device disconnected:', deviceId);
        setConnected(false);
        connectedDevices.value = connectedDevices.value.filter(d => d.id !== deviceId);
      }
    );
    
    console.log('Connected successfully, discovering services...');
    
    // Verify we can access the service and characteristic
    const services = await BleClient.getServices(device.id);
    console.log('Available services:', services);
    
    connectedDevices.value.push({
      id: device.id,
      name: device.name,
      status: 'connected',
      alertDistance: 100, // Default 100m
      currentDistance: null,
      targetLocation: null,
      isAlerting: false // Track if device is currently alerting
    });
    
    // Remove from available list
    availableDevices.value = availableDevices.value.filter(d => d.id !== device.id);
    
    alert(`Connected to ${device.name}! Ready to send commands.`);
  } catch (error) {
    console.error('Error connecting:', error);
    alert('Failed to connect to device: ' + error.message);
  }
};

const disconnectDevice = async (device) => {
  try {
    // Stop alerting before disconnect
    if (device.isAlerting) {
      await sendBleCommand(device.id, '0');
    }
    await BleClient.disconnect(device.id);
    connectedDevices.value = connectedDevices.value.filter(d => d.id !== device.id);
  } catch (error) {
    console.error('Error disconnecting:', error);
  }
};

// Send BLE command to ESP32 device
const sendBleCommand = async (deviceId, command) => {
  try {
    // Convert command to byte value (matching web implementation)
    // '1' = 49, '0' = 48
    const byteValue = command === '1' ? 49 : 48;
    const data = new DataView(new Uint8Array([byteValue]).buffer);
    
    await BleClient.write(
      deviceId,
      SERVICE_UUID,
      COMMAND_CHAR_UUID,
      data
    );
    console.log(`Sent command '${command}' (byte ${byteValue}) to device ${deviceId}`);
  } catch (error) {
    console.error('Error sending BLE command:', error);
    throw error;
  }
};

const testAlert = async (device) => {
  try {
    console.log(`Testing alert for device: ${device.name} (${device.id})`);
    
    // Send '1' to start ESP32 buzzer/vibration pattern
    await sendBleCommand(device.id, '1');
    console.log('Start command sent successfully');
    
    // Stop after 2 seconds
    setTimeout(async () => {
      try {
        await sendBleCommand(device.id, '0');
        console.log('Stop command sent successfully');
      } catch (error) {
        console.error('Error sending stop command:', error);
      }
    }, 2000);
  } catch (error) {
    console.error('Error testing alert:', error);
    alert('Failed to send command to device: ' + error.message);
  }
};

const checkDistances = async () => {
  console.log('🔍 === Starting checkDistances ===');
  console.log('Connected devices:', connectedDevices.value.map(d => ({
    name: d.name,
    hasTarget: !!d.targetLocation,
    alertDistance: d.alertDistance,
    isAlerting: d.isAlerting
  })));
  
  try {
    // Only check if there are connected devices with targets
    const devicesWithTargets = connectedDevices.value.filter(d => d.targetLocation);
    if (devicesWithTargets.length === 0) {
      console.log('⚠️ No devices with targets - exiting early');
      return;
    }

    const position = await Geolocation.getCurrentPosition();
    const { latitude, longitude } = position.coords;
    
    console.log(`Checking distances for ${devicesWithTargets.length} devices at position: ${latitude}, ${longitude}`);
    
    for (const device of connectedDevices.value) {
      if (device.targetLocation) {
        const distance = calculateDistance(
          latitude,
          longitude,
          device.targetLocation.lat,
          device.targetLocation.lng
        );
        
        device.currentDistance = Math.round(distance * 1000); // Convert to meters
        
        // Check if within alert range
        const withinRange = device.currentDistance <= device.alertDistance;
        
        console.log(`Device ${device.name}: distance=${device.currentDistance}m, alertDistance=${device.alertDistance}m, withinRange=${withinRange}, isAlerting=${device.isAlerting}`);
        
        if (withinRange && !device.isAlerting) {
          // Just entered alert range - start alerting
          console.log(`🚨 Device ${device.name} ENTERING alert range (${device.currentDistance}m <= ${device.alertDistance}m)`);
          device.isAlerting = true;
          try {
            await sendBleCommand(device.id, '1'); // Start buzzer/vibration on ESP32
            console.log('✅ Alert command sent successfully');
          } catch (error) {
            console.error('❌ Failed to send alert command:', error);
          }
        } else if (!withinRange && device.isAlerting) {
          // Just left alert range - stop alerting
          console.log(`🔕 Device ${device.name} LEAVING alert range`);
          device.isAlerting = false;
          try {
            await sendBleCommand(device.id, '0'); // Stop buzzer/vibration on ESP32
            console.log('✅ Stop command sent successfully');
          } catch (error) {
            console.error('❌ Failed to send stop command:', error);
          }
        }
      } else {
        // No target location - ensure device is not alerting
        if (device.isAlerting) {
          console.log(`Device ${device.name} stopping alert - no target location`);
          device.isAlerting = false;
          device.currentDistance = null;
          try {
            await sendBleCommand(device.id, '0');
          } catch (error) {
            console.error('Error stopping alert:', error);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error checking distances:', error);
  }
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

onMounted(() => {
  // Check distances every 3 seconds for more responsive alerts
  distanceCheckInterval = setInterval(checkDistances, 3000);
  console.log('Distance checking started - interval every 3 seconds');
  
  // Run initial check immediately
  setTimeout(() => {
    checkDistances();
  }, 1000);
});

// Watch for navigation destination changes and check immediately
watch(navigationDestination, () => {
  console.log('Navigation destination changed - checking distances immediately');
  setTimeout(() => {
    checkDistances();
  }, 1000);
}, { deep: true });

onUnmounted(() => {
  if (distanceCheckInterval) {
    clearInterval(distanceCheckInterval);
  }
});
</script>
