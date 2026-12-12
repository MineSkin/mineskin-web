<template>
    <v-menu v-model="menu" v-if="authStore.authed && $flags.hasFeature('web.collections')">
        <template v-slot:activator="{ props: menuProps }">
            <v-tooltip :text="$t('Add to collection')" location="bottom" :disabled="menu">
                <template v-slot:activator="{ props: tooltipProps }">
                    <v-btn
                        v-bind="mergeProps(menuProps, tooltipProps)"
                        color="surface-variant"
                        icon="mdi-folder-plus"
                        variant="text"
                        density="compact"
                        :aria-label="$t('Add to collection')"
                        :loading="loading || adding"
                    />
                </template>
            </v-tooltip>
        </template>
        <v-list v-if="loading" density="compact">
            <v-list-item :title="$t('Loading collections...')" disabled>
                <template v-slot:prepend>
                    <v-progress-circular indeterminate size="16" width="2" class="mr-2"/>
                </template>
            </v-list-item>
        </v-list>
        <v-list v-else-if="!collectionsRes?.success" density="compact">
            <v-list-item
                :title="$t('Failed to load collections. Click to try again.')"
                prepend-icon="mdi-refresh"
                @click.stop="loadCollections"
            />
        </v-list>
        <v-list v-else density="compact">
            <v-list-item
                v-for="collection in collectionsRes.collections"
                :key="collection.uuid"
                :title="collection.name"
                :disabled="adding"
                @click="add(collection)"
            />
            <v-list-item
                v-if="collectionsRes.collections.length === 0"
                :title="$t('Create a collection on My Skins')"
                :to="localePath('/my-skins')"
            />
        </v-list>
    </v-menu>
</template>
<script setup lang="ts">
import { mergeProps } from "vue";
import type { CollectionListResponse, ListedCollection } from "~/types/Collection";

const props = defineProps<{
    skin: string
}>();

const {$mineskin, $notify, $flags} = useNuxtApp();
const {t: $t} = useI18n();
const localePath = useLocalePath();
const authStore = useAuthStore();

const menu = ref(false);
const loading = ref(false);
const adding = ref(false);
const collectionsRes = ref<CollectionListResponse>();

watch(menu, (value) => {
    if (!value) return;
    loadCollections();
});

async function loadCollections() {
    if (loading.value || !authStore.authed || !$flags.hasFeature('web.collections')) return;
    loading.value = true;
    try {
        collectionsRes.value = await $mineskin.me.collections();
    } catch (e) {
        // the menu shows a retry entry when there is no successful response
        console.error('Failed to load collections', e);
        collectionsRes.value = undefined;
    } finally {
        loading.value = false;
    }
}

async function add(collection: ListedCollection) {
    if (adding.value || !authStore.authed || !$flags.hasFeature('web.collections')) return;
    adding.value = true;
    try {
        const res = await $mineskin.collections.addSkin(collection.uuid, props.skin);
        if (res?.success) {
            $notify({
                text: res.added ? $t('Added to {name}', {name: collection.name}) : $t('Already in {name}', {name: collection.name}),
                color: 'success',
                actionLabel: $t('View'),
                actionLink: '/collections/' + collection.uuid
            });
        }
    } catch (e) {
        console.error('Failed to add skin to collection', e);
        $notify({
            text: $t('Failed to add to {name}. Please try again.', {name: collection.name}),
            color: 'error'
        });
    } finally {
        adding.value = false;
    }
}
</script>
