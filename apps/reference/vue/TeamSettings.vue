<script setup lang="ts">
import { computed, ref } from "vue";
import { Badge, Breadcrumb, Button, Callout, Card, Checkbox, Dialog, Field, Input, Select, Switch, Tabs, Textarea, ThemeScope } from "@mitena-ui/vue";

const dark = ref(false);
const tab = ref("profile");
const tabs = [
  { value: "profile", label: "Profile" },
  { value: "notifications", label: "Notifications" },
  { value: "billing", label: "Billing", disabled: true },
  { value: "members", label: "Members" },
];

const name = ref("Kite Studio");
const email = ref("hello@kite.studio");
const timezone = ref("Europe/Berlin");
const bio = ref("A small product studio in Berlin and Tehran.");
const submitted = ref(false);
const saved = ref(false);
const emailError = computed(() => (submitted.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? "Enter an email address like name@example.com" : undefined));
function save() {
  submitted.value = true;
  saved.value = !emailError.value;
}

const digest = ref(true);
const mentions = ref(true);
const product = ref(false);

const members = ref([
  { name: "Leila Ahmadi", email: "leila@kite.studio", role: "Owner", status: "Active" },
  { name: "Jonas Weber", email: "jonas@kite.studio", role: "Designer", status: "Active" },
]);
const inviting = ref(false);
const inviteEmail = ref("");
function invite() {
  if (!inviteEmail.value) return;
  members.value.push({ name: inviteEmail.value.split("@")[0]!, email: inviteEmail.value, role: "Member", status: "Invited" });
  inviteEmail.value = "";
  inviting.value = false;
}
</script>

<template>
  <ThemeScope :theme="dark ? 'dark' : 'light'" brand="mitena" root class="ref-shell">
    <header class="ref-top">
      <a class="ref-brand" href="#"><span class="ref-mark" aria-hidden="true">K</span>Kite <span class="ref-framework">Vue</span></a>
      <Switch v-model="dark" label="Dark theme" />
    </header>

    <main class="ref-main">
      <Breadcrumb :items="[{ label: 'Workspace', href: '#' }, { label: 'Settings', href: '#' }, { label: 'Team settings' }]" />
      <div class="ref-intro">
        <h1 class="mi-heading" data-level="2">Team settings</h1>
        <p class="mi-text-muted">Manage how your studio appears, what it hears about and who can get in.</p>
      </div>

      <Card>
        <Tabs v-model="tab" label="Team settings sections" :items="tabs">
          <template #profile>
            <form class="ref-form" novalidate @submit.prevent="save">
              <Callout v-if="saved" tone="success" title="Saved" live>Your team profile is up to date.</Callout>
              <Field label="Team name" required><Input v-model="name" autocomplete="organization" /></Field>
              <Field label="Contact email" hint="Invoices and security notices go here" :error="emailError" required>
                <Input v-model="email" type="email" autocomplete="email" />
              </Field>
              <Field label="Time zone">
                <Select v-model="timezone" :options="[{ value: 'Europe/Berlin', label: 'Berlin (CET)' }, { value: 'Asia/Tehran', label: 'Tehran (IRST)' }, { value: 'America/New_York', label: 'New York (ET)' }]" />
              </Field>
              <Field label="About" optional><Textarea v-model="bio" rows="3" /></Field>
              <div class="mi-inline"><Button type="submit">Save changes</Button></div>
            </form>
          </template>
          <template #notifications>
            <div class="ref-panel">
              <Switch v-model="digest" label="Weekly digest" description="A Monday summary of what changed." />
              <Switch v-model="mentions" label="Mentions" description="Email me when someone @mentions me." />
              <Checkbox v-model="product" label="Product news" description="A few emails a year about new features." />
            </div>
          </template>
          <template #billing><p>Billing is managed by the workspace owner.</p></template>
          <template #members>
            <div class="ref-panel">
              <div class="ref-row">
                <p class="mi-text-muted" style="margin: 0">{{ members.length }} people can open this workspace.</p>
                <Dialog v-model:open="inviting" title="Invite a member" description="They get an email with a link to join Kite.">
                  <template #trigger="{ open, expanded }">
                    <Button aria-haspopup="dialog" :aria-expanded="expanded" @click="open">Invite member</Button>
                  </template>
                  <form id="invite-form" @submit.prevent="invite">
                    <Field label="Email address" hint="Use their work address"><Input v-model="inviteEmail" type="email" required /></Field>
                  </form>
                  <template #footer="{ close }">
                    <Button intent="ghost" @click="close">Cancel</Button>
                    <Button type="submit" form="invite-form">Send invite</Button>
                  </template>
                </Dialog>
              </div>
              <ul class="mi-list" aria-label="Members">
                <li v-for="m in members" :key="m.email">
                  <span class="mi-avatar" data-size="sm" aria-hidden="true">{{ m.name.slice(0, 1).toUpperCase() }}</span>
                  <span class="ref-member"><strong>{{ m.name }}</strong><small>{{ m.email }} · {{ m.role }}</small></span>
                  <Badge :tone="m.status === 'Invited' ? 'warning' : 'success'" dot>{{ m.status }}</Badge>
                </li>
              </ul>
            </div>
          </template>
        </Tabs>
      </Card>
      <p class="ref-foot">Built with <code>@mitena-ui/vue</code>. The <a href="../angular/">Angular version</a> is the same screen. · <a href="https://afshin.dev">Afshin Haghighatnia</a></p>
    </main>
  </ThemeScope>
</template>
