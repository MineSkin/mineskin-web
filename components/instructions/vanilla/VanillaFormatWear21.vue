<template>
    <slot name="root">
<pre class="instructions">
execute as @p unless items entity @s armor.head * run item replace entity @s armor.head with minecraft:player_head[profile={id:<slot name="uuidArray">MISSING</slot>,properties:[{name:"textures",value:"<slot name="skinValue">MISSING</slot>",signature:"<slot name="skinSignature">MISSING</slot>"}]},minecraft:custom_name='{"text":"<slot name="skinName">MISSING</slot>","italic":false}',minecraft:lore=['{"text":"Generated on MineSkin.org, <slot name="skinDate">MISSING</slot>","color":"gray","italic":false}','{"text":"minesk.in/<slot name="skinUuid">MISSING</slot>","color":"dark_gray","italic":false}']]
</pre>
    </slot>
</template>
<script setup lang="ts">
</script>
