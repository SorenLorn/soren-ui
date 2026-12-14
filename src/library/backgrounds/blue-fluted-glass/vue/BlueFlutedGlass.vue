<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountBlueFlutedGlass, type BlueFlutedGlassOptions } from "./BlueFlutedGlassEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: BlueFlutedGlassOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountBlueFlutedGlass(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="blue-fluted-glass" /></template>
