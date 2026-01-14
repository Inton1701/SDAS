<template>
  <ion-app>
    <ion-router-outlet />
  </ion-app>
</template>

<script setup>
import { IonApp, IonRouterOutlet } from '@ionic/vue';
</script>

<style>
/* Fix Android screen overlap */
ion-content {
  --padding-bottom: 0px;
}

/* Ensure tab bar sits above Android navigation buttons */
ion-tab-bar {
  padding-bottom: max(env(safe-area-inset-bottom), 20px) !important;
  min-height: 70px !important;
  height: auto !important;
}

/* Add padding to tab buttons */
ion-tab-button {
  padding-bottom: 5px !important;
}
</style>

