<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountKnollMorphMenu, type KnollMorphMenuOptions } from "./KnollMorphMenuEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: KnollMorphMenuOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountKnollMorphMenu(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="knoll-morph-menu" /></template>
