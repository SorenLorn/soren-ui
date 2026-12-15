<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountLiquidMetal, type LiquidMetalOptions } from "./LiquidMetalEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: LiquidMetalOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountLiquidMetal(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="liquid-metal" /></template>
