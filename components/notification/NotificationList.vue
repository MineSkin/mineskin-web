<template>
    <div>
        <v-alert v-if="!notifications?.length" :text="$t('No notifications')"/>
        <v-alert v-for="notification in notifications" :key="notification.id"
                 border="start"
                 :border-color="notification.level||'primary'"
                 :title="notification.title"
                 closable
                 class="mb-2"
                 :close-label="$t('Dismiss')"
                 @click:close="dismissNotification(notification.id)"
        >
            <template v-slot:text>
                <div>{{ notification.message }}</div>
                <div v-if="notification.links?.length>0" class="mt-2">
                    <v-btn v-for="link in notification.links" :key="link.url"
                           :href="link.url"
                           target="_blank"
                           variant="text"
                           append-icon="mdi-open-in-new">
                        {{ link.title }}
                    </v-btn>
                </div>
                <div class="text-right mt-2">
                    <span class="text-caption"><DateLocal :date="notification.createdAt"/></span>
                </div>
            </template>
        </v-alert>
    </div>
</template>
<script setup lang="ts">
import { useLazyAsyncData } from "#app";
import type { SimpleNotification } from "@mineskin/types/src";
import { useAuthStore } from "~/stores/auth";
import { useNuxtData } from "#imports";

const {$mineskin, $account, $notify} = useNuxtApp();
const {t: $t} = useI18n();
const authStore = useAuthStore();

const {data: notifications} = useNuxtData<SimpleNotification[]>('notifications');

const dismissNotification = async (id: string) => {
    const previous = notifications.value || [];
    notifications.value = previous.filter(n => n.id !== id);
    const res = await $account.notifications.dismiss(id);
    if (!res?.ok) {
        // not dismissed on the server, it would come back on the next page load anyway
        notifications.value = previous;
        $notify({
            text: $t('Failed to dismiss notification. Please try again.'),
            color: 'error'
        });
    }
}
</script>