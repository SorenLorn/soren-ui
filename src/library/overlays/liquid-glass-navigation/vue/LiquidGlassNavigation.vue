<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountLiquidGlassNavigation, type LiquidGlassNavigationOptions } from "./LiquidGlassNavigationEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: LiquidGlassNavigationOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountLiquidGlassNavigation(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="liquid-glass-navigation" /></template>
