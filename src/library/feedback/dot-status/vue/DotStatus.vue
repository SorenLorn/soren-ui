<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountDotStatus, type DotStatusOptions } from "./DotStatusEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: DotStatusOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountDotStatus(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="dot-status" /></template>
