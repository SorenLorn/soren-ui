<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountInlineTextMorph, type InlineTextMorphOptions } from "./InlineTextMorphEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: InlineTextMorphOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountInlineTextMorph(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="inline-text-morph" /></template>
