<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountGradientRingCards, type GradientRingCardsOptions } from "./GradientRingCardsEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: GradientRingCardsOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountGradientRingCards(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="gradient-ring-cards" /></template>
