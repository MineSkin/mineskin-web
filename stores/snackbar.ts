import { defineStore, storeToRefs } from "pinia";
import type { SnackbarConfig } from "~/types/SnackbarConfig";

// https://github.com/alihdev/vuetify-helper/blob/main/snackbars-stack-way.md

export const useSnackbarStore = defineStore('snackbar', () => {
    const snackbars = ref<SnackbarConfig[]>([])
    const ids = ref(0)

    const theSizeOfSnackbar = 50

    const show = (config: Partial<SnackbarConfig>) => {
        snackbars.value.push({
            id: ++ids.value,
            text: config.text,
            color: config.color,
            show: true,
            actionLabel: config.actionLabel,
            actionLink: config.actionLink,
            position: theSizeOfSnackbar * snackbars.value.length,
            timeout: config.timeout,
            closable: config.closable
        })
    }

    const showError = (message: string) => show(message, 'error')

    const remove = (id: number) => {
        const removedIdx = snackbars.value.findIndex(x => x.id === id)
        // already gone (e.g. closed by its button and then by its timeout) - splice(-1) would drop the newest toast instead
        if (removedIdx < 0) return

        snackbars.value.splice(removedIdx, 1)
        snackbars.value.forEach((x, idx) => (x.position = theSizeOfSnackbar * idx))
    }

    return {snackbars, ids, show, remove, showError}
})