<style scoped>
a {
    cursor: pointer;
}
</style>
<template>
    <v-slide-group class="d-flex">
        <v-slide-group-item v-for="tag in tags" :key="tag.tag" class="d-inline-block">
            <v-chip :variant="tag.suggested ? 'outlined': 'tonal'"
                    :color="tag.suggested ? 'default' : tag.vote === 'up' ? 'secondary' : 'accent'"
                    class="mr-1"
            >
                <template v-slot:prepend v-if="authed">
                    <a role="button"
                       tabindex="0"
                       :title="voteLabel(tag, 'up')"
                       :aria-label="voteLabel(tag, 'up') + ': ' + tag.tag"
                       :aria-pressed="tag.vote === 'up'"
                       :aria-disabled="submittingVote"
                       style="min-width: 18px"
                       @click="upvote(tag)"
                       @keydown.enter="upvote(tag)"
                       @keydown.space.prevent="upvote(tag)">
                        <v-progress-circular indeterminate color="green" size="16" width="2" v-if="isVoting(tag, 'up')"/>
                        <v-icon v-else :color="tag.vote === 'up' ? 'green' : ''" :icon="tag.suggested ? 'mdi-check' : 'mdi-arrow-up'"></v-icon>
                    </a>
                </template>
                <span class="mx-1" :title="tag.suggested ? $t('Suggested Tag') : ''">
                    {{ tag.tag }}
                </span>
                <template v-slot:append v-if="authed">
                    <a role="button"
                       tabindex="0"
                       :title="voteLabel(tag, 'down')"
                       :aria-label="voteLabel(tag, 'down') + ': ' + tag.tag"
                       :aria-pressed="tag.vote === 'down'"
                       :aria-disabled="submittingVote"
                       style="min-width: 18px"
                       @click="downvote(tag)"
                       @keydown.enter="downvote(tag)"
                       @keydown.space.prevent="downvote(tag)">
                        <v-progress-circular indeterminate color="red" size="16" width="2" v-if="isVoting(tag, 'down')"/>
                        <v-icon v-else :color="tag.vote === 'down' ? 'red' : ''" :icon="tag.suggested ? 'mdi-close' : 'mdi-arrow-down'"></v-icon>
                    </a>
                </template>
            </v-chip>
        </v-slide-group-item>

        <v-slide-group-item class="d-inline-block">
            <v-chip @click="toggleNewTagInput" v-if="!addingTag" :disabled="!authed">
                <template v-slot:prepend>
                    <v-icon>mdi-plus</v-icon>
                </template>
                <span>{{ $t("Add Tag") }}</span>
            </v-chip>
            <v-text-field v-else-if="authed"
                          ref="newTagInput"
                          density="compact"
                          variant="outlined"
                          width="200"
                          max-width="200"
                          :placeholder="$t('Tag')"
                          :aria-label="$t('Add Tag')"
                          :maxlength="32"
                          :rules="tagRules"
                          class="new-tag-input"
                          v-model="newTag"
                          prepend-inner-icon="mdi-close-circle"
                          @click:prepend-inner="toggleNewTagInput"
                          append-inner-icon="mdi-check-circle"
                          @click:append-inner="submitTag"
                          @keydown.enter="submitTag"
                          @keydown.esc="toggleNewTagInput"
            ></v-text-field>
        </v-slide-group-item>
        <InvisibleTurnstile v-if="skin && tagTurnstile" v-model:token="tagTurnstileToken" action="vote-tag"/>
    </v-slide-group>
</template>
<script setup lang="ts">
import { type Maybe, type SkinInfo2, type TagInfo, TagVoteType } from "@mineskin/types";
import { useAuthStore } from "#imports";
import { storeToRefs } from "pinia";
import InvisibleTurnstile from "~/components/InvisibleTurnstile.vue";
import { until, useCounter } from "@vueuse/core";
import { useLazyAsyncData } from "#app";

const props = defineProps<{
    skin: SkinInfo2;
}>();


const {
    data: tags
} = useLazyAsyncData<Maybe<TagInfo[]>>(`skin-${ props.skin.uuid }-tags`, async () => {
    return (await $mineskin.skins.getTags(props.skin.uuid))?.tags?.sort((a, b) => {
        if (a.vote === b.vote) {
            if (a.suggested !== b.suggested) {
                return a.suggested ? 1 : -1;
            }
            return a.tag.localeCompare(b.tag);
        }
        return b.vote === 'up' ? 1 : -1;
    });
});


const authStore = useAuthStore();
const {authed} = storeToRefs(authStore);

const {$mineskin, $notify, $gtag} = useNuxtApp();
const {t: $t} = useI18n();

const newTagInput = useTemplateRef('newTagInput');

const tagRules = [
    (v: string) => v.length <= 32 || $t('Max 32 characters'),
    // case-insensitive: the tag is lowercased on submit
    (v: string) => /^[a-z- ]*$/i.test(v) || $t('Only letters, spaces and hyphens allowed')
]
const addingTag = ref(false);
const newTag = ref("");

const tagTurnstile = ref(true);
const tagTurnstileToken: Ref<string | null> = ref(null);

//TODO: turnstile

const upvote = async (tag: TagInfo) => {
    await doVote(tag, TagVoteType.UP);
};

const downvote = async (tag: TagInfo) => {
    await doVote(tag, TagVoteType.DOWN);
};

const submittingVote = ref(false);
// which tag + direction is being submitted, so only that arrow shows a spinner
const votingTag = ref<{ tag: string, vote: TagVoteType } | null>(null);

const isVoting = (tag: TagInfo, vote: 'up' | 'down') => {
    return submittingVote.value && votingTag.value?.tag === tag.tag && `${ votingTag.value?.vote }` === vote;
};

const voteLabel = (tag: TagInfo, vote: 'up' | 'down') => {
    if (vote === 'up') {
        return tag.vote === 'up' ? $t('Upvoted') : $t('Upvote');
    }
    return tag.vote === 'down' ? $t('Downvoted') : $t('Downvote');
};

const doVote = async (tag: TagInfo, vote: TagVoteType) => {
    if (submittingVote.value) return;
    console.log("Voting tag", tag, vote);
    try {
        $gtag('event', 'vote_skin_tag', {
            vote_type: vote,
        })
    } catch (e) {
        console.error(e);
    }
    submittingVote.value = true;
    votingTag.value = {tag: tag.tag, vote};
    try {
        const token = await until(tagTurnstileToken).not.toBeNull({timeout: 5000});
        tagTurnstile.value = false;
        const res = await $mineskin.skins.voteTag(props.skin.uuid, tag.tag, vote, token);
        if (res?.success && tags.value) {
            const tagIndex = tags.value?.findIndex(t => t.tag === tag.tag);
            if (tagIndex !== -1) {
                const theTag = tags.value[tagIndex];
                theTag.vote = vote;
                theTag.suggested = false;
            }
        }
    } catch (e) {
        console.error(e);
        $notify({
            text: $t('Failed to submit vote. Please try again.'),
            color: 'error'
        });
    } finally {
        tagTurnstileToken.value = null;
        tagTurnstile.value = true;
        submittingVote.value = false;
        votingTag.value = null;
    }
};

const toggleNewTagInput = () => {
    if(!authed.value) return;
    addingTag.value = !addingTag.value;
    if (addingTag.value) {
        setTimeout(() => {
            newTagInput.value.focus();
        }, 0);
    }
};

const submitTag = async () => {
    const tag = (newTag.value || '').trim().toLowerCase();
    if (!tag) {
        return;
    }
    // don't send something the input is already flagging as invalid
    if (tagRules.some(rule => rule(tag) !== true)) {
        return;
    }
    // adding a tag that is already listed is just an upvote for it
    const existing = tags.value?.find(t => t.tag === tag);
    if (existing) {
        addingTag.value = false;
        newTag.value = "";
        if (existing.vote !== TagVoteType.UP) {
            await doVote(existing, TagVoteType.UP);
        }
        return;
    }
    console.log("Submitting tag", tag);
    try {
        $gtag('event', 'create_skin_tag')
    } catch (e) {
        console.error(e);
    }
    addingTag.value = false;
    const optimisticTag: TagInfo = {
        tag: tag,
        vote: TagVoteType.UP
    };
    tags.value?.push(optimisticTag);
    try {
        const token = await until(tagTurnstileToken).not.toBeNull({timeout: 5000});
        tagTurnstile.value = false;
        const res = await $mineskin.skins.voteTag(props.skin.uuid, tag, TagVoteType.UP, token);
        if (res?.success) {
            newTag.value = "";
        } else {
            removeOptimisticTag(optimisticTag);
            $notify({
                text: $t('Failed to add tag. Please try again.'),
                color: 'error'
            });
        }
    } catch (e) {
        console.error(e);
        removeOptimisticTag(optimisticTag);
        $notify({
            text: $t('Failed to add tag. Please try again.'),
            color: 'error'
        });
    } finally {
        tagTurnstileToken.value = null;
        tagTurnstile.value = true;
    }
};

function removeOptimisticTag(tag: TagInfo) {
    const index = tags.value?.indexOf(tag);
    if (index !== undefined && index !== -1) {
        tags.value?.splice(index, 1);
    }
}
</script>