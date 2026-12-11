<template>
    <div class="d-flex" :class="smAndDown ? 'flex-column' : 'flex-row'">
        <v-tabs
            v-model="type"
            color="primary"
            :direction="direction"
            :show-arrows="smAndDown"
            :density="smAndDown ? 'default' : 'compact'"
            :class="smAndDown ? 'mb-2' : 'mr-2'"
            :style="smAndDown ? undefined : {'--v-tabs-height': '36px'}"
        >
            <v-tab v-for="tab in tabs" :key="tab.value" :value="tab.value">
                {{ tab.label }}
                <span v-if="'suffix' in tab" class="text-caption text-medium-emphasis ml-1 text-none">{{ tab.suffix }}</span>
            </v-tab>
        </v-tabs>

        <v-tabs-window v-model="type" :direction="direction"  class="w-100" >
            <v-tabs-window-item v-for="tab in tabs" :key="tab.value" :value="tab.value">
                <div>
                    <SkinCode
                        :skin="skin"
                        :type="tab.value"
                        :label="$t('Code') + ' · ' + ('suffix' in tab ? tab.label + ' ' + tab.suffix : tab.label)"
                    />
                </div>
            </v-tabs-window-item>
        </v-tabs-window>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import SkinCode from "./code/SkinCode.vue";
import { ref } from "vue";
const {smAndDown} = useDisplay();
const direction = computed(() => smAndDown.value ? 'horizontal' : 'vertical');

const props = defineProps<{
    skin: SkinInfo2;
}>();
const tabs = [
    {value: 'paper', label: 'Paper'},
    {value: 'spigot', label: 'Spigot'},
    {value: 'mojang_modern', label: 'Mojang', suffix: '1.21.9+'},
    {value: 'mojang', label: 'Mojang', suffix: '1.21.8-'},
    {value: 'json', label: 'JSON'},
] as const;
const type = ref<typeof tabs[number]['value']>('paper');
</script>