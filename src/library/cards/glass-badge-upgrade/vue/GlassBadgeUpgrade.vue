<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountGlassBadgeUpgrade, type GlassBadgeUpgradeOptions } from "./GlassBadgeUpgradeEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: GlassBadgeUpgradeOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountGlassBadgeUpgrade(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="glass-badge-upgrade" /></template>
