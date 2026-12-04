<script setup lang="ts">
import { ref } from "vue";
import { Checkbox } from "@motifspan/vue";

const releases = ref(true);
const usage = ref(false);
</script>

<template>
  <div class="ms-stack" data-gap="3">
    <Checkbox v-model="releases" label="Email me about new releases" />
    <Checkbox v-model="usage" label="Share anonymous usage data" description="Helps us prioritise components." />
    <Checkbox label="Select all files" indeterminate />
  </div>
</template>
