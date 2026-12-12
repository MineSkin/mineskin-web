<template>
    <v-container>
        <v-row v-if="!selecting">
            <v-col>
                <h2>{{ $t("My Skins") }}</h2>
            </v-col>
            <v-spacer/>
            <v-col cols="auto">
                <v-btn
                    v-if="canSelect"
                    variant="tonal"
                    prepend-icon="mdi-checkbox-multiple-marked-outline"
                    class="mx-2"
                    @click="selecting = true"
                >
                    {{ $t("Select") }}
                </v-btn>
                <v-btn v-if="hasLocalSkins" @click="showLocal=!showLocal" color="secondary" class="mx-2">
                    {{ showLocal ? $t("Hide Local Skins") : $t("Show Local Skins") }}
                </v-btn>
                <v-btn v-if="authStore.authed" :to="localePath('/export')" color="primary" class="mx-2">{{ $t("Export Skins") }}
                </v-btn>
            </v-col>
        </v-row>
        <v-toolbar
            v-else-if="collectionsRes?.success"
            color="surface-light"
            rounded="lg"
            elevation="4"
            class="position-sticky mb-4"
            style="top: calc(var(--v-layout-top) + 8px); z-index: 5"
        >
            <v-btn icon="mdi-close" :aria-label="$t('Cancel')" :disabled="adding" @click="stopSelecting"/>
            <v-toolbar-title>
                {{ selected.length ? $t('n_skins_selected', selected.length) : $t('Select skins to add') }}
            </v-toolbar-title>
            <v-menu>
                <template v-slot:activator="{ props: menuProps }">
                    <v-btn
                        v-bind="menuProps"
                        color="primary"
                        variant="flat"
                        prepend-icon="mdi-folder-plus"
                        append-icon="mdi-menu-down"
                        class="me-2"
                        :aria-label="$t('Add to collection')"
                        :disabled="selected.length === 0"
                        :loading="adding"
                    >
                        <span class="d-none d-sm-inline">{{ $t('Add to collection') }}</span>
                    </v-btn>
                </template>
                <v-list density="compact">
                    <v-list-item
                        v-for="c in collectionsRes.collections"
                        :key="c.uuid"
                        v-bind="collectionProps(c)"
                        :title="c.name"
                        @click="addSelected(c)"
                    />
                    <template v-if="canCreateCollection">
                        <v-divider v-if="collectionsRes.collections.length > 0" class="my-1"/>
                        <v-list-item prepend-icon="mdi-plus" :title="$t('New collection')" :disabled="adding" @click="createDialog = true"/>
                    </template>
                </v-list>
            </v-menu>
            <CollectionEditDialog v-model="createDialog" :limits="collectionsRes.limits" @saved="createdForSelection"/>
        </v-toolbar>
        <v-row v-if="authStore.authed && $flags.hasFeature('web.collections') && collectionsRes?.success">
            <v-col cols="12">
                <h3 class="mb-2">{{ $t('Collections') }}</h3>
                <v-chip
                    v-for="c in collectionsRes.collections"
                    :key="c.uuid"
                    :to="localePath('/collections/' + c.uuid)"
                    :prepend-icon="c.visibility === SkinVisibility2.PRIVATE ? 'mdi-eye-off' : undefined"
                    class="ma-1"
                >
                    {{ c.name }} ({{ c.size }})
                </v-chip>
                <template v-if="collectionsRes.collections.length >= collectionsRes.limits.collections">
                    <action-link
                        href="https://account.mineskin.org/store?utm_source=web&utm_medium=button&utm_campaign=collections"
                        target="_blank"
                        class="upgrade-text-gradient"
                    >
                        {{ $t('✨ Upgrade') }}
                    </action-link>
                    {{ $t('for more collections') }}
                </template>
                <CollectionEditDialog v-else :limits="collectionsRes.limits" @saved="collectionCreated">
                    <template #default="{ props }">
                        <v-chip v-bind="props" prepend-icon="mdi-plus" class="ma-1">
                            {{ $t('New collection') }}
                        </v-chip>
                    </template>
                </CollectionEditDialog>
            </v-col>
        </v-row>
        <v-row v-if="!authStore.authed" justify="center">
            <v-col cols="auto">
                <v-alert type="warning" :text="$t('Sign in to view your skins')">
                    <template #append>
                        <v-btn variant="outlined" @click="loginRedirect">{{ $t("Sign In") }}</v-btn>
                    </template>
                </v-alert>
            </v-col>
        </v-row>
        <v-infinite-scroll v-else-if="!showLocal" :items="skins" :onLoad="onLoad" style="overflow: hidden">
            <v-item-group v-model="selected" multiple>
                <v-row justify="center" dense>
                    <template v-for="(item, index) in skins" :key="item">
                        <!--                    <v-col cols="4" sm="3" md="2">-->
                        <v-col
                            cols="5"
                            xs="5"
                            sm="3"
                            md="2"
                            lg="2"
                            xl="1"
                            class="gallery-item-group ma-2 position-relative"
                        >
                            <skin-link-card :skin="item" :tabindex="selecting ? -1 : undefined"/>
                            <v-item v-if="selecting" v-slot="{ isSelected, toggle }" :value="item.uuid">
                                <button
                                    type="button"
                                    role="checkbox"
                                    :aria-checked="isSelected"
                                    :aria-label="item.name || item.shortId || item.uuid"
                                    class="position-absolute rounded border-md cursor-pointer"
                                    :class="isSelected ? 'border-primary border-opacity-100' : 'border-opacity-0'"
                                    style="inset: 4px; z-index: 1"
                                    :disabled="adding"
                                    @click="toggle"
                                >
                                    <v-icon
                                        :icon="isSelected ? 'mdi-checkbox-marked' : 'mdi-checkbox-blank-outline'"
                                        :color="isSelected ? 'primary' : undefined"
                                        class="position-absolute"
                                        style="top: 8px; left: 8px"
                                    />
                                </button>
                            </v-item>
                        </v-col>
                        <!--                    </v-col>-->
                    </template>
                </v-row>
            </v-item-group>
            <template v-slot:empty>
                <div class="text-center">
                    <div v-if="skins.length === 0">
                        <div class="text-medium-emphasis">{{ $t("You haven't generated any skins yet") }}</div>
                        <v-btn :to="localePath('/')" color="primary" class="mt-2">{{ $t("Generate your first skin") }}</v-btn>
                    </div>
                    <div v-else>{{ $t("No more results") }}</div>
                    <div v-if="!unlimitedHistory" class="mt-4">
                        <v-alert color="primary" variant="tonal" icon="mdi-information" class="mt-1">
                            <template #text>
                                <action-link
                                    href="https://account.mineskin.org/store?utm_source=web&utm_medium=button&utm_campaign=skin_history_unlimited"
                                    target="_blank"
                                    class="upgrade-text-gradient"
                                >
                                    ✨ Upgrade
                                </action-link>
                                to view older skins
                            </template>
                        </v-alert>
                    </div>
                </div>
            </template>
        </v-infinite-scroll>
        <skin-load-error v-if="authStore.authed && !showLocal && loadFailed" :loading="retrying" @retry="retry"/>
        <v-row v-if="showLocal && hasLocalSkins" class="mt-4">
            <v-divider class="my-2"/>
            <v-col cols="12" md="6" v-if="legacySkins && legacySkins.length > 0">
                <h3>Legacy Skins</h3>
                <span class="text-medium-emphasis">Skins stored in your browser that may not be linked to your account (e.g. from the classic website)</span>
                <v-list density="compact">
                    <v-list-item v-for="skin in legacySkins" :key="skin">
                        <template v-slot:title>
                            <NuxtLink :to="localePath('/skins/'+skin)">
                                {{ skin }}
                            </NuxtLink>
                        </template>
                    </v-list-item>
                </v-list>
            </v-col>
            <v-col cols="12" md="6" v-if="mySkins && mySkins.length > 0">
                <h3>Local Skins</h3>
                <span class="text-medium-emphasis">Skins stored in your browser that may not be linked to your account (e.g. generated without being logged in)</span>
                <v-list density="compact">
                    <v-list-item v-for="skin in mySkins" :key="skin">
                        <template v-slot:title>
                            <NuxtLink :to="localePath('/skins/'+skin)">
                                {{ skin }}
                            </NuxtLink>
                        </template>
                    </v-list-item>
                </v-list>
            </v-col>
        </v-row>
        <!--            <v-col v-for="skin in skins">-->
        <!--                <v-card>-->
        <!--                    <v-card-text>-->
        <!--                        {{ skin }}-->
        <!--                    </v-card-text>-->
        <!--                </v-card>-->
        <!--            </v-col>-->
    </v-container>
</template>
<script setup lang="ts">
import { useNuxtApp } from "#app";
import { useSkinStore } from "#imports";
import { computed, onMounted } from "vue";
import ActionLink from "~/components/ActionLink.vue";
import CollectionEditDialog from "~/components/collection/CollectionEditDialog.vue";
import SkinLoadError from "~/components/skin/SkinLoadError.vue";
import { useRetryableLoad } from "~/util/infiniteLoad";
import type { CollectionListResponse, ListedCollection } from "~/types/Collection";
import type { ListedSkin } from "~/types/SkinListResponse";
import { SkinVisibility2 } from "@mineskin/types";

useHead({
    title: 'My Skins'
});

const localePath = useLocalePath();

const router = useRouter()

const {$mineskin, $notify, $flags} = useNuxtApp();
const {t: $t} = useI18n();

const authStore = useAuthStore();

const skinStore = useSkinStore();
const {mySkins, legacySkins} = storeToRefs(skinStore);
// both lists default to [], so check their length rather than the arrays
const hasLocalSkins = computed(() => (legacySkins.value?.length || 0) + (mySkins.value?.length || 0) > 0);

const showLocal = ref(false);
const collectionsRes = ref<CollectionListResponse>();

const selecting = ref(false);
const selected = ref<string[]>([]);
const adding = ref(false);
const createDialog = ref(false);

const canSelect = computed(() => !!collectionsRes.value?.success && !showLocal.value && skins.value.length > 0);
const canCreateCollection = computed(() => {
    return !!collectionsRes.value?.success && collectionsRes.value.collections.length < collectionsRes.value.limits.collections;
});

function collectionCreated(collection: ListedCollection) {
    router.push(localePath('/collections/' + collection.uuid));
}

function collectionProps(item: ListedCollection) {
    const full = !!collectionsRes.value?.success && item.size >= collectionsRes.value.limits.skins;
    return {
        prependIcon: item.visibility === SkinVisibility2.PRIVATE ? 'mdi-eye-off' : item.visibility === SkinVisibility2.UNLISTED ? 'mdi-link' : 'mdi-earth',
        subtitle: full ? $t('Full') : $t('n_skins', item.size),
        disabled: full || adding.value
    };
}

function stopSelecting() {
    selecting.value = false;
    selected.value = [];
}

function createdForSelection(created: ListedCollection) {
    const collections = collectionsRes.value?.collections;
    if (!collections) return;
    collections.push(created);
    // add through the reactive copy, so the new chip's size updates
    addSelected(collections[collections.length - 1]);
}

async function addSelected(collection: ListedCollection) {
    if (adding.value || selected.value.length === 0) return;
    adding.value = true;
    const toAdd = [...selected.value];
    let done = 0;
    let added = 0;
    try {
        for (const skin of toAdd) {
            const res = await $mineskin.collections.addSkin(collection.uuid, skin);
            // the API client already shows the error, e.g. when the collection is full
            if (!res?.success) break;
            done++;
            if (res.added) added++;
        }
    } finally {
        adding.value = false;
        collection.size += added;
        // keep the skins that weren't added selected, so they can go into another collection
        selected.value = toAdd.slice(done);
        if (selected.value.length === 0) {
            selecting.value = false;
        }
    }
    if (done > 0) {
        $notify({
            text: added > 0 ? $t('n_skins_added', {n: added, name: collection.name}, added) : $t('Already in {name}', {name: collection.name}),
            color: 'success',
            actionLabel: $t('View'),
            actionLink: '/collections/' + collection.uuid
        });
    }
}

const loginRedirect = () => {
    authStore.reset();
    setTimeout(() => {
        window.location.href = 'https://account.mineskin.org/login?redirect=https://mineskin.org/my-skins';
    }, 100);
}

const unlimitedHistory = computed(() => authStore.grants?.skin_history_unlimited);

// const {
//     data: skins,
//     status: skinsStatus,
// } = await useLazyFetch(async () => {
//     return $mineskin.skins.list();
// });

const skins = ref<ListedSkin[]>([]);
const after = ref<string | null>(null);
const hasNext = ref(true);

async function api() {
    if (!hasNext.value) return [];
    const response = await $mineskin.me.skins(after.value);
    console.debug(response);
    if (!Array.isArray(response?.skins)) {
        // a failed request (the API client already showed its error), not the end of the list
        throw new Error('Skin list request failed');
    }
    const skins = response.skins;
    hasNext.value = skins.length >= 16;
    if (hasNext.value) {
        let nextAfter = skins[skins.length - 1].uuid!;
        // hacky "fix" for a weird edge-case where the gallery infinitely shows the same set of skins
        if (nextAfter === after.value) {
            console.warn("nextAfter == after", nextAfter, after.value);
            nextAfter = skins[skins.length - 2].uuid!
        }
        after.value = nextAfter;

        // preload next
        $mineskin.me.skins(after.value);
    }
    return skins;
}

async function load({done}) {
    if (!authStore.authed) {
        done('empty');
        return;
    }
    console.debug('load')
    // Perform API call
    let res;
    try {
        res = await api();
    } catch (e) {
        console.error('Failed to load skins', e);
        // shown in the page, with a button to try again
        done('error');
        return;
    }
    if (res.length === 0) {
        done('empty');
        return;
    }

    skins.value.push(...res);

    done('ok')
}

const {onLoad, retry, failed: loadFailed, retrying} = useRetryableLoad(load);

onMounted(async () => {
    if (process.client) {
        try {
            const legacyStorageStr = localStorage.getItem("ngStorage-recentSkins");
            if (legacyStorageStr) {
                localStorage.setItem("ngStorage-recentSkins-legacy", legacyStorageStr);
                console.info("Migrating legacy skin storage");
                const parsed = JSON.parse(legacyStorageStr);
                for (let id of parsed) {
                    skinStore.addLegacySkin(id);
                }
                localStorage.removeItem("ngStorage-recentSkins");
            }
        } catch (e) {
            console.error(e)
        }
    }

    if (!(await authStore.checkAuth())?.authenticated) return;
    if ($flags.hasFeature('web.collections')) {
        collectionsRes.value = await $mineskin.me.collections();
    }
})


</script>