<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountSpiderMusicPlayer, type SpiderMusicPlayerOptions } from "./SpiderMusicPlayerEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: SpiderMusicPlayerOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountSpiderMusicPlayer(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="spider-music-player" /></template>
