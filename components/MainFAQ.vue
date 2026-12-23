<template>
    <v-row>
        <v-col>
            <h4 class="text-h5 mb-4">{{ $t("Frequently Asked Questions") }}</h4>
        <SnowDrift shape="low" side="right" offset="10%" :width="80" :height="7"/>
        <v-expansion-panels variant="accordion" multiple>
            <v-expansion-panel
                :text="$t('faq_what_is_a')"
                :title="$t('What is MineSkin?')"
            />
            <v-expansion-panel
                :text="$t('faq_use_a')"
                :title="$t('faq_use_q')"
            />
            <v-expansion-panel
                :text="$t('faq_direct_a')"
                :title="$t('faq_direct_q')"
            />
            <v-expansion-panel
                :text="$t('faq_why_a')"
                :title="$t('faq_why_q')"
            />
            <v-expansion-panel
                :text="$t('faq_how_a')"
                :title="$t('faq_how_q')"
            />
            <v-expansion-panel
                :title="$t('faq_help_q')"
            >
                <template v-slot:text>
                    <i18n-t keypath="faq_help_a" tag="span" scope="global">
                        <template #link>
                            <a href="https://account.mineskin.org?utm_source=web&utm_medium=link&utm_campaign=faq_acc_man"
                               target="_blank">{{ $t("Account Manager") }}</a>
                        </template>
                    </i18n-t>
                </template>
            </v-expansion-panel>
            <v-expansion-panel
                :title="$t('faq_api_q')"
            >
                <template v-slot:text>
                    <i18n-t keypath="faq_api_a" tag="span" scope="global">
                        <template #link>
                            <a href="https://docs.mineskin.org" target="_blank">{{ $t("MineSkin Docs") }}</a>
                        </template>
                    </i18n-t>
                </template>
            </v-expansion-panel>
            <v-expansion-panel>
                <a href="https://docs.mineskin.org/docs/wiki/faq" target="_blank" class="v-expansion-panel-title py-0">
                        <span>
                            {{ $t("All FAQs") }}
                            <v-icon icon="mdi-open-in-new"></v-icon>
                        </span>
                </a>
            </v-expansion-panel>
        </v-expansion-panels>
        </v-col>
    </v-row>
</template>
<script setup lang="ts">
</script>
