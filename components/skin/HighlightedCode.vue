<template>
    <pre class="highlighted-code"><template v-for="(token, index) in tokens" :key="index"><span
        v-if="token.blob && collapseBlobs"
        class="tok-string tok-blob"
        role="button"
        tabindex="0"
        :title="$t('Show full texture data')"
        @click="emit('expand', false)"
        @keydown.enter="emit('expand', true)"
        @keydown.space.prevent="emit('expand', true)"
    ><span class="tok-blob-text">{{ shortenBlob(token.text) }}</span><span class="tok-blob-length">{{ $t('{count} characters', {count: token.text.length - 2}) }}</span></span><span
        v-else
        :class="'tok-' + token.type"
    >{{ token.text }}</span></template></pre>
</template>
<script setup lang="ts">
import { type CodeLang, detectLang, tokenize } from "~/util/codeTokens";

const props = defineProps<{
    value: string;
    lang: CodeLang;
    /** Show long base64 values (texture value and signature) shortened, as buttons that emit "expand". */
    collapseBlobs?: boolean;
}>();
const emit = defineEmits<{
    /** A shortened value was activated; fromKeyboard is set for Enter and Space. */
    expand: [fromKeyboard: boolean];
}>();

const tokens = computed(() => tokenize(props.value, detectLang(props.value, props.lang)));

// Shows the start of a long base64 string; the full value is still what gets copied.
function shortenBlob(quoted: string) {
    const quote = quoted[0];
    return quoted.substring(0, 13) + '…' + quote;
}
</script>
<style scoped>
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
