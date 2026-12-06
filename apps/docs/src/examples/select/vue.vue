<script setup lang="ts">
import { ref } from "vue";
import { Field, Select } from "@mitena-ui/vue";

const country = ref("");
const countries = [
  { value: "de", label: "Germany" },
  { value: "ir", label: "Iran" },
  { value: "pt", label: "Portugal" },
];
</script>

<template>
  <Field label="Country">
    <Select v-model="country" placeholder="Choose a country" :options="countries" />
  </Field>
</template>
