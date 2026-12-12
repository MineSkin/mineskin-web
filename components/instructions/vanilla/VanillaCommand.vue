<template>
    <div class="instructions-text-container">
        <copy-text-area
            :label="label"
            :content-key="'instructions_vanilla_'+version"
            lang="command"
            :hint="$t('Too long for chat. Paste it into a command block.')"
            :value="getText()"
            readonly width="100%">
            <template #actions><slot name="actions"/></template>
        </copy-text-area>
        <component :is="format" ref="formatted">
            <template v-slot:skinValue>{{ skin.texture.data.value }}</template>
            <template v-slot:skinSignature>{{ skin.texture.data.signature }}</template>
            <template v-slot:skinUuid>{{ skin.uuid }}</template>
            <template v-slot:uuidString>{{ addUuidDashes(skin.uuid) }}</template>
            <template v-slot:uuidArray>{{ formatInt32UUID(getInt32ForUUID(skin.uuid)) }}</template>
            <template v-slot:skinName>{{ skinName(skin) }}</template>
            <template v-slot:skinDate>{{ new Date(skin.generator.timestamp).toISOString().substring(0, 10) }}</template>
        </component>
    </div>
</template>
<script setup lang="ts">
import type { SkinInfo2 } from "@mineskin/types";
import { addUuidDashes, formatInt32UUID, getInt32ForUUID, skinName } from "../../../util/skin";
import VanillaFormat12 from "./VanillaFormat12.vue";
import VanillaFormat13 from "./VanillaFormat13.vue";
import VanillaFormat16 from "./VanillaFormat16.vue";
import CopyTextArea from "~/components/skin/CopyTextArea.vue";
import VanillaFormat21 from "~/components/instructions/vanilla/VanillaFormat21.vue";
import VanillaFormat215 from "~/components/instructions/vanilla/VanillaFormat215.vue";
import VanillaFormatMannequin from "./VanillaFormatMannequin.vue";
import VanillaFormatHeadBlock from "./VanillaFormatHeadBlock.vue";
import VanillaFormatWear from "./VanillaFormatWear.vue";
import VanillaFormatWear21 from "./VanillaFormatWear21.vue";

const props = defineProps<{
    skin: SkinInfo2;
    label: string;
    version: 12 | 13 | 16 | 21 | 215 | 'mannequin' | 'block' | 'wear' | 'wear21';
}>();
const format = computed(() => {
    switch (props.version) {
        case 12:
            return VanillaFormat12;
        case 13:
            return VanillaFormat13;
        case 16:
            return VanillaFormat16;
        case 21:
            return VanillaFormat21;
        case 215:
            return VanillaFormat215;
        case 'mannequin':
            return VanillaFormatMannequin;
        case 'block':
            return VanillaFormatHeadBlock;
        case 'wear':
            return VanillaFormatWear;
        case 'wear21':
            return VanillaFormatWear21;
    }
});

const formatted = useTemplateRef("formatted");
const getText = () => {
    return (formatted.value?.$el?.nextSibling as HTMLPreElement)?.innerText || '';
}

</script>