import { Extension } from "@tiptap/core";
import type { EditorState, Transaction } from "@tiptap/pm/state";

export const MAX_INDENT_LEVEL = 8;
const INDENT_STEP_PX = 40;

export type BulletListStyle = "disc" | "circle" | "square";
export type OrderedListStyle =
  | "decimal"
  | "lower-alpha"
  | "lower-greek"
  | "lower-roman"
  | "upper-alpha"
  | "upper-roman";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    indent: {
      indent: () => ReturnType;
      outdent: () => ReturnType;
      resetIndent: () => ReturnType;
    };
    listStyle: {
      setBulletListStyle: (style: BulletListStyle) => ReturnType;
      setOrderedListStyle: (style: OrderedListStyle) => ReturnType;
    };
  }
}

function clampIndent(level: number): number {
  return Math.max(0, Math.min(MAX_INDENT_LEVEL, Math.round(level)));
}

function updateBlockIndent(
  delta: number,
  {
    state,
    tr,
    dispatch,
  }: {
    state: EditorState;
    tr: Transaction;
    dispatch?: (tr: Transaction) => void;
  },
): boolean {
  const { from, to } = state.selection;
  let changed = false;

  state.doc.nodesBetween(from, to, (node, pos) => {
    if (node.type.name !== "paragraph" && node.type.name !== "heading") {
      return;
    }
    const current = typeof node.attrs.indent === "number" ? node.attrs.indent : 0;
    const next = delta === 0 ? 0 : clampIndent(current + delta);
    if (next !== current) {
      tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: next });
      changed = true;
    }
  });

  if (changed && dispatch) {
    dispatch(tr);
  }
  return changed;
}

export const Indent = Extension.create({
  name: "indent",

  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element) => {
              const raw = element.style.paddingLeft || element.style.marginLeft;
              if (!raw) return 0;
              const px = Number.parseFloat(raw);
              if (Number.isNaN(px) || px <= 0) return 0;
              return clampIndent(px / INDENT_STEP_PX);
            },
            renderHTML: (attributes) => {
              const level = typeof attributes.indent === "number" ? attributes.indent : 0;
              if (level <= 0) return {};
              return { style: `padding-left: ${level * INDENT_STEP_PX}px` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      indent:
        () =>
        ({ editor, commands, state, tr, dispatch }) => {
          if (editor.isActive("listItem")) {
            return commands.sinkListItem("listItem");
          }
          return updateBlockIndent(1, { state, tr, dispatch });
        },

      outdent:
        () =>
        ({ editor, commands, state, tr, dispatch }) => {
          if (editor.isActive("listItem")) {
            return commands.liftListItem("listItem");
          }
          return updateBlockIndent(-1, { state, tr, dispatch });
        },

      resetIndent:
        () =>
        ({ state, tr, dispatch }) => {
          return updateBlockIndent(0, { state, tr, dispatch });
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      Tab: () => {
        if (this.editor.isActive("listItem")) {
          return this.editor.commands.sinkListItem("listItem");
        }
        return false;
      },
      "Shift-Tab": () => {
        if (this.editor.isActive("listItem")) {
          return this.editor.commands.liftListItem("listItem");
        }
        return false;
      },
    };
  },
});

export const ListStyle = Extension.create({
  name: "listStyle",

  addGlobalAttributes() {
    return [
      {
        types: ["bulletList", "orderedList"],
        attributes: {
          listStyleType: {
            default: null,
            parseHTML: (element) => element.style.listStyleType || null,
            renderHTML: (attributes) => {
              const styleType = attributes.listStyleType as string | null;
              if (!styleType) return {};
              return { style: `list-style-type: ${styleType}` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setBulletListStyle:
        (style: BulletListStyle) =>
        ({ editor, chain }) => {
          const attrValue = style === "disc" ? null : style;
          if (!editor.isActive("bulletList")) {
            return chain()
              .focus()
              .toggleBulletList()
              .updateAttributes("bulletList", { listStyleType: attrValue })
              .run();
          }
          return chain().focus().updateAttributes("bulletList", { listStyleType: attrValue }).run();
        },

      setOrderedListStyle:
        (style: OrderedListStyle) =>
        ({ editor, chain }) => {
          const attrValue = style === "decimal" ? null : style;
          if (!editor.isActive("orderedList")) {
            return chain()
              .focus()
              .toggleOrderedList()
              .updateAttributes("orderedList", { listStyleType: attrValue })
              .run();
          }
          return chain()
            .focus()
            .updateAttributes("orderedList", { listStyleType: attrValue })
            .run();
        },
    };
  },
});
