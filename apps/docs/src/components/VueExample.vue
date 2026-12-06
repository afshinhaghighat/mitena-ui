<script setup lang="ts">
import type { Component } from "vue";
import { MitenaProvider } from "@mitena-ui/vue";

const props = defineProps<{ slug: string }>();
const modules = import.meta.glob<{ default: Component }>("../examples/*/vue.vue", { eager: true });
const Example = modules[`../examples/${props.slug}/vue.vue`]?.default;
</script>

<!-- Renders one Vue example as an island: server-rendered, then hydrated. -->
<template>
  <MitenaProvider>
    <component :is="Example" v-if="Example" />
    <p v-else>Missing example: {{ slug }}</p>
  </MitenaProvider>
</template>
