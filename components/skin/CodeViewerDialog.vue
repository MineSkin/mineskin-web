<style scoped>
.code-viewer {
    margin: 0;
    padding: 12px;
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.3);
    font-size: 0.875rem;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}

.tok-punct {
    color: rgba(255, 255, 255, 0.6);
}

.tok-string {
    color: #c3e88d;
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
    color: rgba(255, 255, 255, 0.5);
    font-style: italic;
}

.tok-blob {
    cursor: pointer;
    text-decoration: underline dotted;
}

.tok-blob-length {
    margin: 0 4px;
    padding: 0 4px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.75rem;
    white-space: nowrap;
}
</style>
<template>
    <v-dialog v-model="open" width="100%" max-width="1000" scrollable>
        <v-card :title="$t('Usage example')" prepend-icon="mdi-code-braces">
            <template v-slot:append>
                <v-btn icon="mdi-close" variant="text" size="small" :aria-label="$t('Close')" @click="open = false"/>
            </template>
            <v-card-text>
                <pre class="code-viewer"><template v-for="(token, index) in tokens" :key="index"><span
                    v-if="token.blob && !showFullBlobs"
                    class="tok-string tok-blob"
                    role="button"
                    tabindex="0"
                    :title="$t('Show full texture data')"
                    @click="showFullBlobs = true"
                    @keydown.enter="showFullBlobs = true"
                >{{ shortenBlob(token.text) }}<span class="tok-blob-length">{{ $t('{count} characters', {count: token.text.length - 2}) }}</span></span><span
                    v-else
                    :class="'tok-' + token.type"
                >{{ token.text }}</span></template></pre>
            </v-card-text>
            <v-card-actions>
                <v-switch
                    v-if="hasBlobs"
                    v-model="showFullBlobs"
                    :label="$t('Show full texture data')"
                    color="primary"
                    density="compact"
                    hide-details
                    class="ml-2"
                />
                <v-spacer/>
                <v-btn
                    prepend-icon="mdi-content-copy"
                    variant="tonal"
                    color="primary"
                    @click="emit('copy')"
                >{{ copied ? $t('Copied!') : $t('Copy to Clipboard') }}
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
    copied?: boolean;
}>();
const emit = defineEmits<{
    copy: [];
}>();

const open = defineModel<boolean>({default: false});
const showFullBlobs = ref(false);

const tokens = computed(() => tokenize(props.value, detectLang(props.value, props.lang)));
const hasBlobs = computed(() => tokens.value.some(t => t.blob));

// Shows the start of a long base64 string; the full value is still what gets copied.
function shortenBlob(quoted: string) {
    const quote = quoted[0];
    return quoted.substring(0, 13) + '…' + quote;
}
</script>
