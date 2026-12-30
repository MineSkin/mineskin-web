<template>
    <v-row>
        <v-col cols="12" :md="hasSimilar?6:12">
            <SnowDrift shape="low" side="left" offset="6%" :width="110" :height="9"/>
            <SkinInstructionsCard :skin="skin"/>
        </v-col>
        <v-col cols="12" md="6" v-if="showSimilar" v-show="hasSimilar">
            <SnowDrift shape="low" side="right" offset="10%" :width="80" :height="7"/>
            <SimilarSkinsCard :skin="skin" v-model="hasSimilar"/>
        </v-col>
    </v-row>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import SimilarSkinsCard from "~/components/skin/SimilarSkinsCard.vue";
import SkinInstructionsCard from "~/components/skin/SkinInstructionsCard.vue";
import { computed } from "vue";
import { useNuxtApp } from "nuxt/app";

const {$flags} = useNuxtApp();

const props = defineProps<{
    skin: SkinInfo2;
}>();

const hasSimilar = ref<boolean>(false);

// the server has no feature flags, so flagged parts are only rendered after hydration
const mounted = ref(false);
onMounted(() => {
    mounted.value = true;
});
const showSimilar = computed(() => mounted.value && $flags.hasFeature('web.show_similar'));
</script>