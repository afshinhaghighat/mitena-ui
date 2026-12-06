<script setup lang="ts">
import { ref } from "vue";
import { Tabs } from "@mitena-ui/vue";

const tab = ref("profile");
const items = [
  { value: "profile", label: "Profile" },
  { value: "team", label: "Team", disabled: true },
  { value: "billing", label: "Billing" },
];
</script>

<template>
  <Tabs v-model="tab" label="Account settings" :items="items">
    <template #profile><p>Name, avatar and public links.</p></template>
    <template #team><p>Invite people and manage roles.</p></template>
    <template #billing><p>Plan, invoices and payment method.</p></template>
  </Tabs>
</template>
