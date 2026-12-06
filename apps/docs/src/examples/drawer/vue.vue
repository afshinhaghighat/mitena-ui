<script setup lang="ts">
import { Button, Drawer } from "@mitena-ui/vue";
</script>

<template>
  <Drawer title="Filters" side="end">
    <template #trigger="{ open, expanded }">
      <Button intent="secondary" aria-haspopup="dialog" :aria-expanded="expanded" @click="open">Open filters</Button>
    </template>
    <nav aria-label="Collections">
      <ul class="mi-nav-list">
        <li><a href="#" aria-current="page">All products</a></li>
        <li><a href="#">Cups</a></li>
        <li><a href="#">Bowls</a></li>
      </ul>
    </nav>
  </Drawer>
</template>
