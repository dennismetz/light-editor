<script setup lang="ts">
import { nextTick, ref } from "vue";
import type { Editor } from "@tiptap/core";
import type { Labels } from "../labels";
const props = defineProps<{
  editor: Editor;
  labels: Labels;
  isAllowedLink?: (address: string) => boolean;
}>();
const isOpen = ref(false);
const isInvalid = ref(false);
const address = ref("");
const input = ref<HTMLInputElement>();

async function toggle() {
  isOpen.value = !isOpen.value;
  if (!isOpen.value) return;
  isInvalid.value = false;
  address.value = props.editor.getAttributes("link").href ?? "";
  await nextTick();
  input.value?.focus();
}
function close() {
  isOpen.value = false;
  props.editor.commands.focus();
}
function apply() {
  const href = address.value.trim();
  if (!href) return remove();
  isInvalid.value = props.isAllowedLink ? !props.isAllowedLink(href) : false;
  if (isInvalid.value) return;
  const chain = props.editor.chain().focus();
  // without a selection (and outside of a link) the address itself becomes the text
  const isDone =
    props.editor.state.selection.empty && !props.editor.isActive("link")
      ? chain.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run()
      : chain.extendMarkRange("link").setLink({ href }).run();
  isInvalid.value = !isDone;
  if (isDone) isOpen.value = false;
}
function remove() {
  props.editor.chain().focus().extendMarkRange("link").unsetLink().run();
  isOpen.value = false;
}
</script>

<template>
  <div class="editor-tool">
    <button
      type="button"
      class="btn btn-sm btn-light"
      :class="{ active: editor.isActive('link') }"
      :aria-label="labels.link"
      :aria-expanded="isOpen"
      :title="labels.link"
      @click="toggle"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="editor-icon editor-icon-stroke" aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
      </svg>
    </button>
    <div v-if="isOpen" class="editor-tool-row" @keydown.esc.stop.prevent="close">
      <input
        ref="input"
        v-model="address"
        type="text"
        inputmode="url"
        class="form-control form-control-sm"
        :class="{ 'is-invalid': isInvalid }"
        :aria-label="labels.linkAddress"
        :placeholder="labels.linkAddress"
        @keydown.enter.prevent="apply"
      />
      <button type="button" class="btn btn-sm btn-primary" @click="apply">{{ labels.apply }}</button>
      <button v-if="editor.isActive('link')" type="button" class="btn btn-sm btn-light" @click="remove">{{ labels.remove }}</button>
      <div v-if="isInvalid" class="editor-tool-error small text-danger" role="alert">{{ labels.linkInvalid }}</div>
    </div>
  </div>
</template>
