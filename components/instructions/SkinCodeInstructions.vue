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
            <v-tab v-for="tab in tabs" :key="tab.value" :value="tab.value" :text="tab.label"/>
        </v-tabs>

        <v-tabs-window v-model="type" :direction="direction"  class="w-100" >
            <v-tabs-window-item v-for="tab in tabs" :key="tab.value" :value="tab.value">
                <SkinCode
                    v-if="tab.value === 'mojang'"
                    :key="mojangType"
                    :skin="skin"
                    :type="mojangType"
                    :label="$t('Code') + ' · Mojang ' + mojangVersionLabel"
                >
                    <template #actions>
                        <VersionMenu v-model="mojangType" :versions="mojangVersions"/>
                    </template>
                </SkinCode>
                <SkinCode
                    v-else
                    :skin="skin"
                    :type="tab.value"
                    :label="$t('Code') + ' · ' + tab.label"
                />
            </v-tabs-window-item>
        </v-tabs-window>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import SkinCode from "./code/SkinCode.vue";
import VersionMenu from "./VersionMenu.vue";
import { ref } from "vue";
const {smAndDown} = useDisplay();
const direction = computed(() => smAndDown.value ? 'horizontal' : 'vertical');

const props = defineProps<{
    skin: SkinInfo2;
}>();
const tabs = [
    {value: 'paper', label: 'Paper'},
    {value: 'mojang', label: 'Mojang'},
    {value: 'json', label: 'JSON'},
] as const;
const type = ref<typeof tabs[number]['value']>('paper');

const mojangVersions = [
    {value: 'mojang_modern', label: '1.21.9+'},
    {value: 'mojang', label: '1.21.8-'},
] as const;
const mojangType = ref<typeof mojangVersions[number]['value']>('mojang_modern');
const mojangVersionLabel = computed(() => mojangVersions.find(version => version.value === mojangType.value)!.label);
</script>