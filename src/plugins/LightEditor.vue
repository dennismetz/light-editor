<script setup lang="ts">
import { toRefs, watch, computed } from "vue";
import type { ShallowRef } from "vue";
import { useEditor, EditorContent } from "@tiptap/vue-3";
import type { Editor } from "@tiptap/vue-3";
import { TextStyle } from "@tiptap/extension-text-style";
import StarterKit from "@tiptap/starter-kit";
import components from "./components";
import type { Component } from "./components";
import LinkMenu from "./components/LinkMenu.vue";
import ImageMenu from "./components/ImageMenu.vue";
import { ReferencedImage } from "./image";
import type { ImageSource } from "./image";
import { defaultLabels } from "./labels";
import type { Labels } from "./labels";

const props = defineProps<{
  modelValue: string;
  classic?: boolean;
  advanced?: boolean;
  basic?: boolean;
  /** Offers links. Off by default: without it links are dropped, also from pasted text. Read once at the start. */
  links?: boolean;
  /** Which addresses a link may have; without it every address tiptap considers safe */
  isAllowedLink?: (address: string) => boolean;
  /** Offers images: how to store and to display them. Off by default. Read once at the start. */
  images?: ImageSource;
  /** accept attribute of the file dialog, e.g. "image/jpeg,image/png" */
  imageTypes?: string;
  labels?: Partial<Labels>;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

const { modelValue: content, classic, advanced } = toRefs(props);

function renderCondition(component: Component) {
  if (component.type === "advanced" && advanced.value) {
    return true;
  } else if (component.type === "classic" && classic.value) {
    return true;
  } else if (component.type === "basic") {
    return true;
  } else {
    return false;
  }
}

const fileteredComponents = computed(() => {
  return components.filter(renderCondition);
});

const allLabels = computed<Labels>(() => ({ ...defaultLabels, ...props.labels }));

const editor: ShallowRef<Editor | undefined> = useEditor({
  content: content.value,
  onUpdate: () => {
    // HTML
    emit("update:modelValue", editor.value?.getHTML() ?? "");
  },
  // StarterKit enthält seit Tiptap 3 auch Underline und Strike. Link und TrailingNode sind neu und bleiben aus,
  // damit das erzeugte HTML wie bisher bleibt (keine Links, kein automatisch angehängter leerer Absatz).
  extensions: [
    StarterKit.configure({
      link: props.links
        ? {
            openOnClick: false,
            autolink: false,
            // the HTML holds the address only, how a link opens is decided where it is shown
            HTMLAttributes: { target: null, rel: null, class: null },
            isAllowedUri: (address, { defaultValidate }) =>
              defaultValidate(address) && (props.isAllowedLink?.(address) ?? true),
          }
        : false,
      trailingNode: false,
    }),
    TextStyle,
    ...(props.images ? [ReferencedImage.configure({ source: props.images })] : []),
  ],
  editorProps: {
    attributes: {
      class: "w-100 p-2 p-md-3",
    },
  },
});

/**
 * Inserts text or HTML at the cursor (replacing a selection) and keeps the focus in the editor, e.g. a placeholder
 * chosen from a list next to the editor. Without a cursor yet the content goes to the end.
 */
function insertContent(value: string): boolean {
  return editor.value?.chain().focus().insertContent(value).run() ?? false;
}

function focus(position: "start" | "end" | null = null): void {
  editor.value?.commands.focus(position);
}

defineExpose({ editor, insertContent, focus });

watch(content, (value) => {
  if (value !== editor.value?.getHTML()) {
    // Seit Tiptap 3 löst setContent standardmäßig ein Update aus; Änderungen von außen sollen nicht zurückgemeldet werden
    editor.value?.commands.setContent(value, { emitUpdate: false });
  }
});
</script>
<template>
  <div v-if="editor" class="editor-container border rounded overflow-hidden d-flex flex-column">
    <div class="editor-toolbox d-flex flex-wrap align-items-center gap-1 gap-md-2 p-2 border-bottom bg-light">
      <component
        v-for="component in fileteredComponents"
        :key="component.name"
        :is="component.component"
        :editor="editor"
      />
      <link-menu v-if="links" :editor="editor" :labels="allLabels" :is-allowed-link="isAllowedLink" />
      <image-menu v-if="images" :editor="editor" :labels="allLabels" :images="images" :image-types="imageTypes" />
    </div>

    <editor-content :editor="editor" />
  </div>
</template>
