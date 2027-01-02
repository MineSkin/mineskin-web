<template>
    <NuxtLink prefetch prefetch-on="interaction" :to="localePath(computedPath)" @click.capture="handleClick">
        <slot></slot>
    </NuxtLink>
</template>

<script setup lang="ts">
const props = defineProps<{
    to: string;
}>();

const localePath = useLocalePath();
const router = useRouter();
const lastPath = computed<string>(() => router.options.history.state.back ?? "");

const computedPath = computed<string>(() => {
    return lastPath.value || props.to;
});

/** Whether the previous history entry is a page of this site. */
const canGoBack = () => {
    const state = router.options.history.state;
    if (state.back) return true;
    // After a full page load the router doesn't know the previous page, but the browser does. Its answer only covers
    // this site's own pages. Browsers without the Navigation API follow the link instead.
    return !!(window as any).navigation?.canGoBack;
};

// runs before the link's own click handler, which would otherwise also navigate to the link's target
const handleClick = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (canGoBack()) {
        e.preventDefault();
        router.back();
    }
};
</script>