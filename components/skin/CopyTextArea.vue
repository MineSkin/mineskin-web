<template>
    <div>
        <!-- Focusable so keyboard users can scroll long examples. -->
        <HighlightedCode
            v-if="lang"
            class="example-code"
            :style="{'--example-rows': rows}"
            :value="value"
            :lang="lang"
            role="region"
            tabindex="0"
            :aria-label="label"
        />
        <pre
            v-else
            class="example-code"
            :style="{'--example-rows': rows}"
            role="region"
            tabindex="0"
            :aria-label="label"
        >{{ value }}</pre>
        <div class="d-flex flex-wrap align-center ga-2 mt-2">
            <slot name="actions"/>
            <div class="d-flex ga-2 ms-auto">
            <v-btn
                v-if="lang && expandable"
                ref="expandButton"
                prepend-icon="mdi-arrow-expand"
                variant="text"
                size="small"
            >{{ $t('Expand') }}</v-btn>
            <v-btn
                prepend-icon="mdi-content-copy"
                variant="tonal"
                color="primary"
                size="small"
                @click="copyToClipboard('textarea')"
            >{{ justCopied ? $t('Copied!') : $t('Copy') }}</v-btn>
            </div>
        </div>
        <CodeViewerDialog
            v-if="lang && expandable"
            v-model="viewerOpen"
            :activator="expandButton"
            :value="value"
            :lang="lang"
            :label="label"
            :hint="hint"
            :copied="justCopied"
            @copy="copyToClipboard('viewer')"
        />
    </div>
</template>
<script setup lang="ts">
import { useNuxtApp } from "nuxt/app";
import type { CodeLang } from "~/util/codeTokens";
import CodeViewerDialog from "~/components/skin/CodeViewerDialog.vue";
import HighlightedCode from "~/components/skin/HighlightedCode.vue";

const props = withDefaults(defineProps<{
    value: string,
    contentKey?: string,
    label?: string,
    rows?: number,
    /** Language of the value, used for highlighting. */
    lang?: CodeLang,
    /** Show an expand button that opens the value in a larger viewer. Needs lang. */
    expandable?: boolean,
    /** Short note shown next to the viewer's copy button, e.g. where to paste the example. */
    hint?: string
}>(), {rows: 8, expandable: true});

const {$gtag, $notify} = useNuxtApp();
const {t: $t} = useI18n();

const justCopied = ref(false);
const viewerOpen = ref(false);
// The dialog opens from this button and returns focus to it when closed.
const expandButton = ref();

// The example can change (version switch) while this box stays mounted, so clear "Copied!" with it.
watch(() => props.value, () => {
    justCopied.value = false;
});

async function copyToClipboard(element: 'textarea' | 'viewer') {
    // Read these before the await: a version switch during the write must not change what is reported.
    const value = props.value;
    const contentKey = props.contentKey;
    try {
        await navigator.clipboard.writeText(value);
    } catch (e) {
        console.error('copy to clipboard failed', e);
        $notify({
            text: $t('Failed to copy to clipboard'),
            color: 'error'
        });
        return;
    }
    if (value === props.value) {
        justCopied.value = true;
    }
    setTimeout(() => {
        justCopied.value = false;
    }, 2000);
    try {
        if (contentKey) {
            $gtag('event', 'copy_text', {
                content_key: contentKey,
                element
            })
        }
    } catch (e) {
        console.error(e);
    }
}
</script>
<style scoped>
.example-code {
    margin: 0;
    padding: 10px 12px;
    border-radius: 4px;
    background: rgba(0, 0, 0, 0.3);
    font-family: "Roboto Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.8125rem;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    max-height: calc(var(--example-rows) * 1.5em + 20px);
    overflow-y: auto;
}
</style>
