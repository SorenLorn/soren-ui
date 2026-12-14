<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountGradientCoverWall, type GradientCoverWallOptions } from "./GradientCoverWallEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: GradientCoverWallOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountGradientCoverWall(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="gradient-cover-wall" /></template>
