<style>
</style>
<template>
    <v-container class="mb-4" role="status">
        <div>{{ $t("Redirecting...") }}</div>
        <div class="text-medium-emphasis">
            <!-- in case the redirect is blocked or slow -->
            <a href="https://account.mineskin.org/keys">{{ $t("Continue manually") }}</a>
        </div>
    </v-container>
</template>
<script setup lang="ts">

useHead({
    meta: [
        {
            "http-equiv": 'refresh',
            content: '0;url=' + 'https://account.mineskin.org/keys'
        }
    ]
})

onMounted(() => {
    window.open('https://account.mineskin.org/keys', '_self');
})

</script>