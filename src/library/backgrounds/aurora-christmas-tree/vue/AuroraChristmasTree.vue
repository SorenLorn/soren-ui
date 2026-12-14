<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountAuroraChristmasTree, type AuroraChristmasTreeOptions } from "./AuroraChristmasTreeEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: AuroraChristmasTreeOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountAuroraChristmasTree(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="aurora-christmas-tree" /></template>
