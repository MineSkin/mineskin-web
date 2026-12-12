<style scoped>
pre.code-viewer {
    margin: 0;
    padding: 12px;
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.3);
    font-size: 0.875rem;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: normal;
    word-break: normal;
    overflow-x: auto;
}

pre.code-viewer--fullscreen {
    overflow-wrap: anywhere;
}
</style>
<style>
/* Anchor the dialog near the top so expanding the texture data grows it downwards
   instead of moving the header (and the toggle under the cursor). */
.code-viewer-dialog:not(.v-dialog--fullscreen) {
    align-items: flex-start;
}

.code-viewer-dialog:not(.v-dialog--fullscreen) > .v-overlay__content {
    margin-top: 10vh;
    max-height: calc(100% - 10vh - 24px);
}
</style>
<template>
    <v-dialog v-model="open" :aria-label="label || $t('Usage example')" class="code-viewer-dialog" width="auto" min-width="min(560px, 100%)" max-width="min(1400px, 95vw)" :fullscreen="smAndDown" scrollable>
        <v-card :title="label || $t('Usage example')" prepend-icon="mdi-code-braces">
            <template v-slot:append>
                <v-tooltip v-if="hasBlobs" ref="blobTooltip" location="bottom" :text="blobToggleText">
                    <template v-slot:activator="{ props: tooltipProps }">
                        <v-btn
                            v-bind="tooltipProps"
                            :icon="showFullBlobs ? 'mdi-unfold-less-horizontal' : 'mdi-unfold-more-horizontal'"
                            variant="text"
                            size="small"
                            :aria-label="blobToggleText"
                            @click="showFullBlobs = !showFullBlobs"
                        />
                    </template>
                </v-tooltip>
                <v-btn icon="mdi-close" variant="text" size="small" :aria-label="$t('Close')" @click="open = false"/>
            </template>
            <v-card-text>
                <HighlightedCode
                    class="code-viewer"
                    :class="{'code-viewer--fullscreen': smAndDown}"
                    :value="value"
                    :lang="lang"
                    :collapse-blobs="!showFullBlobs"
                    @expand="expandBlobs"
                />
            </v-card-text>
            <v-card-actions class="px-6 pb-4 ga-4">
                <div v-if="hint" class="d-flex align-center ga-2 text-body-2 text-medium-emphasis">
                    <v-icon icon="mdi-information-outline" color="secondary" size="small"/>
                    {{ hint }}
                </div>
                <v-btn
                    class="ml-auto flex-shrink-0"
                    prepend-icon="mdi-content-copy"
                    variant="tonal"
                    color="primary"
                    @click="emit('copy')"
                >{{ copied ? $t('Copied!') : $t('Copy full example') }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>
<script setup lang="ts">
import { type CodeLang, detectLang, tokenize } from "~/util/codeTokens";
import HighlightedCode from "~/components/skin/HighlightedCode.vue";

const props = defineProps<{
    value: string;
    lang: CodeLang;
    label?: string;
    hint?: string;
    copied?: boolean;
}>();
const emit = defineEmits<{
    copy: [];
}>();

const {smAndDown} = useDisplay();
const {t} = useI18n();
const open = defineModel<boolean>({default: false});
const showFullBlobs = ref(false);
const blobTooltip = ref();

// Expanding removes the focused inline value, so hand keyboard focus to the header toggle that can shorten it again.
function expandBlobs(fromKeyboard: boolean) {
    showFullBlobs.value = true;
    if (fromKeyboard) {
        nextTick(() => blobTooltip.value?.activatorEl?.focus());
    }
}

const tokens = computed(() => tokenize(props.value, detectLang(props.value, props.lang)));
const hasBlobs = computed(() => tokens.value.some(t => t.blob));
const blobToggleText = computed(() => showFullBlobs.value ? t('Shorten texture data') : t('Show full texture data'));
</script>
