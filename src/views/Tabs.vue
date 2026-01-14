<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      
      <ion-tab-bar slot="bottom" class="bg-white border-t border-gray-200">
        <ion-tab-button tab="home" href="/tabs/home" class="hover:bg-gray-50">
          <ion-icon :icon="mapOutline"></ion-icon>
          <ion-label>Map</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="profile" href="/tabs/profile" class="hover:bg-gray-50">
          <ion-icon :icon="hardwareChipOutline"></ion-icon>
          <ion-label>Devices</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup>
import { 
  IonPage, 
  IonTabs, 
  IonTabBar, 
  IonTabButton, 
  IonLabel, 
  IonRouterOutlet,
  IonIcon
} from '@ionic/vue';
import { mapOutline, hardwareChipOutline } from 'ionicons/icons';
</script>

<style scoped>
/* Ensure tab bar doesn't overlap with Android navigation buttons */
ion-tab-bar {
  padding-bottom: max(env(safe-area-inset-bottom), 20px);
  height: auto;
  min-height: 70px;
}
</style>
