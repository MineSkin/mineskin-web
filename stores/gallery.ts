import { defineStore } from "pinia";
import { SkinVisibility2 } from "@mineskin/types";

const SNAPSHOT_KEY = 'gallery-snapshot';

export const useGalleryStore = defineStore('gallery', () => {

    const galleryItems = ref<string[]>([]);
    const galleryAnchor = ref<string | null>(null);
    const galleryScroll = ref<number>(0);
    // mode and search term the items were loaded for
    const galleryKey = ref<string | null>(null);

    /** Keeps the gallery in the tab's session storage, because a full page load clears the store. */
    function saveSnapshot() {
        try {
            if (galleryItems.value.length === 0) {
                // otherwise skins from an earlier visit could come back
                sessionStorage.removeItem(SNAPSHOT_KEY);
                return;
            }
            sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify({
                items: galleryItems.value,
                anchor: galleryAnchor.value,
                scroll: galleryScroll.value,
                key: galleryKey.value
            }));
        } catch (e) {
            console.warn('Failed to save gallery', e);
        }
    }

    function restoreSnapshot() {
        try {
            const snapshot = JSON.parse(sessionStorage.getItem(SNAPSHOT_KEY) || 'null');
            if (!snapshot) return;
            galleryItems.value = snapshot.items;
            galleryAnchor.value = snapshot.anchor;
            galleryScroll.value = snapshot.scroll;
            galleryKey.value = snapshot.key;
        } catch (e) {
            console.warn('Failed to restore gallery', e);
        }
    }

    return {
        galleryItems,
        galleryAnchor,
        galleryScroll,
        galleryKey,
        saveSnapshot,
        restoreSnapshot
    }

}, {
})