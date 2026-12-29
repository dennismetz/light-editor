<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Editor } from "@tiptap/core";
import type { ImageSource } from "../image";
import type { Labels } from "../labels";
const props = defineProps<{
  editor: Editor;
  labels: Labels;
  images: ImageSource;
  imageTypes?: string;
}>();
const file = ref<HTMLInputElement>();
const isBusy = ref(false);
// a selected image shows its description, the button always adds a new one
const isSelected = computed(() => props.editor.isActive("referencedImage"));
const selectedReference = computed(() => props.editor.getAttributes("referencedImage").reference);
const description = ref("");
watch(
  [isSelected, selectedReference],
  () => (description.value = props.editor.getAttributes("referencedImage").alt ?? ""),
  { immediate: true },
);

async function add() {
  const chosen = file.value?.files?.[0];
  if (!chosen) return;
  isBusy.value = true;
  try {
    const reference = await props.images.upload(chosen);
    if (reference && !props.editor.isDestroyed)
      props.editor
        .chain()
        .focus()
        .insertContentAt(props.editor.state.selection.to, { type: "referencedImage", attrs: { reference, alt: "" } })
        .run();
  } finally {
    isBusy.value = false;
    // the same file can be chosen again
    if (file.value) file.value.value = "";
  }
}
function describe() {
  props.editor.commands.updateAttributes("referencedImage", { alt: description.value.trim() });
}
</script>

<template>
  <div class="editor-tool">
    <button
      type="button"
      class="btn btn-sm btn-light"
      :class="{ active: isSelected }"
      :aria-label="labels.image"
      :title="labels.image"
      :disabled="isBusy"
      @click="file?.click()"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="editor-icon editor-icon-stroke" aria-hidden="true">
        <path d="M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM3 17l5-5 4 4 3-3 6 5M15.5 9.5v.01" />
      </svg>
    </button>
    <input ref="file" type="file" class="d-none" :accept="imageTypes ?? 'image/*'" tabindex="-1" aria-hidden="true" @change="add" />
    <div v-if="isSelected" class="editor-tool-row">
      <input
        v-model="description"
        type="text"
        maxlength="255"
        class="form-control form-control-sm"
        :aria-label="labels.imageDescription"
        :placeholder="labels.imageDescription"
        @input="describe"
        @keydown.enter.prevent
      />
      <button type="button" class="btn btn-sm btn-light" @click="editor.chain().focus().deleteSelection().run()">{{ labels.remove }}</button>
    </div>
  </div>
</template>
