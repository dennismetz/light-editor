# A Light Vue 3 rich text editor

@dennismetz/light-editor is built on top of tiptap (a popular rich text editor).

## Project Setup

```sh
npm install @dennismetz/light-editor
```

### Using as a plugin or Component

```
//main.js
import { createApp } from "vue";
import { LightEditor, LightEditorPlugin } from "@dennismetz/light-editor"

import App from "./App.vue";
//styles
import "@dennismetz/light-editor/dist/style.css"

const app = createApp(App);
//use as a plugin
app.use(LightEditorPlugin);
//or use as a global component
app.component(LightEditor)
app.mount("#app");
```


```
//App.vue
<script setup lang="ts">
import { ref } from "vue";
const content = ref("");
</script>
<template>
  <div class="about">
    <light-editor v-model="content" />
    <div class="prose lg:prose-xl" v-html="content"></div>
  </div>
</template>

```
### Inserting at the cursor

The component exposes `insertContent(value)` and `focus(position?)` (since 1.2.0), e.g. to insert a placeholder
chosen from a list next to the editor at the cursor position:

```
<script setup lang="ts">
import { ref } from "vue";
const content = ref("");
const editor = ref();
</script>
<template>
  <light-editor ref="editor" v-model="content" />
  <button @mousedown.prevent @click="editor.insertContent('{{ firstname }}')">First name</button>
</template>
```

`insertContent` replaces a selection, keeps the focus in the editor and returns `false` while the editor is not ready.
The tiptap instance is exposed as `editor`.


### Links and images

Both are off by default (since 1.3.0); without them the editor drops links and images as before. The props are read
once when the editor is created.

```
<light-editor
  v-model="content"
  links
  :is-allowed-link="(address) => address.startsWith('https://')"
  :images="{ upload, load }"
  image-types="image/jpeg,image/png"
  :labels="{ link: 'Link', image: 'Insert image' }"
/>
```

- `links`: button for links. The HTML holds the address only (`<a href="...">`), no `target` or `rel`.
  `isAllowedLink` limits the addresses further; dangerous ones such as `javascript:` are always refused.
- `images`: `upload(file)` stores the file and answers a reference (or `null` if it was refused), `load(reference)`
  answers an address to display it, e.g. an object URL. The HTML holds only the reference:
  `<img data-image="reference" alt="description">`. Whoever shows the HTML has to resolve it.
- `labels`: texts of these tools: `link`, `linkAddress`, `linkInvalid`, `image`, `imageDescription`, `apply`, `remove`.
