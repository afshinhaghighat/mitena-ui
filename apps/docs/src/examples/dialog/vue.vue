<script setup lang="ts">
import { ref } from "vue";
import { Button, Dialog, Field, Input } from "@motifspan/vue";

const open = ref(false);
const email = ref("");
</script>

<template>
  <Dialog v-model:open="open" title="Invite a teammate" description="They will get an email with a link to join.">
    <template #trigger="{ open: show, expanded }">
      <Button aria-haspopup="dialog" :aria-expanded="expanded" @click="show">Invite teammate</Button>
    </template>
    <form id="invite-form-vue" @submit.prevent="open = false">
      <Field label="Email" hint="Use their work address">
        <Input v-model="email" type="email" required />
      </Field>
    </form>
    <template #footer>
      <Button type="submit" form="invite-form-vue">Send invite</Button>
    </template>
  </Dialog>
</template>
