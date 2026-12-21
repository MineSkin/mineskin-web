<template>
    <v-navigation-drawer
        v-model="jobsDrawer"
        :inert="!jobsDrawer"
        location="end"
        temporary
        width="320"
    >
        <v-skeleton-loader type="actions" v-if="!isHydrated"/>
        <v-list v-else ref="accountActions">
            <v-list-item v-if="authStore.authed">
                <template v-slot:prepend>
                    <v-avatar class="user-avatar" :class="{'member':isMember}">
                        <v-img :src="authStore.user?.picture||PLACEHOLDER_HEAD" alt="User Avatar"></v-img>
                    </v-avatar>
                </template>
                <v-list-item-action>
                    <v-btn
                        variant="tonal"
                        color="primary"
                        href="https://account.mineskin.org"
                        append-icon="mdi-arrow-right">
                        {{ $t("Manage Account") }}
                    </v-btn>
                </v-list-item-action>
            </v-list-item>
            <v-list-item v-else>
                <v-list-item-action>
                    <v-btn
                        color="primary"
                        @click.prevent="loginRedirect"
                        href="https://account.mineskin.org"
                        append-icon="mdi-arrow-right">
                        {{ $t("Sign In") }}
                    </v-btn>
                </v-list-item-action>
            </v-list-item>
            <v-list-item
                href="https://account.mineskin.org/store?utm_source=web&utm_medium=link&utm_campaign=drawer_store"
                tabindex="0"
                prepend-icon="mdi-storefront-outline"
                append-icon="mdi-open-in-new"
                target="_blank"
                slim
                density="compact"
                lines="two"
                :title="$t('Store')"
                :subtitle="$t('Higher limits, faster generation and no ads')"
            />
        </v-list>

        <v-divider/>

        <v-skeleton-loader type="list-item@4" v-if="!isHydrated"/>
        <JobList v-else class="my-2"/>

        <template #append>
            <v-divider/>
            <v-select
                density="compact"
                class="mx-4 mt-4"
                prepend-inner-icon="mdi-translate"
                :aria-label="$t('Language')"
                :model-value="locale"
                :items="locales"
                item-title="name"
                item-value="code"
                @update:model-value="setLocale"
                hide-details
            ></v-select>
            <div class="my-1 mx-2">
                <a href="https://docs.mineskin.org/docs/wiki/translations" target="_blank">{{ $t("Help translate MineSkin") }}</a>
            </div>
        </template>
    </v-navigation-drawer>
</template>
<script setup lang="ts">
import { useAuthStore } from "~/stores/auth";
import { useQueueStore } from "~/stores/queue";
import { storeToRefs } from "pinia";
import { computed } from "vue";
import { PLACEHOLDER_HEAD } from "~/util/skin";

const {locale, locales, setLocale} = useI18n();
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();

const router = useRouter();

const authStore = useAuthStore();
const queueStore = useQueueStore();

const {jobsDrawer} = storeToRefs(queueStore);
const accountActions = ref<{ $el: HTMLElement }>();

watch(jobsDrawer, open => {
    if (open) accountActions.value?.$el.scrollIntoView({block: 'nearest'});
}, {flush: 'post'});

const isHydrated = ref(false);

const loginRedirect = () => {
    authStore.reset();
    setTimeout(() => {
        window.location.href = 'https://account.mineskin.org/login?redirect=https://mineskin.org/';
    }, 100);
}

const isMember = computed(() => {
    return authStore.authed && authStore.grants?.ad_free; //TODO: use a separate grant for this
});

onMounted(() => {
    isHydrated.value = true;
})

</script>
