<script setup lang="ts">
import { ref } from "vue";
import { Field, Input } from "@motifspan/vue";

const name = ref("Leila");
const site = ref("leila.example");
const company = ref("");
</script>

<template>
  <div class="ms-stack" style="max-width: 380px">
    <Field label="Display name" hint="Shown on your public profile" required>
      <Input v-model="name" />
    </Field>
    <Field label="Website" error="Enter a full URL, starting with https://">
      <Input v-model="site" />
    </Field>
    <Field label="Company" optional>
      <Input v-model="company" />
    </Field>
  </div>
</template>
