<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountReasoningEffortSlider, type ReasoningEffortSliderOptions } from "./ReasoningEffortSliderEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: ReasoningEffortSliderOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountReasoningEffortSlider(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="reasoning-effort-slider" /></template>
