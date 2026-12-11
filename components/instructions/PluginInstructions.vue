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
            </v-tab>
        </v-tabs>

        <v-tabs-window v-model="type"  :direction="direction"  class="w-100" >
            <v-tabs-window-item v-for="tab in tabs" :key="tab.value" :value="tab.value">
                <div>
                    <PluginCommand :skin="skin" :type="tab.value" :label="tab.label"/>
                </div>
            </v-tabs-window-item>
        </v-tabs-window>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import PluginCommand from "./plugin/PluginCommand.vue";
import { ref } from "vue";

const {smAndDown} = useDisplay();
const direction = computed(() => smAndDown.value ? 'horizontal' : 'vertical');

const props = defineProps<{
    skin: SkinInfo2;
}>();
const tabs = [
    {value: 'citizens', label: 'Citizens'},
    {value: 'taterzens', label: 'Taterzens'},
    {value: 'skinsrestorer', label: 'SkinsRestorer'},
] as const;
const type = ref<typeof tabs[number]['value']>('citizens');
</script>