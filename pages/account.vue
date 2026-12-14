<style>
</style>
<template>
    <v-container class="mb-4" role="status">
        <div>{{ $t("Redirecting...") }}</div>
        <div class="text-medium-emphasis">
            <!-- in case the redirect is blocked or slow -->
            <a href="https://account.mineskin.org">{{ $t("Continue manually") }}</a>
        </div>
    </v-container>
</template>
<script setup lang="ts">

onMounted(() => {
    window.open('https://account.mineskin.org', '_self');
})

</script>