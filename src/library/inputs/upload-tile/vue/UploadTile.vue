<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountUploadTray, type UploadTrayOptions } from "./UploadTrayEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: UploadTrayOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountUploadTray(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="upload-tile" /></template>
