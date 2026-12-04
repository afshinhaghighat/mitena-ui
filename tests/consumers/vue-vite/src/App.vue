<script setup>
import { ref } from "vue";
import { Button, Dialog, Field, Input, Tabs, ThemeScope } from "@motifspan/vue";

const email = ref("");
const tab = ref("profile");
</script>

<template>
  <ThemeScope theme="light" root>
    <Tabs v-model="tab" label="Settings" :items="[{ value: 'profile', label: 'Profile' }, { value: 'billing', label: 'Billing' }]">
      <template #profile><p>Profile</p></template>
      <template #billing><p>Billing</p></template>
    </Tabs>
    <Dialog title="Invite">
      <template #trigger="{ open }"><Button @click="open">Invite</Button></template>
      <Field label="Email"><Input v-model="email" type="email" /></Field>
    </Dialog>
  </ThemeScope>
</template>
