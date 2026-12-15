<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountStatusPicker, type StatusPickerOptions } from "./StatusPickerEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: StatusPickerOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountStatusPicker(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="status-picker" /></template>
