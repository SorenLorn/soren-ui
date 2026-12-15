<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountBorderBeam, type BorderBeamOptions } from "./BorderBeamEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: BorderBeamOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountBorderBeam(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="border-beam" /></template>
