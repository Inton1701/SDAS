module.exports = {
  root: true,
  env: {
    node: true
  },
  extends: [
    'plugin:vue/vue3-recommended'
  ],
  rules: {
    // Disable deprecated slot warning for Ionic components
    // Ionic uses "slot" as a prop, not the deprecated Vue slot syntax
    'vue/no-deprecated-slot-attribute': 'off'
  }
}
