<style>
.app-bar-link {
    color: white;
    text-decoration: none;
    cursor: pointer;
}

.rainbow .v-tab__slider {
    background: linear-gradient(90deg, #FE0000 16.66%,
    #FD8C00 16.66%, 33.32%,
    #FFE500 33.32%, 49.98%,
    #119F0B 49.98%, 66.64%,
    #0644B3 66.64%, 83.3%,
    #C22EDC 83.3%) !important;
    height: 4px !important;
}

.v-tab.v-tab.v-btn {
    min-width: 70px !important;
}

@media (max-width: 410px) {
    .v-app-bar .v-tab.v-tab.v-btn {
        min-width: 15vw !important;
        padding-inline: 12px;
    }
}

@media (min-width: 960px) and (max-width: 1100px) {
    .v-app-bar .v-tab.v-tab.v-btn {
        padding-inline: 8px;
    }

    .v-app-bar .v-toolbar__content > .v-toolbar-title {
        margin-inline-start: 8px !important;
        font-size: 1rem !important;
    }
}

@media (max-width: 960px) {
    .v-toolbar__content > .v-toolbar-title {
        margin-inline-start: 8px !important;
    }

    .v-toolbar-title {
        font-size: 1rem !important;
    }
}
</style>
<template>
    <v-app-bar density="comfortable" class="px-2 px-sm-4" color="mskindigo">
        <!-- the hat sticks out of the usual 40x40 box, the negative margin keeps the head in place -->
        <!-- not a v-img, that would start out hidden and fade in -->
        <img
            v-if="christmas"
            :src="christmasLogo"
            alt=""
            class="flex-shrink-0"
            style="width: 42.5px; height: 45px; margin: -5px -1.25px 0"
            @click="router.push(localePath('/'))"
        />
        <v-img
            v-else
            src="~/assets/img/mineskin-x64.png"
            class="flex-shrink-0"
            aspect-ratio="1"
            max-width="40"
            max-height="40"
            @click="router.push(localePath('/'))"
        ></v-img>
        <v-app-bar-title :class="{'flex-0-1': mdAndUp}">
            <nuxt-link class="app-bar-link" :to="localePath('/')">
                <span v-if="mdAndUp" class="mr-1">MineSkin</span>
                <span v-if="plan" class="font-weight-light text-member text-capitalize">{{ plan }}</span>
                <v-chip
                    v-if="mdAndUp &&  config.public.isDev "
                    density="compact"
                    :color="config.public.isDev ? 'warning' :'secondary'"
                    variant="flat"
                    class="ml-2"
                    @click.prevent.stop="openDevOverrides"
                >
                    {{ config.public.isDev ? 'Dev Mode' : '' }}
                </v-chip>
            </nuxt-link>
        </v-app-bar-title>

        <v-spacer v-if="mdAndUp"></v-spacer>

        <div class="d-flex flex-auto" v-if="mdAndUp">
            <!--            <v-btn icon-->
            <!--                   v-if="mdAndUp"-->
            <!--                   @click="searching ? search() : showSearch()"-->
            <!--            >-->
            <!--                <v-icon>mdi-magnify</v-icon>-->
            <!--            </v-btn>-->
            <v-expand-x-transition>
                <v-text-field
                    v-if="mdAndUp"
                    ref="searchField"
                    density="compact"
                    v-model="filter"
                    :placeholder="$t('Search Skins')"
                    clearable
                    @keydown.enter="search()"
                    hide-details
                    single-line
                    :min-width="lgAndUp ? '20vw' : '16vw'"
                    prepend-inner-icon="mdi-magnify"
                    :aria-label="$t('Search Skins')"
                />
            </v-expand-x-transition>
        </div>

        <v-spacer v-if="mdAndUp"></v-spacer>

        <v-tabs
            align-tabs="end"
            stacked
            :class="{'rainbow': rainbow }"
        >
            <v-tab :to="localePath('/')">
                <span v-if="mdAndUp">{{ $t("Generate") }}</span>
                <v-icon v-else icon="mdi-home"></v-icon>
            </v-tab>
            <v-tab :to="localePath('/skins')">
                <span v-if="mdAndUp">{{ $t("Gallery") }}</span>
                <v-icon v-else icon="mdi-image-search"></v-icon>
            </v-tab>
            <v-tab v-if="isHydrated" :to="localePath('/my-skins')">
                <span v-if="mdAndUp">{{ $t("My Skins") }}</span>
                <v-icon v-else icon="mdi-view-grid"></v-icon>
            </v-tab>
        </v-tabs>

        <v-divider v-if="mdAndUp" vertical class="mx-2 mx-lg-4 my-2"/>

        <template v-slot:append>
            <v-btn v-if="mdAndUp"
                   class="px-2 px-lg-4"
                   variant="text"
                   target="_blank"
                   href="https://account.mineskin.org/store?utm_source=web&utm_medium=link&utm_campaign=nav_store">
                <template #prepend>
                    <v-icon icon="mdi-storefront-outline" color="#ffcb5f"/>
                </template>
                {{ $t("Store") }}
            </v-btn>
            <NotificationModalButton v-if="mdAndUp"/>

            <v-btn variant="text" rounded="pill" height="48" class="px-1"
                   :aria-label="accountLabel" :aria-expanded="jobsDrawer"
                   @click="jobsDrawer = !jobsDrawer">
                <v-badge :model-value="pendingJobCount > 0"
                         :content="pendingJobCount" :aria-label="$t('pending_jobs', pendingJobCount)"
                         color="rgb(var(--v-theme-warning))" text-color="#000" offset-x="-3" offset-y="3"
                >
                    <v-avatar class="user-avatar" :class="{'member':isMember}" color="info">
                        <v-img v-if="authed" :src="authStore.user?.picture||PLACEHOLDER_HEAD" alt=""/>
                        <v-icon v-else icon="mdi-account"/>
                    </v-avatar>
                </v-badge>
                <v-icon icon="mdi-chevron-down" size="small" class="ms-1"/>
                <v-tooltip activator="parent" location="bottom" :disabled="jobsDrawer">{{ accountLabel }}</v-tooltip>
            </v-btn>
        </template>

    </v-app-bar>
</template>
<script setup lang="ts">

import { useAuthStore } from "~/stores/auth";
import { useQueueStore } from "~/stores/queue";
import { storeToRefs } from "pinia";
import { computed, onMounted } from "vue";
import { PLACEHOLDER_HEAD } from "~/util/skin";
import { useDevOverridesStore } from "~/stores/devOverrides";
import { isChristmasSeason } from "~/util/season";
import christmasLogo from "~/assets/img/mineskin-christmas-x128.png";

const config = useRuntimeConfig();

const localePath = useLocalePath();

const router = useRouter();
const route = useRoute();

const authStore = useAuthStore();
const queueStore = useQueueStore();

const isHydrated = ref(false);

const {mdAndUp, lgAndUp} = useDisplay();
const {t} = useI18n();

const {authed, grants} = storeToRefs(authStore);
const {jobsDrawer} = storeToRefs(queueStore);
const pendingJobCount = computed(() => isHydrated.value ? queueStore.pendingJobCount : 0);

const accountLabel = computed(() => {
    const label = t('Account & jobs');
    return pendingJobCount.value > 0
        ? `${ label } · ${ t('pending_jobs', pendingJobCount.value) }`
        : label;
});

const filter = ref<string>(`${ route.query?.search || '' }`);

// keep the field in line with the page, e.g. after browser back or leaving the search results
watch(() => route.query?.search, (value) => {
    filter.value = `${ value || '' }`;
});

const search = () => {
    // clearing the field sets it to null
    const term = (filter.value || '').trim();
    if (term === '') {
        return;
    }
    router.push({
        // localePath keeps the visitor's language, a bare /skins switched back to English
        path: localePath('/skins'),
        query: {
            search: term
        },
        force: true,
    });
}

const isMember = computed(() => {
    return authed.value && grants.value?.ad_free; //TODO: use a separate grant for this
});

const plan = computed(() => {
    if (!authed.value) return null;
    if (!grants.value.plan) return null;
    if (grants.value.plan === 'free') return null;
    return grants.value.plan;
})

const openDevOverrides = () => {
    useDevOverridesStore().panelOpen = true;
}

const rainbow = computed(() => {
    const date = new Date();
    const month = date.getUTCMonth();
    return month === 5 || month === 6;
});

const christmas = ref(false);

onMounted(() => {
    isHydrated.value = true;

    // pages are cached, so the date is only checked in the browser
    if (isChristmasSeason()) {
        // the regular logo stays until this one can be shown
        const image = new Image();
        image.onload = () => christmas.value = true;
        image.src = christmasLogo;
    }
})

</script>
