<!-- https://github.com/alihdev/vuetify-helper/blob/main/snackbars-stack-way.md -->
<template>
    <VSnackbar
        v-for="(snackbar) in snackbars"
        :key="snackbar.id"
        v-model="snackbar.show"
        location="top right"
        variant="flat"
        :timeout="snackbar.timeout"
        :color="snackbar.color"
        :style="{ top: `${snackbar.position}px` }"
        @update:model-value="onChanged(snackbar.id, $event)"
    >
        <template v-slot:text>
            {{ snackbar.text }}
        </template>
        <template v-if="(snackbar.actionLabel && snackbar.actionLink) || snackbar.closable" v-slot:actions>
            <v-btn
                variant="text"
                v-if="snackbar.actionLabel && snackbar.actionLink"
                @click="onAction(snackbar)"
            >
                {{ snackbar.actionLabel }}
            </v-btn>
            <v-btn
                v-if="snackbar.closable"
                variant="text"
                @click="onChanged(snackbar.id, false)"
            >
                {{ $t('Close') }}
            </v-btn>
        </template>
    </VSnackbar>
</template>
<script setup lang="ts">
import type { SnackbarConfig } from "~/types/SnackbarConfig";

const store = useSnackbarStore()
const { snackbars } = storeToRefs(store)

const localePath = useLocalePath();
const router = useRouter();

const onChanged = (id: number, isShow: boolean) => !isShow && store.remove(id)

// following the toast's link means it has served its purpose - don't leave it covering the page we navigate to
const onAction = (snackbar: SnackbarConfig) => {
    store.remove(snackbar.id);
    if (snackbar.actionLink) {
        router.push(localePath(snackbar.actionLink));
    }
}
</script>