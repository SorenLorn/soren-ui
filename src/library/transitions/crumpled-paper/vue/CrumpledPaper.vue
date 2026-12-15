<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountCrumpledPaper, type CrumpledPaperOptions } from "./CrumpledPaperEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: CrumpledPaperOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountCrumpledPaper(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="crumpled-paper" /></template>
