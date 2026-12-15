<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountWindowShadeTheme, type WindowShadeThemeOptions } from "./WindowShadeThemeEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: WindowShadeThemeOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountWindowShadeTheme(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="window-shade-theme" /></template>
