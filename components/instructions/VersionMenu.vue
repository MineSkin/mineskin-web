<template>
    <v-menu>
        <template v-slot:activator="{ props: activatorProps }">
            <v-btn v-bind="activatorProps" variant="outlined" size="small" append-icon="mdi-menu-down" class="text-none">
                {{ selectedLabel }}
            </v-btn>
        </template>
        <v-list density="compact" :selected="[model]" @update:selected="model = $event[0]" mandatory>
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
</script>
