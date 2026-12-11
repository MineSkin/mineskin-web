<template>
    <v-textarea :model-value="value">
        <template v-slot:[location]>
            <div class="d-flex flex-column ga-2">
                <v-tooltip location="bottom" :text="tooltipText">
                    <template v-slot:activator="{ props }">
                        <v-icon
                            v-bind="props"
                            @click="copyToClipboard('textarea')"
                            @keydown.enter="copyToClipboard('textarea')"
                            @keydown.space.prevent="copyToClipboard('textarea')"
                            role="button"
                            tabindex="0"
                            :aria-label="tooltipText"
                        >mdi-content-copy
                        </v-icon>
                    </template>
                </v-tooltip>
                <v-tooltip v-if="lang" location="bottom" :text="$t('Expand')">
                    <template v-slot:activator="{ props }">
                        <v-icon
                            v-bind="props"
                            @click="viewerOpen = true"
                            @keydown.enter="viewerOpen = true"
                            @keydown.space.prevent="viewerOpen = true"
                            role="button"
                            tabindex="0"
                            :aria-label="$t('Expand')"
                        >mdi-arrow-expand
                        </v-icon>
                    </template>
                </v-tooltip>
                <!-- Inside the slot so the component keeps one root element; the dialog renders in an overlay. -->
                <CodeViewerDialog
                    v-if="lang"
                    v-model="viewerOpen"
                    :value="value"
                    :lang="lang"
                    :copied="justCopied"
                    @copy="copyToClipboard('viewer')"
                />
            </div>
        </template>
    </v-textarea>
</template>
<script setup lang="ts">
import { useNuxtApp } from "nuxt/app";
import type { CodeLang } from "~/util/codeTokens";
import CodeViewerDialog from "~/components/skin/CodeViewerDialog.vue";

const props = defineProps<{
    value: string,
    contentKey?: string,
    location: 'append' | 'prepend',
    /** Language of the value. When set, an expand button opens it in a highlighted viewer. */
    lang?: CodeLang
}>();

const {$gtag, $notify} = useNuxtApp();
const {t: $t} = useI18n();

const justCopied = ref(false);
const viewerOpen = ref(false);
const tooltipText = computed(() => {
    return justCopied.value ? $t('Copied!') : $t('Copy to Clipboard');
});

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
