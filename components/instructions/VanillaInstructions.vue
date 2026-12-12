<template>
    <div class="d-flex" :class="smAndDown ? 'flex-column' : 'flex-row'">
        <v-tabs
            v-model="selectedTab"
            color="primary"
            :direction="direction"
            :show-arrows="smAndDown"
            :density="smAndDown ? 'default' : 'compact'"
            :class="smAndDown ? 'mb-2' : 'mr-2'"
            :style="smAndDown ? undefined : {'--v-tabs-height': '36px'}"
        >
            <v-tab v-for="tab in tabs" :key="tab.value" :value="tab.value">
                {{ $t(tab.label) }}
                <span v-if="'suffix' in tab" class="text-caption text-medium-emphasis ml-1 text-none">{{ tab.suffix }}</span>
            </v-tab>
        </v-tabs>

        <v-tabs-window v-model="selectedTab" :direction="direction" class="w-100">
            <v-tabs-window-item value="give">
                <VanillaCommand
                    :key="giveVersion"
                    :skin="skin"
                    :version="giveVersion"
                    :label="$t('Vanilla') + ' · ' + $t('Give') + ' ' + giveVersionLabel"
                >
                    <template #actions>
                        <VersionMenu v-model="giveVersion" :versions="giveVersions"/>
                    </template>
                </VanillaCommand>
            </v-tabs-window-item>
            <v-tabs-window-item v-for="tab in extraTabs" :key="tab.value" :value="tab.value">
                <div>
                    <VanillaCommand
                        :skin="skin"
                        :version="tab.value"
                        :label="$t('Vanilla') + ' · ' + $t(tab.label) + ' ' + tab.suffix"
                    />
                </div>
            </v-tabs-window-item>
            <v-tabs-window-item value="wear">
                <VanillaCommand
                    :key="wearVersion"
                    :skin="skin"
                    :version="wearVersion"
                    :label="$t('Vanilla') + ' · ' + $t('Wear head') + ' ' + wearVersionLabel"
                >
                    <template #actions>
                        <VersionMenu v-model="wearVersion" :versions="wearVersions"/>
                    </template>
                </VanillaCommand>
            </v-tabs-window-item>
        </v-tabs-window>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import { ref } from "vue";
import VanillaCommand from "./vanilla/VanillaCommand.vue";
import VersionMenu from "./VersionMenu.vue";
const {smAndDown} = useDisplay();
const direction = computed(() => smAndDown.value ? 'horizontal' : 'vertical');

const props = defineProps<{
    skin: SkinInfo2;
}>();
const giveVersions = [
    {value: 215, label: '1.21.5+'},
    {value: 21, label: '1.21'},
    {value: 16, label: '1.16'},
    {value: 13, label: '1.13'},
    {value: 12, label: '1.12'},
] as const;
const giveVersion = ref<typeof giveVersions[number]['value']>(215);
const giveVersionLabel = computed(() => giveVersions.find(version => version.value === giveVersion.value)!.label);

const extraTabs = [
    {value: 'mannequin', label: 'Mannequin', suffix: '1.21.9+'},
    {value: 'block', label: 'Head block', suffix: '1.20.5+'},
] as const;

// Wear head equips the same named item as Give, and item text syntax changed in 1.21.5.
const wearVersions = [
    {value: 'wear', label: '1.21.5+'},
    {value: 'wear21', label: '1.20.5'},
] as const;
const wearVersion = ref<typeof wearVersions[number]['value']>('wear');
const wearVersionLabel = computed(() => wearVersions.find(version => version.value === wearVersion.value)!.label);

const tabs = [{value: 'give', label: 'Give'}, ...extraTabs, {value: 'wear', label: 'Wear head'}] as const;
const selectedTab = ref<typeof tabs[number]['value']>('give');
</script>