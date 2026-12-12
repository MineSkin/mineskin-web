<style scoped>
.section-col {
    transition: max-width 1s;
}

.section-upload, .section-url, .section-user {
    min-height: 180px;
}

.drop-area {
    transition: background-color .2s ease-in-out;
}
</style>
<template>
    <v-sheet
        rounded
        elevation="1"
        class="mx-auto px-4 pt-0 pb-4 drop-area"
        :class="draggingDebounced ? 'border-md border-secondary border-opacity-100' : 'bg-surface border-md border-surface'"
        @dragover.prevent="onDragStart"
        @dragstart.prevent="onDragStart"
        @dragleave.prevent="onDragEnd"
        @drop.prevent="onDrop"
    >
        <h3 class="text-h6 mb-2 pt-1">
            <span class="d-inline-block pt-2">{{ $t("Generate New Skin Data") }}</span>
        </h3>
        <dbg :data="{generateType,generateType_,imageCount,cape,capePreview}"/>
        <v-row class="my-2 d-flex text-center"
               :justify="generateType === GenerateType.UPLOAD ? 'center':generateType===GenerateType.USER?'end':'start'">
            <v-col
                :cols="12"
                :md="!generateType ? 4:generateType === GenerateType.URL ? 6 : 'auto'"
                class="section-col"
                :class="{'mx-4':mdAndUp,'my-2':!mdAndUp}"
            >
                <GenerateUrlSection
                    class="section-url flex-column"
                    :class="{'d-flex':!generateType || generateType === GenerateType.URL}"
                    v-show="!generateType || generateType === GenerateType.URL"
                    v-model="urls"
                    @continue="onEnterContinue"
                    :generating="generating"
                />
            </v-col>
            <v-divider :vertical="mdAndUp" v-show="!generateType"/>
            <v-col
                :cols="12"
                :md="!generateType?'':generateType === GenerateType.UPLOAD ? 4 : 4"
                class="section-col"
                :class="{'mx-4':mdAndUp,'my-2':!mdAndUp}"
            >
                <GenerateUploadSection
                    class="section-upload flex-column"
                    :class="{'d-flex':!generateType || generateType === GenerateType.UPLOAD}"
                    v-show="!generateType || generateType === GenerateType.UPLOAD"
                    v-model="uploadFiles"
                    @pick="showFilePicker()"
                    :generating="generating"
                />
            </v-col>
            <v-divider :vertical="mdAndUp" v-show="!generateType"/>
            <v-col
                :cols="12"
                :md="!generateType ? 4 : generateType === GenerateType.USER ? 6 : 'auto'"
                class="section-col"
                :class="{'mx-4':mdAndUp,'my-2':!mdAndUp}"
            >
                <GenerateUserSection
                    class="section-user flex-column"
                    :class="{'d-flex':!generateType || generateType === GenerateType.USER}"
                    v-show="!generateType || generateType === GenerateType.USER"
                    v-model="users"
                    @continue="onEnterContinue"
                    :generating="generating"
                />
            </v-col>
        </v-row>
        <v-row dense justify="center" v-if="imageCount>0">
            <action-link
                class="mx-2"
                @click.prevent="reset"
                icon="mdi-reload"
                :tooltip="$t('Reset Image Selection')">
                {{ $t("Clear Images") }}
            </action-link>
            <action-link
                class="mx-2"
                @click.prevent="jobsDrawer = true"
                icon="mdi-list-status"
                :tooltip="$t('Show Jobs')">
                {{ $t("Show Completed Jobs") }}
            </action-link>
        </v-row>
        <v-divider class="my-4"/>
        <v-expand-transition v-if="isHydrated">
            <v-row v-show="generateType" class="my-2" justify="center">
                <v-spacer></v-spacer>
                <v-col cols="12" :md="optionsColSize">
                    <VisibilitySelect v-model="visibility"/>
                </v-col>
                <v-col cols="12" :md="optionsColSize" v-if="showCollectionSelect">
                    <v-select
                        v-model="collection"
                        v-model:menu="collectionMenu"
                        :label="$t('Collection (optional)')"
                        :items="userCollectionsRes?.success ? userCollectionsRes.collections : []"
                        item-title="name"
                        item-value="uuid"
                        :item-props="collectionProps"
                        :no-data-text="$t('No collections yet')"
                        :hint="$t('Add generated skins to a collection')"
                        persistent-hint
                        clearable
                    >
                        <template v-slot:append-item v-if="canCreateCollection">
                            <v-divider class="mb-1"/>
                            <v-list-item
                                prepend-icon="mdi-plus"
                                :title="$t('New collection')"
                                @click="collectionMenu = false; createCollectionDialog = true"
                            />
                        </template>
                    </v-select>
                    <CollectionEditDialog
                        v-if="userCollectionsRes?.success"
                        v-model="createCollectionDialog"
                        :limits="userCollectionsRes.limits"
                        @saved="collectionCreated"
                    />
                </v-col>
                <v-col cols="12" :md="optionsColSize">
                    <NameInput v-model="name" :generate-type="generateType!" :image-count="imageCount"/>
                </v-col>
                <v-col cols="12" :md="optionsColSize">
                    <v-select
                        :label="$t('Variant')"
                        v-model="variant"
                        :items="Object.values(SkinVariant)"
                        :item-props="variantProps"
                        :hint="$t('Variant of the skin')"
                        persistent-hint
                    />
                </v-col>
                <v-col cols="12" :md="optionsColSize" v-if="showCapeSelect">
                    <v-select
                        :label="$t('Cape (optional)')"
                        v-model="cape"
                        :items="supportedCapes"
                        :item-props="capeProps"
                        :hint="$t('Cape to apply')"
                        persistent-hint
                        clearable
                        :placeholder="$t('No Cape')"
                    >
                        <template v-slot:item="{item,props}">
                            <v-list-item role="option" v-bind="props">
                                <template v-slot:prepend v-if="props.preview">
                                    <v-avatar>
                                        <cape-view :texture="props.preview"/>
                                    </v-avatar>
                                </template>
                            </v-list-item>
                        </template>
                        <template v-slot:append v-if="capePreview">
                            <div>
                                <cape-view :texture="capePreview"/>
                            </div>
                        </template>
                        <template v-slot:message>
                            <span>{{ $t("Optional cape to apply") }} <v-chip text="BETA" size="x-small" color="warning"
                                                                 variant="outlined"/></span>
                        </template>
                    </v-select>
                </v-col>
                <v-spacer></v-spacer>
            </v-row>
        </v-expand-transition>
        <v-expand-transition v-if="isHydrated">
            <v-row v-show="generateType" class="mt-4">
                <v-col cols="12" md="4" class="text-start d-flex flex-column-reverse">
                    <ClientOnly>
                        <v-row class="flex-0-0">
                            <v-col cols="auto">
                                <div v-if="!authStore.authed">
                                    <v-alert color="warning" variant="tonal" icon="mdi-alert-circle" class="mt-1">
                                        <template #text>
                                            <i18n-t
                                                :keypath="imageCount > 1 ? 'signin_banner_multiple' : 'signin_banner_single'"
                                                tag="span">
                                                <template #link>
                                                    <action-link
                                                        href="https://account.mineskin.org/login?redirect=https://mineskin.org/&utm_source=web&utm_medium=link&utm_campaign=generate_banner_signin"
                                                    >
                                                        {{ $t("sign in") }}
                                                    </action-link>
                                                </template>
                                            </i18n-t>
                                        </template>
                                    </v-alert>
                                </div>
                                <div v-else-if="imageCount > 3 && !authStore?.grants?.ad_free">
                                    <v-alert color="primary" variant="tonal" icon="mdi-information" class="mt-1">
                                        <template #title>
                                            {{ $t("Need to generate a lot of skins?") }}
                                        </template>
                                        <template #text>
                                            <i18n-t keypath="upgrade_banner" tag="span">
                                                <template #link>
                                                    <action-link
                                                        href="https://account.mineskin.org/store?utm_source=web&utm_medium=link&utm_campaign=generate_banner_upgrade"
                                                        target="_blank"
                                                        class="upgrade-text-gradient"
                                                    >
                                                        ✨ {{ $t("upgrade options") }}
                                                    </action-link>
                                                </template>
                                            </i18n-t>
                                        </template>
                                    </v-alert>
                                </div>
                            </v-col>
                        </v-row>
                    </ClientOnly>
                </v-col>
                <v-col cols="12" md="4">
                    <!--                    <dbg :data="wrappedJobMap"></dbg>-->
                    <v-row justify="center" class="text-center" dense no-gutters>
                        <v-col>
                            <v-btn
                                color="primary"
                                :text="$t('Generate') + (waitTime>0?' ('+waitTime+')':'')"
                                size="x-large"
                                @click="generate"
                                :disabled="!canGenerate"
                                :loading="generating"
                            ></v-btn>
                        </v-col>
                    </v-row>
                    <v-row justify="center" v-if="waitTime > 0 && !generating" dense>
                        <v-col cols="auto" class="text-caption text-medium-emphasis" role="status">
                            {{ $t("Please wait {seconds}s before generating again", {seconds: waitTime}) }}
                        </v-col>
                    </v-row>
                    <v-row justify="center">
                        <v-col cols="auto" class="text-start">
                            <ClientOnly>
                                <v-expand-transition v-if="isHydrated">
                                    <div v-show="generating">
                                        <v-alert variant="tonal" icon="mdi-loading mdi-spin" role="status">
                                            <template #title>
                                                <div>
                                                    {{ imageCount > 1 ? $t("Generating your skins...") : $t("Generating your skin...") }}
                                                </div>
                                            </template>
                                            <template #text>
                                                <i18n-t keypath="generating_hint" tag="div">
                                                    <template #jobs>
                                                        <action-link @click.prevent="jobsDrawer = true"
                                                                     icon="mdi-list-status"
                                                                     :tooltip="$t('Show Jobs')">{{ $t("Job List") }}
                                                        </action-link>
                                                    </template>
                                                    <template #more>
                                                        <action-link @click.prevent="reset" icon="mdi-reload"
                                                                     :tooltip="$t('Reset Image Selection')">
                                                            {{ $t("generate more skins") }}
                                                        </action-link>
                                                    </template>
                                                </i18n-t>
                                            </template>
                                        </v-alert>
                                    </div>
                                </v-expand-transition>
                            </ClientOnly>
                        </v-col>
                    </v-row>
                </v-col>
                <v-col cols="12" md="4" class="text-end d-flex flex-column-reverse">
                    <ClientOnly>
                        <RateLimitInfoText/>
                    </ClientOnly>
                </v-col>
            </v-row>
        </v-expand-transition>
        <!--        <v-row>-->
        <!--            <dbg :data="{users,uploadFiles,urls,generateType}"/>-->
        <!--        </v-row>-->
    </v-sheet>
</template>
<script setup lang="ts">

import { GenerateType, SkinVariant, SkinVisibility2 } from "@mineskin/types";
import { useLazyAsyncData, useNuxtApp } from "nuxt/app";
import { useQueueStore } from "../../stores/queue";
import { computed, ref } from "vue";
import ActionLink from "../ActionLink.vue";
import GenerateUserSection from "./GenerateUserSection.vue";
import GenerateUploadSection from "./GenerateUploadSection.vue";
import GenerateUrlSection from "./GenerateUrlSection.vue";
import type { GenerateJobResponse } from "~/types/GenerateJobResponse";
import { processNameVariables, sleep } from "~/util/misc";
import { useSettingsStore } from "~/stores/settings";
import { storeToRefs } from "pinia";
import { useGenerateStore } from "~/stores/generate";
import { type FileJson, fileFromJson, fileToJson, imageDimensions } from "~/util/file";
import type { JobSource, WrappedJob } from "~/types/WrappedJob";
import type { CapeListResponse, KnownCape, UserCape, UserCapeListResponse } from "~/types/CapeListResponse";
import type { GenerateOptions } from "~/types/GenerateOptions";
import type { CollectionListResponse, ListedCollection } from "~/types/Collection";
import CollectionEditDialog from "~/components/collection/CollectionEditDialog.vue";
import CapeView from "~/components/skin/CapeView.vue";
import VisibilitySelect from "~/components/generate/options/VisibilitySelect.vue";
import NameInput from "~/components/generate/options/NameInput.vue";
import { refDebounced } from "@vueuse/core";
import type { RateLimitInfo } from "~/types/misc";
import RateLimitInfoText from "~/components/generate/RateLimitInfoText.vue";

const {$mineskin, $notify, $flags, $gtag} = useNuxtApp();
const {t: $t} = useI18n();

const isHydrated = ref(false);

const authStore = useAuthStore();
const queueStore = useQueueStore();
const settingsStore = useSettingsStore();

const {mdAndUp, mdAndDown} = useDisplay();

const {grants} = storeToRefs(authStore);
const {jobsDrawer, lastJobSubmit, wrappedJobMap} = storeToRefs(queueStore);

const {visibility: preferredVisibility} = storeToRefs(settingsStore);

const generateStore = useGenerateStore();
const {
    name,
    visibility,
    variant,
    cape,
    collection,

    uploadFiles,
    urls,
    users,

    generating
} = storeToRefs(generateStore);


const generateType = computed(() => {
    if (!isHydrated.value) return undefined;
    if (urls.value.filter(url => url.length > 0).length > 0) {
        return GenerateType.URL;
    }
    if (users.value.filter(user => user.length > 0).length > 0) {
        return GenerateType.USER;
    }
    if (uploadFiles.value.length > 0) {
        return GenerateType.UPLOAD;
    }
});

const imageCount = computed(() => {
    if (!isHydrated.value) return 0;
    switch (generateType.value) {
        case GenerateType.UPLOAD:
            return uploadFiles.value.length;
        case GenerateType.URL:
            return urls.value.filter(url => url.length > 0).length;
        case GenerateType.USER:
            return users.value.filter(user => user.length > 0).length;
    }
    return 0;
});


const waitTime = ref(0);


//TODO: limit number of images


const visibilities = ref<SkinVisibility2[]>([SkinVisibility2.PUBLIC, SkinVisibility2.UNLISTED]);

const {
    data: knownCapesRes,
    refresh: refreshKnownCapes,
} = useLazyAsyncData<CapeListResponse>(`known-capes`, async () => {
    return (await $mineskin.capes.list());
});

// user-scoped list, tells us which capes this user owns / can actually generate with
const {
    data: userCapesRes
} = useLazyAsyncData<UserCapeListResponse | null>(`user-capes`, async () => {
    if (!authStore.authed) return null;
    return (await $mineskin.me.capes());
}, {
    server: false,
    watch: [() => authStore.authed, grants]
});

const showCollectionSelect = computed(() => authStore.authed && $flags.hasFeature('web.collections'));
const {
    data: userCollectionsRes
} = useLazyAsyncData<CollectionListResponse | null>(`generate-collections`, async () => {
    if (!showCollectionSelect.value) return null;
    return await $mineskin.me.collections();
}, {
    server: false,
    watch: [showCollectionSelect]
});

watch(userCollectionsRes, (res) => {
    if (showCollectionSelect.value && res?.success && collection.value && !res.collections.some(c => c.uuid === collection.value)) {
        collection.value = undefined;
    }
}, {immediate: true});

const collectionMenu = ref(false);
const createCollectionDialog = ref(false);
const canCreateCollection = computed(() => {
    return !!userCollectionsRes.value?.success && userCollectionsRes.value.collections.length < userCollectionsRes.value.limits.collections;
});

function collectionProps(item: ListedCollection) {
    const full = !!userCollectionsRes.value?.success && item.size >= userCollectionsRes.value.limits.skins;
    return {
        prependIcon: item.visibility === SkinVisibility2.PRIVATE ? 'mdi-eye-off' : item.visibility === SkinVisibility2.UNLISTED ? 'mdi-link' : 'mdi-earth',
        subtitle: full ? $t('Full') : $t('n_skins', item.size),
        disabled: full
    };
}

function collectionCreated(created: ListedCollection) {
    if (userCollectionsRes.value?.success) {
        userCollectionsRes.value.collections.push(created);
    }
    collection.value = created.uuid;
}

const supportedCapes = computed<(KnownCape | UserCape)[]>(() => {
    const userCapes = userCapesRes?.value?.capes;
    const supported: (KnownCape | UserCape)[] = userCapes
        ? userCapes.filter(c => c.supported || c.usable || (c.support === 'owner' && c.owned))
        : knownCapesRes?.value?.capes?.filter(c => c.supported) || [];
    // sort by name
    supported.sort((a, b) => {
        if (a.alias < b.alias) return -1;
        if (a.alias > b.alias) return 1;
        return 0;
    });
    return supported;
});
const capePreviewFor = (cape: KnownCape) => {
    if (!cape) return undefined;
    const match = supportedCapes.value?.find(c => c.uuid === cape.uuid);
    if (match?.hash) {
        return 'https://mineskin.org/textures/' + match.hash;
    }
    return match?.url?.replace('http://', 'https://');
}
const capePreview = computed(() => {
    if (!cape.value) return undefined;
    const match = supportedCapes.value?.find(c => c.uuid === cape.value);
    if (match?.hash) {
        return 'https://mineskin.org/textures/' + match.hash;
    }
    return match?.url?.replace('http://', 'https://');
});

watch(() => imageCount.value, (value) => {
    if (value > 1 && !canGenerateMultiple.value) {
        $notify({
            text: $t('Please sign in to generate multiple skins at once'),
            color: 'warning'
        });
        return;
    }
});

const dragging = ref(false);
const draggingDebounced = refDebounced(dragging, 20);

const onDragStart = (e: DragEvent) => {
    dragging.value = true;
};
const onDragEnd = (e: DragEvent) => {
    dragging.value = false;
};

function onDrop(e: DragEvent) {
    dragging.value = false;
    if (!e.dataTransfer) return;
    const files = Array.from(e.dataTransfer.files);
    console.log(files);
    collectUploadedFiles(files);
}

// Pasting anywhere on the page adds a copied image to the upload list,
// or a copied image URL to the URL list, unless a text field has focus.
function onPaste(e: ClipboardEvent) {
    if (!e.clipboardData) return;
    const files = Array.from(e.clipboardData.files);
    if (files.length > 0) {
        // don't mix pasted files into a pending URL/user generation
        if (generateType.value && generateType.value !== GenerateType.UPLOAD) return;
        e.preventDefault();
        collectUploadedFiles(files);
        return;
    }
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || (active as HTMLElement).isContentEditable)) {
        // let the browser paste into the focused field
        return;
    }
    if (generateType.value && generateType.value !== GenerateType.URL) return;
    const text = e.clipboardData.getData('text')?.trim();
    if (text && /^https?:\/\/\S+$/i.test(text)) {
        const emptyIndex = urls.value.findIndex(url => url.length === 0);
        if (emptyIndex >= 0) {
            urls.value[emptyIndex] = text;
        } else {
            urls.value.push(text);
        }
    }
}

function showFilePicker() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png';
    input.multiple = true;
    input.onchange = (e) => {
        if (!input.files) return;
        collectUploadedFiles(Array.from(input.files));
    };
    input.click();
}


function collectUploadedFiles(files: File[]) {
    const filtered = files.filter(f => {
        // a dragged file can arrive without a MIME type; fall back to the extension
        // (the dimension check below still rejects anything that isn't an image)
        const isPng = f.type.startsWith('image/png') || (!f.type && f.name.toLowerCase().endsWith('.png'));
        if (!isPng) {
            $notify({
                text: $t('Only PNG images are allowed, but got {type}', {type: f.type || f.name}),
                color: 'warning'
            });
            return false;
        }
        if (f.size <= 0) {
            $notify({
                text: $t('File is empty'),
                color: 'warning'
            });
            return false;
        }
        if (f.size > 20000) {
            $notify({
                text: $t('File is too large. Maximum size is 20KB, but got {size}KB', {size: (f.size / 1000).toFixed(1)}),
                color: 'warning'
            });
            return false;
        }
        return true;
    });
    if (files.length <= 0) {
        $notify({
            text: $t('No valid image files found'),
            color: 'warning'
        })
        return;
    }
    // every rejected file already got its own warning above
    if (filtered.length <= 0) return;
    Promise.all(filtered.map(f => fileToJson(f))).then(async read => {
        // the API only accepts 64x64 and 64x32 skins; say so right away
        // instead of letting the job fail after it was submitted
        const mapped: FileJson[] = [];
        for (const m of read) {
            const dimensions = await imageDimensions(m.data);
            if (!dimensions) {
                $notify({
                    text: $t('{name} is not a valid PNG image', {name: m.name}),
                    color: 'warning'
                });
                continue;
            }
            if (dimensions.width !== 64 || (dimensions.height !== 64 && dimensions.height !== 32)) {
                $notify({
                    text: $t('{name} is {width}x{height}, but skin images must be 64x64 or 64x32 pixels', {
                        name: m.name,
                        width: dimensions.width,
                        height: dimensions.height
                    }),
                    color: 'warning',
                    timeout: 6000
                });
                continue;
            }
            mapped.push(m);
        }
        // skip files that are already in the list (same name and size), e.g. when dropped twice
        const fresh = mapped.filter(m => !uploadFiles.value.some(u => u.name === m.name && u.size === m.size));
        if (fresh.length < mapped.length) {
            $notify({
                text: $t('Some files were skipped because they are already in the list'),
                color: 'info'
            });
        }
        uploadFiles.value.push(...fresh);
    }).catch(e => {
        console.error('failed to read files', e);
        $notify({
            text: $t('Failed to read the selected files'),
            color: 'error'
        });
    });
}


function visibilityProps(item: SkinVisibility2) {
    switch (item) {
        case SkinVisibility2.PUBLIC:
            return {
                prependIcon: "mdi-earth",
                title: "Public",
                subtitle: "Visible to everyone"
            };
        case SkinVisibility2.UNLISTED:
            return {
                prependIcon: "mdi-link",
                title: "Unlisted",
                subtitle: "Visible to anyone with the link"
            };
        case SkinVisibility2.PRIVATE:
            return {
                prependIcon: "mdi-eye-off",
                appendIcon: !canUsePrivateSkins.value ? 'mdi-lock' : '',
                title: canUsePrivateSkins.value ? "Private ✨" : "Private ✨ - Requires Subscription",
                subtitle: "Visible to you only",
                disabled: !canUsePrivateSkins.value
            };
    }
}

function variantProps(item: SkinVariant) {
    switch (item) {
        case SkinVariant.CLASSIC:
            return {
                title: $t('Classic'),
                subtitle: $t('Classic skin')
            };
        case SkinVariant.SLIM:
            return {
                title: $t('Slim'),
                subtitle: $t('Slim skin')
            };
        case SkinVariant.UNKNOWN:
            return {
                title: $t('Auto'),
                subtitle: $t('Auto-detect')
            };
    }
}

function capeSubtitle(item: KnownCape | UserCape) {
    if (!canGenerateCapes.value) return $t('Requires Basic Subscription');
    if (item.support === 'owner' && 'usable' in item) {
        if (item.usable) return $t('Owned by your linked account');
        return grants.value?.owned_capes ? $t('Not available') : $t('Requires Plus Subscription');
    }
    return '';
}

function capeIcon(item: KnownCape | UserCape) {
    if (!canUsePrivateSkins.value) return 'mdi-lock';
    if (item.support === 'owner' && 'usable' in item) {
        return item.usable ? 'mdi-account-check' : 'mdi-lock';
    }
    return '';
}

function capeProps(item: KnownCape | UserCape | string) {
    // vuetify passes the raw model value (cape uuid) when the selected cape isn't in the item list (yet)
    if (typeof item === 'string') {
        const known = knownCapesRes?.value?.capes?.find(c => c.uuid === item);
        return {
            title: known ? known.alias + " ✨" : item,
            value: item
        };
    }
    return {
        title: item.alias + " ✨",
        value: item.uuid,
        disabled: !canGenerateCapes.value || ('usable' in item && !item.usable),
        subtitle: capeSubtitle(item),
        appendIcon: capeIcon(item),
        preview: capePreviewFor(item)
    }
}

const isMember = computed(() => {
    return authStore.authed && authStore.grants?.ad_free; //TODO: use a separate grant for this
});

const canUsePrivateSkins = computed(() => {
    return authStore.authed && grants.value?.private_skins;
});
const canGenerateMultiple = computed(() => {
    return authStore.authed;
});
const canGenerateCapes = computed(() => {
    return authStore.authed && grants.value?.capes && generateType.value !== GenerateType.USER;
});

const showCapeSelect = computed(() => {
    return authStore.authed && generateType.value !== GenerateType.USER;
})
const optionsColSize = computed(() => {
    return showCapeSelect.value || showCollectionSelect.value ? 2 : 3;
})

function reset() {
    uploadFiles.value = [];
    urls.value = [''];
    users.value = [''];
    name.value = '';
    visibility.value = preferredVisibility.value || SkinVisibility2.PUBLIC;
    variant.value = SkinVariant.UNKNOWN;
    generating.value = false;
    refreshWaitTime();
}

function getOptions(): GenerateOptions {
    return {
        visibility: visibility.value,
        variant: variant.value || undefined,
        name: name.value,
        cape: cape.value,
        collection: showCollectionSelect.value ? collection.value : undefined
    }
}

const canGenerate = computed(() => {
    return imageCount.value > 0 && !generating.value && waitTime.value <= 0;
});

function onEnterContinue() {
    // mirrors the Generate button's :disabled state - pressing Enter shouldn't
    // bypass the wait-time / in-flight guard that the button enforces visually
    if (!canGenerate.value) return;
    generate();
}

// Rejections that apply to the whole batch: rate, concurrency and queue limits (429), missing sign-in (401) and
// missing grants (403). Every remaining entry would fail the same way. Other rejections, such as a 400 for an image
// with the wrong dimensions, only concern that one entry, so the batch goes on.
const BATCH_STOPPING_STATUSES = [401, 403, 429];

// Called when the batch stops after such a rejection (the API client already toasted the reason).
function notifyBatchAborted(total: number, index: number) {
    const remaining = total - index + 1;
    if (total > 1) {
        $notify({
            text: $t('n_skins_not_submitted', remaining),
            color: 'warning'
        });
    }
}

/** @returns false if the API rejected the request in a way that stops the whole batch */
async function handleQueueResponse(response: GenerateJobResponse, source: JobSource, index: number): Promise<boolean> {
    if (response?.success) {
        if ('job' in response) {
            const wrapped: WrappedJob = {
                source: source,
                job: (response as GenerateJobResponse).job,
                check: {
                    last: Date.now(),
                    count: 0
                }
            };
            queueStore.addJob(wrapped);

            if (response.job.status === 'completed' || index % 2 === 0) {
                queueStore.updateSortedJobs();
            }

            const interval = Math.max(60 / (authStore.grants?.per_minute as number || 20), 0.5);
            if (response.job.status === 'completed') {
                await sleep(interval * 0.5);
            } else {
                await sleep(interval * 0.8);
            }
        }
        if ('rateLimit' in response) {
            const limitInfo = response.rateLimit?.limit as { minute: RateLimitInfo, hour: RateLimitInfo } | undefined;
            if (limitInfo?.minute) {
                Object.assign(queueStore.rateLimitMinute, limitInfo.minute);
            }
            if (limitInfo?.hour) {
                Object.assign(queueStore.rateLimitHour, limitInfo.hour);
            }
        }
        return true;
    }
    return !BATCH_STOPPING_STATUSES.includes(response?.httpStatus ?? 0);
}

async function generate() {
    console.log('generate');
    if (imageCount.value > 1 && !canGenerateMultiple.value) {
        $notify({
            text: $t('Please sign in to generate multiple skins at once'),
            color: 'warning'
        });
        return;
    }
    generating.value = true;
    await sleep(100);


    try {
        // 1, 2-4, 4-8, 8-10, 10+
        let skinCountBucket = '1';
        if (imageCount.value >= 10) {
            skinCountBucket = '10+';
        } else if (imageCount.value >= 8) {
            skinCountBucket = '8-10';
        } else if (imageCount.value >= 4) {
            skinCountBucket = '4-8';
        } else if (imageCount.value >= 2) {
            skinCountBucket = '2-4';
        }
        $gtag('event', 'generate_skins', {
            generate_type: generateType.value,
            skin_count: imageCount.value,
            skin_count_bucket: skinCountBucket,
            multiple_allowed: `${ canGenerateMultiple.value }`,
            skin_visibility: visibility.value,
            skin_variant: variant.value,
            is_anonymous: `${ !authStore.authed }`,
            skin_cape: cape.value
        })
    } catch (e) {
        console.error(e);
    }

    const baseOptions: GenerateOptions = getOptions();

    try {
        await submitGenerateJobs(baseOptions);
        queueStore.updateSortedJobs();
        await sleep(2000);
    } catch (e) {
        console.error(e);
        $notify({
            text: $t('Something went wrong while generating. Please try again.'),
            color: 'error'
        });
    } finally {
        generating.value = false;
        refreshWaitTime();
    }
}

async function submitGenerateJobs(baseOptions: GenerateOptions) {
    // let responses: [GenerateJobResponse, JobSource][] = [];
    switch (generateType.value) {
        case GenerateType.UPLOAD: {
            if (!canGenerateMultiple.value) {
                uploadFiles.value = [uploadFiles.value[0]];
            }
            let index = 0;
            for (const file of uploadFiles.value) {
                let options = {...baseOptions};
                options.name = processNameVariables(name.value, generateType.value, index++, null, file, null);
                await sleep(100);
                lastJobSubmit.value = Date.now();
                const source: JobSource = {
                    type: 'file',
                    content: file,
                    name: file.name
                };
                //responses.push([await $mineskin.queue.upload(await fileFromJson(file), options), source]);
                if (!await handleQueueResponse(
                    await $mineskin.queue.upload(await fileFromJson(file), options),
                    source,
                    index
                )) {
                    notifyBatchAborted(uploadFiles.value.length, index);
                    break;
                }
            }
            break;
        }
        case GenerateType.URL: {
            if (!canGenerateMultiple.value) {
                urls.value = [urls.value[0]];
            }
            let index = 0;
            const urlList = urls.value.filter(u => u.length > 0);
            for (const url of urlList) {
                let options = {...baseOptions};
                options.name = processNameVariables(name.value, generateType.value, index++, url, null, null);
                await sleep(100);
                lastJobSubmit.value = Date.now();
                const source: JobSource = {
                    type: 'url',
                    content: url,
                    name: url
                }
                // responses.push([await $mineskin.queue.url(url, options), source])
                if (!await handleQueueResponse(
                    await $mineskin.queue.url(url, options),
                    source,
                    index
                )) {
                    notifyBatchAborted(urlList.length, index);
                    break;
                }
            }
            break;
        }
        case GenerateType.USER: {
            if (!canGenerateMultiple.value) {
                users.value = [users.value[0]];
            }
            let validated: string[][] = [];
            for (let user of users.value.map(u => u.trim()).filter(u => u.length > 0)) {
                // names are validated by name, 32+ character input is a UUID
                const {valid, uuid} = user.length < 32
                    ? await $mineskin.validate.name(user)
                    : await $mineskin.validate.uuid(user);
                if (!valid) {
                    $notify({
                        text: $t('Invalid user: {user}', {user}),
                        color: 'warning'
                    });
                    continue;
                }
                validated.push([user, uuid!]);
            }
            if (validated.length === 0) {
                // every entry was rejected above, tell the user why nothing happened
                $notify({
                    text: $t('No valid users found'),
                    color: 'warning'
                });
            }
            //users.value = validated;
            let index = 0;
            for (const [user, uuid] of validated) {
                let options = {...baseOptions};
                options.name = processNameVariables(name.value, generateType.value, index++, null, null, user);
                await sleep(100);
                lastJobSubmit.value = Date.now();
                const source: JobSource = {
                    type: 'user',
                    content: uuid,
                    name: user
                }
                //responses.push([await $mineskin.queue.user(uuid, options), source])
                if (!await handleQueueResponse(
                    await $mineskin.queue.user(uuid, options),
                    source,
                    index
                )) {
                    notifyBatchAborted(validated.length, index);
                    break;
                }
            }
            break;
        }
        default: {
            $notify({
                text: $t('No valid input found'),
                color: 'warning'
            });
            return;
        }
    }
}

const refreshWaitTime = () => {
    if (authStore.authed) {
        waitTime.value = 0;
        return;
    }
    waitTime.value = Math.max(0, 6 - (Math.ceil(Date.now() / 1000) - Math.ceil(lastJobSubmit.value / 1000)));
    if (waitTime.value > 0) {
        setTimeout(() => {
            refreshWaitTime();
        }, 1000);
    }
}

watch(generateType, () => {
    console.debug('generateType', generateType.value);
}, {immediate: true})

onMounted(async () => {
    isHydrated.value = true;
    try {
        if ($flags.hasFeature('web.visibility.private')) {
            visibilities.value.push(SkinVisibility2.PRIVATE);
        }
    } catch (e) {
        console.error(e);
    }
    refreshWaitTime();
    window.addEventListener('paste', onPaste);
})

onBeforeUnmount(() => {
    window.removeEventListener('paste', onPaste);
})

</script>