<template>
    <slot name="root">
<pre class="instructions">
// Skin <slot name="skinShortId">MISSING</slot> generated on <slot name="skinDate">MISSING</slot> via MineSkin.org - https://minesk.in/<slot name="skinUuid">MISSING</slot>
PlayerProfile profile<slot name="skinShortId">MISSING</slot> = Bukkit.createPlayerProfile(UUID.fromString("<slot name="uuidString">MISSING</slot>"), "skin<slot name="skinShortId">MISSING</slot>");
PlayerTextures textures<slot name="skinShortId">MISSING</slot> = profile<slot name="skinShortId">MISSING</slot>.getTextures();
textures<slot name="skinShortId">MISSING</slot>.setSkin(URI.create("http://textures.minecraft.net/texture/<slot name="skinHash">MISSING</slot>").toURL());
profile<slot name="skinShortId">MISSING</slot>.setTextures(textures<slot name="skinShortId">MISSING</slot>);
ItemStack head<slot name="skinShortId">MISSING</slot> = new ItemStack(Material.PLAYER_HEAD);
SkullMeta meta<slot name="skinShortId">MISSING</slot> = (SkullMeta) head<slot name="skinShortId">MISSING</slot>.getItemMeta();
meta<slot name="skinShortId">MISSING</slot>.setOwnerProfile(profile<slot name="skinShortId">MISSING</slot>);
head<slot name="skinShortId">MISSING</slot>.setItemMeta(meta<slot name="skinShortId">MISSING</slot>);
</pre>
    </slot>
</template>
<script setup lang="ts">
</script>
