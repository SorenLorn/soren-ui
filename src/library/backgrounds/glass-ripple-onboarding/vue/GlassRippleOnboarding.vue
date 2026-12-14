<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { mountGlassRippleOnboarding, type GlassRippleOnboardingOptions } from "./GlassRippleOnboardingEngine.js";
import type { MotionController } from "../../_shared/motion-runtime";
const props = defineProps<{ options?: GlassRippleOnboardingOptions }>();
const host = ref<HTMLDivElement | null>(null);
let controller: MotionController | undefined;
onMounted(() => { controller = mountGlassRippleOnboarding(host.value!, props.options); });
watch(() => props.options, value => controller?.update(value ?? {}), { deep: true });
onBeforeUnmount(() => controller?.destroy());
</script>

<template><div ref="host" data-motion-component="glass-ripple-onboarding" /></template>
