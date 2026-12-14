<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountImageDustDisintegration, type ImageDustDisintegrationOptions } from "./ImageDustDisintegrationEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: ImageDustDisintegrationOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountImageDustDisintegration(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="image-dust-disintegration" /></template>
