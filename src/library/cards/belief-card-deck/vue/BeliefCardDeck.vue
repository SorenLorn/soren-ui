<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountBeliefCardDeck, type BeliefCardDeckOptions } from "./BeliefCardDeckEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: BeliefCardDeckOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountBeliefCardDeck(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="belief-card-deck" /></template>
