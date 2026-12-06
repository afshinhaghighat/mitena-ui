<script setup lang="ts">
import { ref } from "vue";
import { Field, Input } from "@mitena-ui/vue";

const email = ref("");
const password = ref("");
</script>

<template>
  <div class="mi-stack" style="max-width: 380px">
    <Field label="Email"><Input v-model="email" type="email" placeholder="name@example.com" /></Field>
    <Field label="Password"><Input v-model="password" type="password" autocomplete="new-password" /></Field>
    <p class="mi-text-muted">Signed up as {{ email || "nobody yet" }}</p>
  </div>
</template>
