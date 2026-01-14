import { ref } from 'vue';

// Shared state for connected IoT devices and navigation destination
const connectedDevices = ref([]);
const navigationDestination = ref(null);
const currentUserPosition = ref(null); // Shared user position from map
const triggerDistanceCheck = ref(0); // Counter to trigger checks

export function useDevices() {
  const setNavigationDestination = (destination) => {
    navigationDestination.value = destination;
    
    // Update all connected devices with the new destination
    connectedDevices.value.forEach(device => {
      device.targetLocation = destination;
      device.currentDistance = null;
      // Don't reset isAlerting - let checkDistances handle it
    });
    
    console.log(`✅ Navigation destination set for ${connectedDevices.value.length} devices:`, destination);
    
    // Log each device's target
    connectedDevices.value.forEach(device => {
      console.log(`  - ${device.name}: target set to ${destination.lat}, ${destination.lng}`);
    });
    
    // Trigger immediate distance check
    triggerDistanceCheck.value++;
  };

  const clearNavigationDestination = async () => {
    navigationDestination.value = null;
    
    // Stop alerting and clear destination from all devices
    for (const device of connectedDevices.value) {
      // Stop alerting if currently active
      if (device.isAlerting) {
        try {
          const { BleClient } = await import('@capacitor-community/bluetooth-le');
          const SERVICE_UUID = '12345678-1234-5678-1234-56789abcdef0';
          const COMMAND_CHAR_UUID = '12345678-1234-5678-1234-56789abcdef1';
          
          const data = new DataView(new Uint8Array([48]).buffer); // '0' command
          await BleClient.write(device.id, SERVICE_UUID, COMMAND_CHAR_UUID, data);
          console.log(`Stopped alerting for device ${device.name}`);
        } catch (error) {
          console.error(`Error stopping alert for ${device.name}:`, error);
        }
      }
      
      device.targetLocation = null;
      device.currentDistance = null;
      device.isAlerting = false;
    }
    
    console.log('Navigation cleared for all devices');
  };

  return {
    connectedDevices,
    navigationDestination,
    triggerDistanceCheck,
    setNavigationDestination,
    clearNavigationDestination
  };
}
