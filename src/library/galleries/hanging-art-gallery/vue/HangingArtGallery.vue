<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountHangingArtGallery, type HangingArtGalleryOptions } from "./HangingArtGalleryEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: HangingArtGalleryOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountHangingArtGallery(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="hanging-art-gallery" /></template>
