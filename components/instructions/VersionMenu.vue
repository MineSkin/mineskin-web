<template>
    <v-menu ref="menu" @after-leave="restoreFocus">
        <template v-slot:activator="{ props: activatorProps }">
            <v-btn v-bind="activatorProps" variant="outlined" size="small" append-icon="mdi-menu-down" class="text-none">
                {{ selectedLabel }}
            </v-btn>
        </template>
        <v-list density="compact" :selected="[model]" @update:selected="select($event[0])" mandatory>
            <v-list-item
                v-for="version in versions"
                :key="version.value"
                :value="version.value"
                :title="version.label"
                color="primary"
            />
        </v-list>
    </v-menu>
</template>
<script setup lang="ts" generic="T extends string | number">
// Compact version picker shown in an example's action row, next to Expand and Copy.
const props = defineProps<{
    versions: readonly { value: T, label: string }[];
}>();
const model = defineModel<T>({required: true});
const selectedLabel = computed(() => props.versions.find(version => version.value === model.value)?.label);

// Vuetify closes the menu on selection without focusing its button, so keyboard users would lose their place.
// Focus it once the menu has closed; while it is open, the menu keeps focus inside itself.
const menu = ref();
let refocus = false;
function select(value: T) {
    model.value = value;
    refocus = true;
}
function restoreFocus() {
    if (refocus) {
        refocus = false;
        menu.value?.activatorEl?.focus();
    }
}
</script>
