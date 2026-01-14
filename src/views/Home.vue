<template>
  <ion-page>
    <!-- Map Container -->
    <div class="relative w-full h-full">
      <!-- Map -->
      <div ref="mapContainer" class="w-full h-full"></div>
      
      <!-- Navigation Mode - Turn Instructions -->
      <div v-if="isNavigating && currentInstruction" class="absolute top-4 left-4 right-4 z-[1000]">
        <div class="bg-gradient-to-r from-blue-600 to-blue-700 rounded-3xl shadow-2xl p-6 text-white">
          <div class="flex items-center mb-3">
            <div class="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mr-4">
              <ion-icon :icon="getTurnIcon(currentInstruction.type)" class="text-blue-600" style="font-size: 48px;"></ion-icon>
            </div>
            <div class="flex-1">
              <div class="text-sm opacity-90">In {{ currentInstruction.distance }}</div>
              <div class="text-2xl font-bold">{{ currentInstruction.instruction }}</div>
            </div>
          </div>
          <div class="flex justify-between items-center text-sm">
            <div>
              <span class="opacity-75">ETA:</span>
              <span class="font-bold ml-1">{{ navigationETA }}</span>
            </div>
            <div>
              <span class="opacity-75">Distance:</span>
              <span class="font-bold ml-1">{{ remainingDistance }}</span>
            </div>
            <button @click="stopNavigation" style="background-color: #ef4444; color: #ffffff; padding: 10px 16px; border-radius: 8px; border: none;" class="font-semibold">
              Exit
            </button>
          </div>
        </div>
      </div>

      <!-- Search Bar (when not navigating) -->
      <div v-else class="absolute top-4 left-4 right-4 z-[1000]">
        <div class="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <!-- From Location -->
          <div class="flex items-center p-4 border-b border-gray-200">
            <div class="w-3 h-3 bg-blue-600 rounded-full mr-3"></div>
            <input 
              v-model="fromLocation"
              type="text" 
              placeholder="Your location"
              class="flex-1 outline-none text-gray-800 placeholder-gray-400 font-semibold"
              disabled
            />
          </div>
          
          <!-- To Location -->
          <div class="flex items-center p-4">
            <div class="w-3 h-3 bg-red-600 rounded-full mr-3"></div>
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Where to?"
              class="flex-1 outline-none text-gray-800 placeholder-gray-400"
              @focus="showSearchResults = true"
              @input="searchLocation"
            />
            <button @click="searchLocation" class="ml-3">
              <ion-icon :icon="searchOutline" class="text-blue-600" style="font-size: 24px;"></ion-icon>
            </button>
          </div>
          
          <!-- Search Results -->
          <div v-if="showSearchResults && searchQuery" class="border-t border-gray-200 max-h-80 overflow-y-auto">
            <!-- Loading state -->
            <div v-if="isSearching" class="p-4 text-center text-gray-500">
              <div class="animate-spin inline-block w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full"></div>
              <div class="mt-2">Searching...</div>
            </div>
            
            <!-- No results -->
            <div v-else-if="filteredResults.length === 0" class="p-4 text-center text-gray-500">
              No places found. Try a different search.
            </div>
            
            <!-- Results list -->
            <div v-else v-for="result in filteredResults" :key="result.id" 
                 @click="selectDestination(result)"
                 class="p-4 hover:bg-blue-50 cursor-pointer border-b border-gray-100 transition-colors">
              <div class="flex items-start justify-between">
                <div class="flex items-start flex-1">
                  <ion-icon :icon="locationOutline" class="text-red-500 mr-3 mt-1" style="font-size: 20px;"></ion-icon>
                  <div class="flex-1">
                    <div class="font-semibold text-gray-800">{{ result.name }}</div>
                    <div class="text-sm text-gray-500 line-clamp-2">{{ result.address }}</div>
                  </div>
                </div>
                <div class="ml-3 text-right flex-shrink-0">
                  <div class="text-sm font-bold text-blue-600">{{ result.distance }}</div>
                  <div class="text-xs text-gray-400 capitalize">{{ result.placeType }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Current Location Button (only when not navigating) -->
      <button 
        v-if="!isNavigating"
        @click="centerOnUser"
        :disabled="trackingLocation"
        :class="trackingLocation ? 'bg-blue-600 text-white' : 'bg-white text-blue-600'"
        class="absolute right-4 bottom-32 z-[1000] w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all">
        <ion-icon v-if="!trackingLocation" :icon="navigateCircleOutline" style="font-size: 28px;"></ion-icon>
        <ion-icon v-else :icon="navigateCircleOutline" class="animate-pulse" style="font-size: 28px;"></ion-icon>
      </button>

      <!-- Speed Display (during navigation) -->
      <div v-if="isNavigating && currentPosition" class="absolute left-4 bottom-32 z-[1000] bg-gradient-to-br from-purple-600 to-blue-600 text-white rounded-2xl shadow-2xl p-4">
        <div class="text-xs opacity-75">Current Speed</div>
        <div class="text-3xl font-bold">{{ currentPosition.speed || 0 }}</div>
        <div class="text-sm opacity-90">km/h</div>
      </div>

      <!-- Route Preview Card (before navigation starts) -->
      <div v-if="routePreview && !isNavigating" class="absolute bottom-24 left-4 right-4 z-[1000]">
        <div class="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <!-- Route Options -->
          <div v-for="(route, index) in routes" :key="index" 
               @click="selectRoute(index)"
               :class="selectedRouteIndex === index ? 'bg-blue-50 border-l-4 border-blue-600' : 'border-l-4 border-transparent'"
               class="p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-all">
            <div class="flex justify-between items-center">
              <div>
                <div class="text-2xl font-bold text-gray-800">{{ route.duration }}</div>
                <div class="text-sm text-gray-600">{{ route.distance }} • {{ route.type }}</div>
              </div>
              <div class="text-right">
                <div v-if="route.traffic" class="text-sm font-semibold" :class="route.traffic === 'low' ? 'text-green-600' : route.traffic === 'medium' ? 'text-yellow-600' : 'text-red-600'">
                  <ion-icon :icon="ellipse" class="mr-1" style="font-size: 8px; vertical-align: middle;"></ion-icon>
                  {{ route.traffic === 'low' ? 'Light' : route.traffic === 'medium' ? 'Moderate' : 'Heavy' }} traffic
                </div>
              </div>
            </div>
          </div>
          
          <!-- Start Button -->
          <div class="p-4" style="background: linear-gradient(to right, #2563eb, #1d4ed8);">
            <button @click="startNavigation" style="background-color: #ffffff; color: #2563eb; padding: 16px; border-radius: 16px; border: none; width: 100%; font-size: 18px;" class="font-bold transition-all">
              Start Navigation
            </button>
            <button @click="clearRoute" style="color: #ffffff; background: transparent; border: none; width: 100%; padding: 8px; margin-top: 8px;" class="font-semibold">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  </ion-page>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { IonPage, IonIcon } from '@ionic/vue';
import { searchOutline, locationOutline, navigateCircleOutline, ellipse, arrowForwardOutline, arrowBackOutline, arrowUpOutline, returnUpBackOutline, checkmarkCircleOutline, carOutline, syncOutline, gitBranchOutline, stopCircleOutline } from 'ionicons/icons';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Geolocation } from '@capacitor/geolocation';
import { useDevices } from '../composables/useDevices';

const { setNavigationDestination, clearNavigationDestination, currentUserPosition } = useDevices();

// Mapbox token
mapboxgl.accessToken = 'pk.eyJ1IjoiaW50b24wMSIsImEiOiJjbWtjc3h5cnAwNDc5M2txb2MwY2Q0bzl6In0.Sn4sPYyqF02sM0MBnsodtQ';

const mapContainer = ref(null);
const searchQuery = ref('');
const fromLocation = ref('Your current location');
const showSearchResults = ref(false);
const trackingLocation = ref(false);
const currentPosition = ref(null);
const isNavigating = ref(false);
const routePreview = ref(false);
const selectedRouteIndex = ref(0);
const routes = ref([]);
const currentInstruction = ref(null);
const navigationSteps = ref([]);
const currentStepIndex = ref(0);
const destinationCoords = ref(null);

let map = null;
let userMarker = null;
let destinationMarker = null;
let watchId = null;
let markers = [];
let routeLayerId = 'route';

const sampleLocations = [
  { id: 1, name: 'Central Park', address: 'New York, NY 10024', lat: 40.785091, lng: -73.968285 },
  { id: 2, name: 'Times Square', address: 'Manhattan, NY 10036', lat: 40.758896, lng: -73.985130 },
  { id: 3, name: 'Statue of Liberty', address: 'New York, NY 10004', lat: 40.689247, lng: -74.044502 },
  { id: 4, name: 'Empire State Building', address: '350 5th Ave, New York, NY', lat: 40.748817, lng: -73.985428 },
  { id: 5, name: 'Brooklyn Bridge', address: 'New York, NY 10038', lat: 40.706086, lng: -73.996864 },
];

const filteredResults = ref([]);
const isSearching = ref(false);

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance < 1 ? `${(distance * 1000).toFixed(0)} m` : `${distance.toFixed(1)} km`;
};

const toggleMenu = () => {
  console.log('Menu toggled');
};

const searchLocation = async () => {
  if (!searchQuery.value || searchQuery.value.length < 2) {
    filteredResults.value = [];
    return;
  }
  
  isSearching.value = true;
  
  try {
    // Use Mapbox Geocoding API for real place search including POIs
    const proximity = currentPosition.value ? `${currentPosition.value.longitude},${currentPosition.value.latitude}` : '';
    const types = 'poi,address,place,locality,neighborhood,postcode'; // Include all types
    
    // Determine country based on proximity or default to Philippines
    const country = 'PH'; // Philippines - change this if needed
    
    const response = await fetch(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery.value)}.json?` +
      `access_token=${mapboxgl.accessToken}&` +
      `types=${types}&` +
      `${proximity ? `proximity=${proximity}&` : ''}` +
      `country=${country}&` +
      `limit=20&` +
      `fuzzyMatch=true&` +
      `language=en`
    );
    
    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      filteredResults.value = data.features.map((feature, index) => {
        const [lng, lat] = feature.center;
        let distance = 'N/A';
        
        // Calculate distance from current location
        if (currentPosition.value) {
          distance = calculateDistance(
            currentPosition.value.latitude,
            currentPosition.value.longitude,
            lat,
            lng
          );
        }
        
        return {
          id: index,
          name: feature.text,
          address: feature.place_name,
          lat: lat,
          lng: lng,
          distance: distance,
          placeType: feature.place_type[0]
        };
      });
    } else {
      // If no results, try a global search without country restriction
      const globalResponse = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery.value)}.json?` +
        `access_token=${mapboxgl.accessToken}&` +
        `types=${types}&` +
        `${proximity ? `proximity=${proximity}&` : ''}` +
        `limit=20&` +
        `fuzzyMatch=true&` +
        `language=en`
      );
      
      const globalData = await globalResponse.json();
      
      if (globalData.features && globalData.features.length > 0) {
        filteredResults.value = globalData.features.map((feature, index) => {
          const [lng, lat] = feature.center;
          let distance = 'N/A';
          
          if (currentPosition.value) {
            distance = calculateDistance(
              currentPosition.value.latitude,
              currentPosition.value.longitude,
              lat,
              lng
            );
          }
          
          return {
            id: index,
            name: feature.text,
            address: feature.place_name,
            lat: lat,
            lng: lng,
            distance: distance,
            placeType: feature.place_type[0]
          };
        });
      } else {
        filteredResults.value = [];
      }
    }
  } catch (error) {
    console.error('Error searching location:', error);
    filteredResults.value = [];
  } finally {
    isSearching.value = false;
  }
};

const selectDestination = async (location) => {
  showSearchResults.value = false;
  destinationCoords.value = { lng: location.lng, lat: location.lat, name: location.name };
  
  // Update IoT devices with the new destination
  setNavigationDestination({ lat: location.lat, lng: location.lng, name: location.name });
  
  // Remove previous destination marker
  if (destinationMarker) {
    destinationMarker.remove();
  }
  
  // Add destination marker
  const el = document.createElement('div');
  el.className = 'destination-marker';
  el.innerHTML = '📍';
  el.style.fontSize = '30px';
  
  destinationMarker = new mapboxgl.Marker({ element: el })
    .setLngLat([location.lng, location.lat])
    .setPopup(new mapboxgl.Popup().setHTML(`<b>${location.name}</b><br>${location.address}`))
    .addTo(map);
  
  // Calculate route
  await calculateRoute(location);
};

const calculateRoute = async (destination) => {
  if (!currentPosition.value) {
    alert('Please wait for GPS location');
    return;
  }
  
  const start = [currentPosition.value.longitude, currentPosition.value.latitude];
  const end = [destination.lng, destination.lat];
  
  try {
    // Fetch route from Mapbox Directions API
    const response = await fetch(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${start[0]},${start[1]};${end[0]},${end[1]}?alternatives=true&steps=true&geometries=geojson&access_token=${mapboxgl.accessToken}`
    );
    
    const data = await response.json();
    
    if (data.routes && data.routes.length > 0) {
      // Process multiple route options
      routes.value = data.routes.map((route, index) => ({
        duration: formatDuration(route.duration),
        distance: formatDistance(route.distance),
        type: index === 0 ? 'Fastest' : index === 1 ? 'Alternative' : 'Scenic',
        traffic: index === 0 ? 'low' : index === 1 ? 'medium' : 'high',
        geometry: route.geometry,
        steps: route.legs[0].steps
      }));
      
      // Show route preview
      routePreview.value = true;
      selectedRouteIndex.value = 0;
      
      // Draw first route on map
      drawRoute(routes.value[0].geometry);
      
      // Fit map to route
      const coordinates = routes.value[0].geometry.coordinates;
      const bounds = coordinates.reduce((bounds, coord) => {
        return bounds.extend(coord);
      }, new mapboxgl.LngLatBounds(coordinates[0], coordinates[0]));
      
      map.fitBounds(bounds, {
        padding: { top: 100, bottom: 300, left: 50, right: 50 }
      });
    }
  } catch (error) {
    console.error('Error calculating route:', error);
    alert('Could not calculate route. Please try again.');
  }
};

const drawRoute = (geometry) => {
  // Remove existing route layer
  if (map.getLayer(routeLayerId)) {
    map.removeLayer(routeLayerId);
    map.removeSource(routeLayerId);
  }
  
  // Add route layer
  map.addSource(routeLayerId, {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: {},
      geometry: geometry
    }
  });
  
  map.addLayer({
    id: routeLayerId,
    type: 'line',
    source: routeLayerId,
    layout: {
      'line-join': 'round',
      'line-cap': 'round'
    },
    paint: {
      'line-color': '#3b82f6',
      'line-width': 8,
      'line-opacity': 0.8
    }
  });
};

const selectRoute = (index) => {
  selectedRouteIndex.value = index;
  drawRoute(routes.value[index].geometry);
};

const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${minutes}min`;
  }
  return `${minutes} min`;
};

const formatDistance = (meters) => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  const km = (meters / 1000).toFixed(1);
  return `${km} km`;
};

const centerOnUser = async () => {
  try {
    trackingLocation.value = true;
    
    // Request permissions
    const permission = await Geolocation.checkPermissions();
    if (permission.location !== 'granted') {
      await Geolocation.requestPermissions();
    }
    
    // Get current position
    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    });
    
    const { latitude, longitude, accuracy, speed } = position.coords;
    
    currentPosition.value = {
      latitude,
      longitude,
      accuracy,
      speed: speed ? (speed * 3.6).toFixed(1) : 0 // Convert m/s to km/h
    };
    
    // Update or create user marker
    if (userMarker) {
      userMarker.setLngLat([longitude, latitude]);
    } else {
      const el = document.createElement('div');
      el.className = 'user-location-marker';
      el.style.width = '20px';
      el.style.height = '20px';
      el.style.background = '#4285f4';
      el.style.border = '3px solid white';
      el.style.borderRadius = '50%';
      el.style.boxShadow = '0 0 10px rgba(0,0,0,0.3)';
      
      userMarker = new mapboxgl.Marker({ element: el })
        .setLngLat([longitude, latitude])
        .addTo(map);
    }
    
    // Fly to user location
    map.flyTo({
      center: [longitude, latitude],
      zoom: 15,
      essential: true
    });
    
    // Start watching position
    startWatchingPosition();
    
  } catch (error) {
    console.error('Error getting location:', error);
    trackingLocation.value = false;
    alert('Unable to get your location. Please enable location services.');
  }
};

const startWatchingPosition = async () => {
  try {
    watchId = await Geolocation.watchPosition(
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      },
      (position, err) => {
        if (err) {
          console.error('Watch position error:', err);
          return;
        }
        
        if (position) {
          const { latitude, longitude, accuracy, speed, heading } = position.coords;
          
          currentPosition.value = {
            latitude,
            longitude,
            accuracy,
            speed: speed ? (speed * 3.6).toFixed(1) : 0,
            heading: heading || 0
          };
          
          // Share position with IoT device tracking
          currentUserPosition.value = { latitude, longitude };
          console.log('📍 Position updated and shared:', { latitude, longitude });
          
          // Update marker position
          if (userMarker) {
            userMarker.setLngLat([longitude, latitude]);
          }
          
          // Auto-follow user during navigation
          if (isNavigating.value) {
            map.easeTo({
              center: [longitude, latitude],
              bearing: heading || 0,
              duration: 1000
            });
          }
        }
      }
    );
  } catch (error) {
    console.error('Error watching position:', error);
  }
};

const stopWatchingPosition = async () => {
  if (watchId) {
    await Geolocation.clearWatch({ id: watchId });
    watchId = null;
    trackingLocation.value = false;
    currentUserPosition.value = null; // Clear shared position
  }
};

const startNavigation = () => {
  if (!routes.value[selectedRouteIndex.value]) return;
  if (!currentPosition.value) {
    alert('Waiting for GPS location...');
    return;
  }
  
  isNavigating.value = true;
  routePreview.value = false;
  navigationSteps.value = routes.value[selectedRouteIndex.value].steps;
  currentStepIndex.value = 0;
  
  // Set first instruction
  updateCurrentInstruction();
  
  // Center map on user location (not destination)
  map.flyTo({
    center: [currentPosition.value.longitude, currentPosition.value.latitude],
    pitch: 60,
    bearing: currentPosition.value?.heading || 0,
    zoom: 17,
    essential: true
  });
  
  // Start tracking navigation progress
  trackNavigationProgress();
};

const updateCurrentInstruction = () => {
  if (currentStepIndex.value < navigationSteps.value.length) {
    const step = navigationSteps.value[currentStepIndex.value];
    currentInstruction.value = {
      instruction: step.maneuver.instruction,
      type: step.maneuver.type,
      distance: formatDistance(step.distance)
    };
  } else {
    // Navigation complete
    currentInstruction.value = {
      instruction: 'You have arrived at your destination',
      type: 'arrive',
      distance: '0 m'
    };
  }
};

const trackNavigationProgress = () => {
  // Check user position every 2 seconds and update instructions based on actual movement
  const progressInterval = setInterval(() => {
    if (!isNavigating.value) {
      clearInterval(progressInterval);
      return;
    }
    
    // Only update navigation if user is moving (speed > 1 km/h)
    if (!currentPosition.value || parseFloat(currentPosition.value.speed) < 1) {
      return; // Don't update instructions when stationary
    }
    
    // Check if user has completed current step (simplified)
    if (currentStepIndex.value < navigationSteps.value.length - 1) {
      const currentStep = navigationSteps.value[currentStepIndex.value];
      
      // Calculate distance to next maneuver point
      const [nextLng, nextLat] = currentStep.maneuver.location;
      const distanceToNext = calculateDistanceInMeters(
        currentPosition.value.latitude,
        currentPosition.value.longitude,
        nextLat,
        nextLng
      );
      
      // If within 30 meters of maneuver point, move to next instruction
      if (distanceToNext < 30) {
        currentStepIndex.value++;
        updateCurrentInstruction();
      }
    } else if (currentStepIndex.value >= navigationSteps.value.length - 1) {
      // Check if arrived at destination
      const destCoords = destinationCoords.value;
      if (destCoords) {
        const distanceToDest = calculateDistanceInMeters(
          currentPosition.value.latitude,
          currentPosition.value.longitude,
          destCoords.lat,
          destCoords.lng
        );
        
        if (distanceToDest < 20) {
          clearInterval(progressInterval);
          stopNavigation();
          alert('🎉 You have arrived at your destination!');
        }
      }
    }
  }, 2000); // Check every 2 seconds
};

const calculateDistanceInMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Earth's radius in meters
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in meters
};

const stopNavigation = () => {
  isNavigating.value = false;
  currentInstruction.value = null;
  currentStepIndex.value = 0;
  
  // Reset map view
  map.easeTo({
    pitch: 0,
    bearing: 0,
    zoom: 15
  });
  
  clearRoute();
};

const getTurnIcon = (type) => {
  const icons = {
    'turn-right': arrowForwardOutline,
    'turn-left': arrowBackOutline,
    'sharp-right': arrowForwardOutline,
    'sharp-left': arrowBackOutline,
    'slight-right': arrowForwardOutline,
    'slight-left': arrowBackOutline,
    'straight': arrowUpOutline,
    'uturn': returnUpBackOutline,
    'arrive': checkmarkCircleOutline,
    'depart': carOutline,
    'roundabout': syncOutline,
    'merge': gitBranchOutline,
    'fork': gitBranchOutline,
    'end-of-road': stopCircleOutline
  };
  return icons[type] || arrowUpOutline;
};

const navigationETA = computed(() => {
  if (!routes.value[selectedRouteIndex.value]) return '--:--';
  const now = new Date();
  const durationStr = routes.value[selectedRouteIndex.value].duration;
  const minutes = parseInt(durationStr);
  const eta = new Date(now.getTime() + minutes * 60000);
  return eta.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
});

const remainingDistance = computed(() => {
  if (!navigationSteps.value.length) return '0 km';
  const remaining = navigationSteps.value
    .slice(currentStepIndex.value)
    .reduce((sum, step) => sum + step.distance, 0);
  return formatDistance(remaining);
});

const clearRoute = () => {
  routePreview.value = false;
  routes.value = [];
  
  // Clear destination from IoT devices
  clearNavigationDestination();
  
  // Remove route from map
  if (map.getLayer(routeLayerId)) {
    map.removeLayer(routeLayerId);
    map.removeSource(routeLayerId);
  }
  
  // Remove destination marker
  if (destinationMarker) {
    destinationMarker.remove();
    destinationMarker = null;
  }
  
  destinationCoords.value = null;
};

onMounted(async () => {
  // Initialize Mapbox map
  map = new mapboxgl.Map({
    container: mapContainer.value,
    style: 'mapbox://styles/mapbox/streets-v12',
    center: [-73.9851, 40.7589], // Default: New York
    zoom: 12,
    pitch: 0,
    bearing: 0
  });
  
  // Add navigation controls
  map.addControl(new mapboxgl.NavigationControl(), 'top-right');
  
  // Add sample markers
  sampleLocations.forEach(loc => {
    const marker = new mapboxgl.Marker({ color: '#3B82F6' })
      .setLngLat([loc.lng, loc.lat])
      .setPopup(new mapboxgl.Popup().setHTML(`<b>${loc.name}</b><br>${loc.address}`))
      .addTo(map);
    
    markers.push(marker);
  });
  
  // Wait for map to load, then get user location
  map.on('load', () => {
    // Resize map to fit container properly
    setTimeout(() => {
      map.resize();
    }, 100);
    centerOnUser();
  });
  
  // Add click event to map for navigation
  map.on('click', async (e) => {
    if (isNavigating.value) return; // Don't allow clicks during navigation
    
    const { lng, lat } = e.lngLat;
    
    // Get place name from coordinates (reverse geocoding)
    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}&limit=1`
      );
      const data = await response.json();
      
      let placeName = 'Selected Location';
      let placeAddress = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      
      if (data.features && data.features.length > 0) {
        placeName = data.features[0].text || 'Selected Location';
        placeAddress = data.features[0].place_name;
      }
      
      // Create location object and select it
      const clickedLocation = {
        id: Date.now(),
        name: placeName,
        address: placeAddress,
        lat: lat,
        lng: lng,
        distance: currentPosition.value ? calculateDistance(
          currentPosition.value.latitude,
          currentPosition.value.longitude,
          lat,
          lng
        ) : 'N/A'
      };
      
      await selectDestination(clickedLocation);
    } catch (error) {
      console.error('Error getting place info:', error);
      // Still allow navigation even if reverse geocoding fails
      const clickedLocation = {
        id: Date.now(),
        name: 'Selected Location',
        address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        lat: lat,
        lng: lng
      };
      await selectDestination(clickedLocation);
    }
  });
});

onUnmounted(async () => {
  await stopWatchingPosition();
  
  if (map) {
    map.remove();
  }
});
</script>

<style scoped>
ion-page {
  height: 100%;
}

.mapboxgl-map {
  height: 100%;
  width: 100%;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.user-location-marker {
  cursor: pointer;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>
