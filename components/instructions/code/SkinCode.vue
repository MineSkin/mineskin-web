<template>
    <div class="instructions-text-container">
        <copy-text-area
            :label="label"
            :content-key="'instructions_code_'+type"
            lang="java"
            :value="getText()"
            readonly width="100%">
            <template #actions><slot name="actions"/></template>
        </copy-text-area>
        <component :is="format" ref="formatted">
            <template v-slot:skinValue>{{ skin.texture.data.value }}</template>
            <template v-slot:skinSignature>{{ skin.texture.data.signature }}</template>
            <template v-slot:skinHash>{{ skin.texture.hash.skin }}</template>
            <template v-slot:uuidString>{{ addUuidDashes(skin.uuid) }}</template>
            <template v-slot:skinUuid>{{ skin.uuid }}</template>
            <template v-slot:skinName>{{ skinName(skin) }}</template>
            <template v-slot:skinShortId>{{ skin.uuid.substring(0, 8) }}</template>
            <template v-slot:skinDate>{{ new Date(skin.generator.timestamp).toUTCString() }}</template>
        </component>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import { addUuidDashes, skinName } from "../../../util/skin";
import CodeFormatPaper from "./CodeFormatPaper.vue";
import CodeFormatMojang from "./CodeFormatMojang.vue";
import CodeFormatSpigot from "./CodeFormatSpigot.vue";
import CodeFormatMojangModern from "./CodeFormatMojangModern.vue";
import CodeFormatPropertyJson from "./CodeFormatPropertyJson.vue";
import { computed } from "vue";
import CopyTextArea from "~/components/skin/CopyTextArea.vue";

const props = defineProps<{
    skin: SkinInfo2;
    label: string;
    type: 'paper' | 'spigot' | 'mojang' | 'mojang_modern' | 'json'
}>();
const format = computed(() => {
    switch (props.type) {
        case 'paper':
            return CodeFormatPaper;
        case 'spigot':
            return CodeFormatSpigot;
        case 'mojang':
            return CodeFormatMojang;
        case 'mojang_modern':
            return CodeFormatMojangModern;
        case 'json':
            return CodeFormatPropertyJson;
    }
});

const formatted = useTemplateRef("formatted");
const getText = () => {
    return (formatted.value?.$el?.nextSibling as HTMLPreElement)?.innerText || '';
}
</script>