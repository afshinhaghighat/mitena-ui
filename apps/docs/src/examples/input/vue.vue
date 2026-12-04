<script setup lang="ts">
import { ref } from "vue";
import { Field, Input } from "@motifspan/vue";

const email = ref("");
const password = ref("");
</script>

<template>
  <div class="ms-stack" style="max-width: 380px">
    <Field label="Email"><Input v-model="email" type="email" placeholder="name@example.com" /></Field>
    <Field label="Password"><Input v-model="password" type="password" autocomplete="new-password" /></Field>
    <p class="ms-text-muted">Signed up as {{ email || "nobody yet" }}</p>
  </div>
</template>
