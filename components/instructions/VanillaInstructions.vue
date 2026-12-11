<template>
    <div class="d-flex" :class="smAndDown ? 'flex-column' : 'flex-row'">
        <v-tabs
            v-model="version"
            color="primary"
            :direction="direction"
            :show-arrows="smAndDown"
            :density="smAndDown ? 'default' : 'compact'"
            :class="smAndDown ? 'mb-2' : 'mr-2'"
            :style="smAndDown ? undefined : {'--v-tabs-height': '36px'}"
        >
            <v-tab v-for="tab in giveTabs" :key="tab.value" :text="tab.label" :value="tab.value"/>
            <v-divider v-if="!smAndDown"/>
            <v-tab v-for="tab in extraTabs" :key="tab.value" :value="tab.value">
                {{ $t(tab.label) }}
                <span class="text-caption text-medium-emphasis ml-1 text-none">{{ tab.suffix }}</span>
            </v-tab>
        </v-tabs>

        <v-tabs-window v-model="version"  :direction="direction" class="w-100"
                       :style="smAndDown ? undefined : {'--example-min-height': '253px'}">
            <v-tabs-window-item v-for="tab in tabs" :key="tab.value" :value="tab.value">
                <div>
                    <VanillaCommand
                        :skin="skin"
                        :version="tab.value"
                        :label="$t('Vanilla') + ' · ' + ('suffix' in tab ? $t(tab.label) + ' ' + tab.suffix : tab.label)"
                    />
                </div>
            </v-tabs-window-item>
        </v-tabs-window>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import { ref } from "vue";
import VanillaCommand from "./vanilla/VanillaCommand.vue";
const {smAndDown} = useDisplay();
const direction = computed(() => smAndDown.value ? 'horizontal' : 'vertical');

const props = defineProps<{
    skin: SkinInfo2;
}>();
const giveTabs = [
    {value: 215, label: '1.21.5+'},
    {value: 21, label: '1.21'},
    {value: 16, label: '1.16'},
    {value: 13, label: '1.13'},
    {value: 12, label: '1.12'},
] as const;
const extraTabs = [
    {value: 'mannequin', label: 'Mannequin', suffix: '1.21.9+'},
    {value: 'block', label: 'Head block', suffix: '1.20.5+'},
    {value: 'wear', label: 'Wear head', suffix: '1.20.5+'},
] as const;
const tabs = [...giveTabs, ...extraTabs];
const version = ref<typeof tabs[number]['value']>(215);
</script>