<script setup lang="ts">
import { Breadcrumb } from "@mitena-ui/vue";
</script>

<template>
  <Breadcrumb :items="[{ label: 'Home', href: '#' }, { label: 'Components', href: '#' }, { label: 'Breadcrumb' }]" />
</template>
