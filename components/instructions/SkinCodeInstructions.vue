<template>
    <div class="d-flex flex-row">
        <v-tabs
            v-model="type"
            color="primary"
            direction="vertical"
            class="mr-2"
        >
            <v-tab text="Paper" value="paper"></v-tab>
            <v-tab text="Spigot" value="spigot"></v-tab>
            <v-tab text="Mojang 1.21.9+" value="mojang_modern"></v-tab>
            <v-tab text="Mojang 1.21.8-" value="mojang"></v-tab>
            <v-tab text="JSON" value="json"></v-tab>
        </v-tabs>

        <v-tabs-window v-model="type" direction="vertical"  class="w-100" >
            <v-tabs-window-item v-for="t in types" :key="t" :value="t">
                <div>
                    <SkinCode :skin="skin" :type="type"/>
                </div>
            </v-tabs-window-item>
        </v-tabs-window>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import SkinCode from "./code/SkinCode.vue";
import { ref } from "vue";
const props = defineProps<{
    skin: SkinInfo2;
}>();
const types = ['paper', 'spigot', 'mojang_modern', 'mojang', 'json'] as const;
const type = ref<typeof types[number]>('paper');
</script>