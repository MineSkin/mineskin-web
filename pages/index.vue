<template>
    <v-container class="mb-4">
        <v-row>
            <v-col cols="12">
                <h1>MineSkin</h1>
                <p>{{ $t("Automate Minecraft Skin Signature Generation") }}</p>
            </v-col>
        </v-row>
        <!-- flags and dismissals are only known in the browser -->
        <ClientOnly>
            <v-row v-if="notificationBanner" justify="center">
                <v-col v-if="notificationBanner.large === true" cols="12" md="8" class="position-relative">
                    <v-card :color="notificationBanner.color||'warning'" :href="notificationBanner.link||false"
                            target="_blank">
                        <v-card-title class="text-wrap pe-12">{{ notificationBanner.title }}</v-card-title>
                        <v-card-text>{{ notificationBanner.text }}</v-card-text>
                    </v-card>
                    <!-- outside the card, which is a link when the flag has one -->
                    <v-btn icon="$close" size="small" variant="text" class="position-absolute top-0 right-0 ma-4"
                           :aria-label="$t('$vuetify.close')" @click="dismissNotificationBanner"/>
                </v-col>
                <v-col v-else cols="12">
                    <v-alert density="compact" class="text-break" :color="notificationBanner.color||'warning'" closable
                             @click:close="dismissNotificationBanner">
                        <strong class="me-2">{{ notificationBanner.title }}</strong>
                        <a v-if="notificationBanner.link" :href="notificationBanner.link" target="_blank"
                           style="color: inherit">{{ notificationBanner.text || notificationBanner.link }}</a>
                        <span v-else>{{ notificationBanner.text }}</span>
                    </v-alert>
                </v-col>
            </v-row>
        </ClientOnly>
        <v-row>
            <v-col cols="12">
                <SnowDrift shape="tall" side="right" offset="4%" :width="140" :height="12"/>
                <LatestSkinsPreviewList/>
            </v-col>
        </v-row>
        <v-row class="text-center">
            <ad-info-wrapper>
                <template #default>
                    <!-- web v2 index middle banner -->
                    <ad-wrappper ad-slot="3929622901"/>
                    <!--                    <ad-manager-wrappper-->
                    <!--                        ad-slot="/23325865428/msg_am_index_middle_banner"-->
                    <!--                        ad-id="div-gpt-ad-1772184349712-0"-->
                    <!--                    />-->
                </template>
            </ad-info-wrapper>
        </v-row>
        <v-row class="mb-2">
            <v-col cols="12">
                <SnowDrift shape="low" side="left" offset="6%" :width="110" :height="9"/>
                <GeneratePanel/>
            </v-col>
        </v-row>

        <v-divider class="my-4"/>

        <v-row justify="center" class="my-4">
            <v-col cols="12" lg="5" xl="3" order-md="last">
                <h4 class="text-h5 mb-4">{{ $t("Stats") }}</h4>
                <StatsPanel/>
            </v-col>
            <v-col cols="12" lg="7" xl="6">
                <MainFAQ class="mb-2"/>
                <MemberStatsPanel/>
                <!-- web v2 faq banner -->
                <!--                <ad-wrappper ad-slot="8238741844"/>-->
            </v-col>
        </v-row>
        <v-row class="my-10">
        </v-row>
    </v-container>
</template>
<script setup lang="ts">
import { useNuxtApp, useState } from "#app";
import { storeToRefs } from "pinia";
import { useNow } from "@vueuse/core";
import { useSettingsStore } from "~/stores/settings";
import AdWrappper from "~/components/ad/AdWrappper.vue";
import LatestSkinsPreviewList from "~/components/skin/LatestSkinsPreviewList.vue";
import MainFAQ from "~/components/MainFAQ.vue";
import AdInfoWrapper from "~/components/ad/AdInfoWrapper.vue";
import MemberStatsPanel from "~/components/stats/MemberStatsPanel.vue";

import '~/assets/css/font.css'

const {$notify, $flags} = useNuxtApp();

const {dismissedNotificationBanners} = storeToRefs(useSettingsStore());

const now = useNow({interval: 1000 * 30});

const ISO_DATE_TIME_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

const activeNotificationBanner = computed(() => {
    try {
        if ($flags.hasFeature('web.notification_banner')) {
            const banner = JSON.parse($flags.getValue('web.notification_banner'));
            if (banner?.title || banner?.text) {
                return {...banner, id: banner.id || `${ banner.title } ${ banner.text }`};
            }
        }
    } catch (e) {
        console.error('Failed to parse notification banner flag', e);
    }
    return undefined;
})

const notificationBanner = computed(() => {
    const banner = activeNotificationBanner.value;
    if (!banner || dismissedNotificationBanners.value.includes(banner.id)) return undefined;
    // an invalid date never hides the banner
    if (ISO_DATE_TIME_WITH_ZONE.test(banner.until) && now.value.getTime() >= Date.parse(banner.until)) return undefined;
    return banner;
})

const dismissNotificationBanner = () => {
    dismissedNotificationBanners.value.push(notificationBanner.value.id);
}
</script>