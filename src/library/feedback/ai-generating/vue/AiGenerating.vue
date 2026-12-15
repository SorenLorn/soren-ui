<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useEffect } from './AiGeneratingEngine.js';

const host = ref<HTMLElement | null>(null);
let controller: { destroy?: () => void } | undefined;

onMounted(() => {
  if (host.value) controller = useEffect(host.value);
});

onBeforeUnmount(() => controller?.destroy?.());
</script>

<template>
  <div ref="host" />
</template>
