<template>
    <div class="d-flex flex-row">
        <v-tabs
            v-model="version"
            color="primary"
            direction="vertical"
            class="mr-2"
        >
            <v-tab text="1.21.5+" :value="215"></v-tab>
            <v-tab text="1.21" :value="21"></v-tab>
            <v-tab text="1.16" :value="16"></v-tab>
            <v-tab text="1.13" :value="13"></v-tab>
            <v-tab text="1.12" :value="12"></v-tab>
            <v-divider/>
            <v-tab :text="$t('Mannequin') + ' 1.21.9+'" value="mannequin"></v-tab>
            <v-tab :text="$t('Head block') + ' 1.20.5+'" value="block"></v-tab>
            <v-tab :text="$t('Wear head') + ' 1.20.5+'" value="wear"></v-tab>
        </v-tabs>

        <v-tabs-window v-model="version"  direction="vertical" class="w-100" >
            <v-tabs-window-item v-for="v in versions" :key="v" :value="v">
                <div>
                    <VanillaCommand :skin="skin" :version="v"/>
                </div>
            </v-tabs-window-item>
        </v-tabs-window>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import { ref } from "vue";
import VanillaCommand from "./vanilla/VanillaCommand.vue";
const props = defineProps<{
    skin: SkinInfo2;
}>();
const versions = [12, 13, 16, 21, 215, 'mannequin', 'block', 'wear'] as const;
const version = ref<typeof versions[number]>(215);
</script>