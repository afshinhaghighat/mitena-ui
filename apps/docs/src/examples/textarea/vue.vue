<script setup lang="ts">
import { ref } from "vue";
import { Field, Textarea } from "@mitena-ui/vue";

const notes = ref("Adds the pomegranate brand and RTL-aware tabs.");
</script>

<template>
  <Field label="Release notes" hint="Markdown is supported" optional>
    <Textarea v-model="notes" rows="4" />
  </Field>
</template>
