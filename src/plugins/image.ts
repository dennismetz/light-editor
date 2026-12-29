import { Node } from "@tiptap/core";

export interface ImageSource {
  /** Stores the file and answers its reference, or null if it was refused (the caller shows the reason) */
  upload: (file: File) => Promise<string | null>;
  /** Address to display the image of a reference, e.g. an object URL. The caller releases it. */
  load: (reference: string) => Promise<string>;
}

/**
 * An image known by a reference instead of an address: <img data-image="reference" alt="...">. The HTML never holds
 * an address, so images that need a login or change their place keep working; whoever shows the HTML resolves them.
 */
export const ReferencedImage = Node.create<{ source: ImageSource | null }>({
  name: "referencedImage",
  group: "block",
  draggable: true,

  addOptions() {
    return { source: null };
  },

  addAttributes() {
    return {
      reference: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-image"),
        renderHTML: (attributes) => ({ "data-image": attributes.reference }),
      },
      alt: { default: "" },
    };
  },

  parseHTML() {
    return [{ tag: "img[data-image]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["img", HTMLAttributes];
  },

  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement("img");
      const show = (alt: string) => {
        dom.alt = alt;
        dom.title = alt;
      };
      dom.className = "editor-image";
      show(node.attrs.alt);
      this.options.source?.load(node.attrs.reference).then(
        (address) => (dom.src = address),
        () => dom.classList.add("editor-image-missing"),
      );
      return {
        dom,
        // only the description changes in place, another reference gets a new view
        update: (next) => {
          if (next.type !== node.type || next.attrs.reference !== node.attrs.reference) return false;
          show(next.attrs.alt);
          return true;
        },
      };
    };
  },
});
