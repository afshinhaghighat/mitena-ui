<script setup lang="ts">
import { Callout } from "@motifspan/vue";
</script>

<template>
  <div class="ms-stack" data-gap="3">
    <Callout tone="info" title="Heads up">Theme overrides apply to every adapter at once.</Callout>
    <Callout tone="success" title="Published">Version 0.4.0 is live on npm.</Callout>
    <Callout tone="warning" title="Contrast">This pairing is below 4.5:1 for body text.</Callout>
    <Callout tone="danger" title="Build failed" live>Two tokens reference values that do not exist.</Callout>
  </div>
</template>
