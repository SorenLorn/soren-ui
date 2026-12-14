<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountMatchaPowderReveal, type MatchaPowderRevealOptions } from "./MatchaPowderRevealEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: MatchaPowderRevealOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountMatchaPowderReveal(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="matcha-powder-reveal" /></template>
