import { defineStore } from "pinia";
import { SkinVisibility2 } from "@mineskin/types";

export const useSettingsStore = defineStore('settings', () => {

    const visibility = ref<SkinVisibility2>(SkinVisibility2.PUBLIC);
    const newWebsiteBannerClosed = ref<number>(0);
    // ids of the announcements closed in the notification banner
    const dismissedNotificationBanners = ref<string[]>([]);

    return {
        visibility,
        newWebsiteBannerClosed,
        dismissedNotificationBanners
    }

}, {
    persist: {
        storage: piniaPluginPersistedstate.localStorage()
    }
})