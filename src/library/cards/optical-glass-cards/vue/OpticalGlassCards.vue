<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountOpticalGlassCards, type OpticalGlassCardsOptions } from "./OpticalGlassCardsEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: OpticalGlassCardsOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountOpticalGlassCards(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="optical-glass-cards" /></template>
