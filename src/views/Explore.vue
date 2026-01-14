<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="bg-white">
        <ion-title class="text-2xl font-bold text-gray-800">Explore</ion-title>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="bg-gray-50">
      <!-- Category Pills -->
      <div class="px-4 py-3 bg-white">
        <div class="flex space-x-2 overflow-x-auto pb-2">
          <button 
            v-for="cat in categories" 
            :key="cat.id"
            @click="selectedCategory = cat.id"
            :class="selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'"
            class="px-4 py-2 rounded-full font-semibold text-sm whitespace-nowrap transition-all">
            {{ cat.icon }} {{ cat.name }}
          </button>
        </div>
      </div>

      <!-- Places Grid -->
      <div class="p-4 space-y-4">
        <div 
          v-for="place in places" 
          :key="place.id"
          @click="openPlace(place)"
          class="bg-white rounded-2xl shadow-md overflow-hidden">
          <!-- Image -->
          <div class="h-48 bg-gradient-to-br relative" :style="{ background: place.gradient }">
            <div class="absolute top-3 right-3 bg-white rounded-full px-3 py-1 flex items-center shadow-lg">
              <svg class="w-4 h-4 text-yellow-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
              <span class="text-sm font-bold">{{ place.rating }}</span>
            </div>
            <div class="absolute bottom-3 left-3 bg-black bg-opacity-60 text-white px-2 py-1 rounded-lg text-xs font-semibold">
              {{ place.distance }}
            </div>
          </div>
          
          <!-- Details -->
          <div class="p-4">
            <div class="flex justify-between items-start mb-2">
              <h3 class="text-lg font-bold text-gray-800">{{ place.name }}</h3>
              <span class="text-2xl">{{ place.icon }}</span>
            </div>
            <div class="flex items-center text-sm text-gray-600 mb-2">
              <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              </svg>
              {{ place.address }}
            </div>
            <p class="text-sm text-gray-600 mb-3">{{ place.description }}</p>
            
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-2 text-xs text-gray-500">
                <span class="flex items-center">
                  <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  {{ place.hours }}
                </span>
                <span>•</span>
                <span>{{ place.priceLevel }}</span>
              </div>
              <button class="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
                Directions
              </button>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref } from 'vue';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent 
} from '@ionic/vue';

const selectedCategory = ref(1);

const categories = ref([
  { id: 1, name: 'All', icon: '🗺️' },
  { id: 2, name: 'Food', icon: '🍔' },
  { id: 3, name: 'Coffee', icon: '☕' },
  { id: 4, name: 'Parks', icon: '🌳' },
  { id: 5, name: 'Shopping', icon: '🛍️' },
]);

const places = ref([
  {
    id: 1,
    name: 'Blue Bottle Coffee',
    icon: '☕',
    address: 'Brooklyn, NY',
    description: 'Artisanal coffee shop with organic beans and modern atmosphere',
    rating: 4.8,
    distance: '0.3 km',
    hours: 'Open now',
    priceLevel: '$$',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    id: 2,
    name: 'The Modern Restaurant',
    icon: '🍽️',
    address: 'Manhattan, NY',
    description: 'Contemporary American cuisine with stunning city views',
    rating: 4.9,
    distance: '1.2 km',
    hours: 'Closes at 10 PM',
    priceLevel: '$$$',
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    id: 3,
    name: 'Central Park',
    icon: '🌳',
    address: 'New York, NY',
    description: 'Iconic urban park with walking trails, lakes, and green spaces',
    rating: 4.9,
    distance: '2.1 km',
    hours: 'Open 24 hours',
    priceLevel: 'Free',
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    id: 4,
    name: 'SoHo Shopping District',
    icon: '🛍️',
    address: 'SoHo, NY',
    description: 'Trendy shopping area with designer boutiques and galleries',
    rating: 4.7,
    distance: '0.8 km',
    hours: 'Open now',
    priceLevel: '$$$',
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
  },
]);

const openPlace = (place) => {
  console.log('Opening place:', place.name);
};
</script>
