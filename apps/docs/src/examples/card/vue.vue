<script setup lang="ts">
import { Badge, Button, Card } from "@mitena-ui/vue";
</script>

<template>
  <Card title="Starter plan" style="max-width: 360px">
    <template #actions><Badge tone="brand">Popular</Badge></template>
    Everything a small team needs: 5 projects, shared themes and Figma sync.
    <template #footer>
      <Button>Choose plan</Button>
      <Button intent="ghost">Compare</Button>
    </template>
  </Card>
</template>
