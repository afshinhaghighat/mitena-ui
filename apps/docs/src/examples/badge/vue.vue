<script setup lang="ts">
import { Badge } from "@mitena-ui/vue";
</script>

<template>
  <div class="mi-inline" data-gap="2">
    <Badge>Draft</Badge>
    <Badge tone="brand">New</Badge>
    <Badge tone="accent">Beta</Badge>
    <Badge tone="success" dot>Paid</Badge>
    <Badge tone="warning" dot>Pending</Badge>
    <Badge tone="danger" dot>Failed</Badge>
    <Badge tone="info">Info</Badge>
  </div>
</template>
