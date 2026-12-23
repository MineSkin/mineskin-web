<style scoped>
/* takes up no height, so it can go right before a card without moving it */
.snow-drift {
    position: relative;
    height: 0;
    pointer-events: none;
}

.snow {
    position: absolute;
    bottom: 0;
    max-width: 36%;
    background: linear-gradient(#ebf0f3 0 54%, #c9d5e0 54% 83%, #9daec2 83%);
}

.snow-tall {
    clip-path: polygon(
        0 100%, 0 86%, 8% 86%, 8% 74%, 18% 74%, 18% 100%,
        25% 100%, 25% 84%, 35% 84%, 35% 68%, 41% 68%, 41% 43%,
        50% 43%, 50% 22%, 56% 22%, 56% 0, 66% 0, 66% 16%, 74% 16%,
        74% 38%, 82% 38%, 82% 59%, 94% 59%, 94% 78%, 100% 78%, 100% 100%
    );
}

.snow-low {
    clip-path: polygon(
        0 100%, 0 80%, 12% 80%, 12% 52%, 20% 52%, 20% 27%, 28% 27%, 28% 0,
        41% 0, 41% 24%, 57% 24%, 57% 52%, 68% 52%, 68% 72%, 81% 72%,
        81% 100%, 89% 100%, 89% 76%, 96% 76%, 96% 87%, 100% 87%, 100% 100%
    );
}
</style>
<template>
    <div v-if="visible" class="snow-drift" aria-hidden="true">
        <div
            class="snow"
            :class="`snow-${ shape }`"
            :style="{[side]: offset, width: `${ width }px`, height: `${ height }px`}"
        />
    </div>
</template>
<script setup lang="ts">
import { isChristmasSeason } from "~/util/season";

defineProps<{
    shape: 'tall' | 'low';
    side: 'left' | 'right';
    offset: string;
    width: number;
    height: number;
}>();

// pages are cached, so the date is only checked in the browser
const visible = ref(false);

onMounted(() => {
    visible.value = isChristmasSeason();
})
</script>
