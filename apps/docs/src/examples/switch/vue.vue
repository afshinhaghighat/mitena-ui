<script setup lang="ts">
import { ref } from "vue";
import { Switch } from "@mitena-ui/vue";

const system = ref(true);
const compact = ref(false);
</script>

<template>
  <div class="mi-stack" data-gap="3">
    <Switch v-model="system" label="Dark mode follows the system" />
    <Switch v-model="compact" label="Compact tables" description="Shows more rows on small screens." />
  </div>
</template>
