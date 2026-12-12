<template>
    <div>
        <v-textarea
            :model-value="value"
            :aria-label="label"
            class="example-textarea"
            :rows="rows"
            no-resize
            hide-details
            readonly
        />
        <div class="d-flex flex-wrap align-center ga-2 mt-2">
            <slot name="actions"/>
            <div class="d-flex ga-2 ms-auto">
            <v-btn
                v-if="lang"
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
            v-if="lang"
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

const props = withDefaults(defineProps<{
    value: string,
    contentKey?: string,
    label?: string,
    rows?: number,
    /** Language of the value. When set, an expand button opens it in a highlighted viewer. */
    lang?: CodeLang,
    /** Short note shown next to the viewer's copy button, e.g. where to paste the example. */
    hint?: string
}>(), {rows: 8});

const {$gtag, $notify} = useNuxtApp();
const {t: $t} = useI18n();

const justCopied = ref(false);
const viewerOpen = ref(false);
// The dialog opens from this button and returns focus to it when closed.
const expandButton = ref();

async function copyToClipboard(element: 'textarea' | 'viewer') {
    try {
        await navigator.clipboard.writeText(props.value);
    } catch (e) {
        console.error('copy to clipboard failed', e);
        $notify({
            text: $t('Failed to copy to clipboard'),
            color: 'error'
        });
        return;
    }
    justCopied.value = true;
    setTimeout(() => {
        justCopied.value = false;
    }, 2000);
    try {
        if (props.contentKey) {
            $gtag('event', 'copy_text', {
                content_key: props.contentKey,
                element
            })
        }
    } catch (e) {
        console.error(e);
    }
}
</script>
<style scoped>
.example-textarea :deep(textarea) {
    font-family: "Roboto Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.8125rem;
    line-height: 1.5;
    min-height: var(--example-min-height, 0);
}
</style>
