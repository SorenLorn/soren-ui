<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountMultiCursorBuilder, type MultiCursorBuilderOptions } from "./MultiCursorBuilderEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: MultiCursorBuilderOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountMultiCursorBuilder(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="multi-cursor-builder" /></template>
