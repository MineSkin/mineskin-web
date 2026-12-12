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

.tok-punct {
    color: rgba(255, 255, 255, 0.72);
}

.tok-string {
    color: #c3e88d;
    overflow-wrap: anywhere;
}

.tok-number {
    color: #f78c6c;
}

.tok-keyword,
.tok-command {
    color: rgb(var(--v-theme-primary));
}

.tok-key {
    color: rgb(var(--v-theme-secondary));
}

.tok-selector,
.tok-id {
    color: rgb(var(--v-theme-accent));
}

.tok-type {
    color: #ffcb6b;
}

.tok-comment {
    color: rgba(255, 255, 255, 0.62);
    font-style: italic;
}

.tok-blob {
    cursor: pointer;
    white-space: nowrap;
}

.tok-blob-text {
    text-decoration: underline dotted;
}

.tok-blob-length {
    margin: 0 4px;
    padding: 0 4px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.75rem;
    display: inline-block;
    text-decoration: none;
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
                <pre class="code-viewer" :class="{'code-viewer--fullscreen': smAndDown}"><template v-for="(token, index) in tokens" :key="index"><span
                    v-if="token.blob && !showFullBlobs"
                    class="tok-string tok-blob"
                    role="button"
                    tabindex="0"
                    :title="$t('Show full texture data')"
                    @click="showFullBlobs = true"
                    @keydown.enter="expandBlobsFromKeyboard"
                    @keydown.space.prevent="expandBlobsFromKeyboard"
                ><span class="tok-blob-text">{{ shortenBlob(token.text) }}</span><span class="tok-blob-length">{{ $t('{count} characters', {count: token.text.length - 2}) }}</span></span><span
                    v-else
                    :class="'tok-' + token.type"
                >{{ token.text }}</span></template></pre>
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

// Expanding removes the focused inline value, so hand focus to the header toggle that can shorten it again.
function expandBlobsFromKeyboard() {
    showFullBlobs.value = true;
    nextTick(() => blobTooltip.value?.activatorEl?.focus());
}

const tokens = computed(() => tokenize(props.value, detectLang(props.value, props.lang)));
const hasBlobs = computed(() => tokens.value.some(t => t.blob));
const blobToggleText = computed(() => showFullBlobs.value ? t('Shorten texture data') : t('Show full texture data'));

// Shows the start of a long base64 string; the full value is still what gets copied.
function shortenBlob(quoted: string) {
    const quote = quoted[0];
    return quoted.substring(0, 13) + '…' + quote;
}
</script>
