<template>
  <label>
    <span>{{ label }}</span>
    <input type="tel" placeholder="+254 7XX XXX XXX" />
  </label>
</template>
<script setup lang="ts">
const props = defineProps({ label: String })
</script>
