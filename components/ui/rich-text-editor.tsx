"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { TextAlign } from "@tiptap/extension-text-align";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { CharacterCount } from "@tiptap/extensions";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Ban,
  Bold,
  Check,
  ChevronDown,
  CircleHelp,
  IndentDecrease,
  IndentIncrease,
  Italic,
  List,
  ListOrdered,
  Pipette,
  Redo2,
  RemoveFormatting,
  Undo2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Indent,
  ListStyle,
  MAX_INDENT_LEVEL,
  type BulletListStyle,
  type OrderedListStyle,
} from "./rich-text-editor-extensions";

const TEXT_COLOR_PALETTE: ReadonlyArray<ReadonlyArray<{ label: string; value: string }>> = [
  [
    { label: "Light Green", value: "#BFEDD2" },
    { label: "Light Yellow", value: "#FBEEB8" },
    { label: "Light Red", value: "#F8CAC6" },
    { label: "Light Purple", value: "#ECCAFA" },
    { label: "Light Blue", value: "#C2E0F4" },
  ],
  [
    { label: "Green", value: "#2DC26B" },
    { label: "Yellow", value: "#F1C40F" },
    { label: "Red", value: "#E03E2D" },
    { label: "Purple", value: "#B96AD9" },
    { label: "Blue", value: "#3598DB" },
  ],
  [
    { label: "Medium Turquoise", value: "#169179" },
    { label: "Orange", value: "#E67E23" },
    { label: "Dark Red", value: "#BA372A" },
    { label: "Dark Purple", value: "#843FA1" },
    { label: "Dark Blue", value: "#236FA1" },
  ],
  [
    { label: "Light Gray", value: "#ECF0F1" },
    { label: "Medium Gray", value: "#CED4D9" },
    { label: "Gray", value: "#95A5A6" },
    { label: "Dark Gray", value: "#7E8C8D" },
    { label: "Navy Blue", value: "#34495E" },
  ],
  [
    { label: "Black", value: "#000000" },
    { label: "Charcoal", value: "#333333" },
    { label: "Slate", value: "#4B5563" },
    { label: "Muted", value: "#6B7280" },
    { label: "White", value: "#FFFFFF" },
  ],
];

type BlockOption = {
  id: string;
  label: string;
  previewClassName: string;
  apply: (editor: Editor) => void;
};

const BLOCK_OPTIONS: ReadonlyArray<BlockOption> = [
  {
    id: "paragraph",
    label: "Paragraph",
    previewClassName: "text-sm font-normal",
    apply: (editor) => {
      editor.chain().focus().setParagraph().run();
    },
  },
  {
    id: "heading-1",
    label: "Heading 1",
    previewClassName: "text-2xl font-bold leading-tight",
    apply: (editor) => {
      editor.chain().focus().setHeading({ level: 1 }).run();
    },
  },
  {
    id: "heading-2",
    label: "Heading 2",
    previewClassName: "text-xl font-bold leading-tight",
    apply: (editor) => {
      editor.chain().focus().setHeading({ level: 2 }).run();
    },
  },
  {
    id: "heading-3",
    label: "Heading 3",
    previewClassName: "text-lg font-semibold leading-snug",
    apply: (editor) => {
      editor.chain().focus().setHeading({ level: 3 }).run();
    },
  },
  {
    id: "heading-4",
    label: "Heading 4",
    previewClassName: "text-base font-semibold",
    apply: (editor) => {
      editor.chain().focus().setHeading({ level: 4 }).run();
    },
  },
  {
    id: "heading-5",
    label: "Heading 5",
    previewClassName: "text-sm font-semibold",
    apply: (editor) => {
      editor.chain().focus().setHeading({ level: 5 }).run();
    },
  },
  {
    id: "heading-6",
    label: "Heading 6",
    previewClassName: "text-xs font-semibold",
    apply: (editor) => {
      editor.chain().focus().setHeading({ level: 6 }).run();
    },
  },
  {
    id: "codeBlock",
    label: "Preformatted",
    previewClassName: "font-mono text-xs",
    apply: (editor) => {
      editor.chain().focus().setCodeBlock().run();
    },
  },
];

const BULLET_LIST_STYLES: ReadonlyArray<{ value: BulletListStyle; label: string; symbol: string }> =
  [
    { value: "disc", label: "Default", symbol: "•" },
    { value: "circle", label: "Circle", symbol: "◦" },
    { value: "square", label: "Square", symbol: "▪" },
  ];

const ORDERED_LIST_STYLES: ReadonlyArray<{
  value: OrderedListStyle;
  label: string;
  sample: string;
}> = [
  { value: "decimal", label: "Default", sample: "1, 2, 3" },
  { value: "lower-alpha", label: "Lower Alpha", sample: "a, b, c" },
  { value: "lower-greek", label: "Lower Greek", sample: "α, β, γ" },
  { value: "lower-roman", label: "Lower Roman", sample: "i, ii, iii" },
  { value: "upper-alpha", label: "Upper Alpha", sample: "A, B, C" },
  { value: "upper-roman", label: "Upper Roman", sample: "I, II, III" },
];

const KEYBOARD_SHORTCUTS: ReadonlyArray<{ action: string; shortcut: string }> = [
  { action: "Undo", shortcut: "Ctrl+Z" },
  { action: "Redo", shortcut: "Ctrl+Y / Ctrl+Shift+Z" },
  { action: "Bold", shortcut: "Ctrl+B" },
  { action: "Italic", shortcut: "Ctrl+I" },
  { action: "Paragraph", shortcut: "Ctrl+Alt+0" },
  { action: "Heading 1 – 6", shortcut: "Ctrl+Alt+1 – 6" },
  { action: "Bullet List", shortcut: "Ctrl+Shift+8" },
  { action: "Numbered List", shortcut: "Ctrl+Shift+7" },
  { action: "Increase Indent (List)", shortcut: "Tab" },
  { action: "Decrease Indent (List)", shortcut: "Shift+Tab" },
  { action: "Align Left / Center / Right / Justify", shortcut: "Ctrl+Shift+L / E / R / J" },
  { action: "Open Help", shortcut: "Alt+0" },
];

function getNodeTagName(name: string, attrs: Record<string, unknown>): string | null {
  switch (name) {
    case "paragraph":
      return "p";
    case "heading": {
      const level = typeof attrs.level === "number" ? attrs.level : 1;
      return `h${level}`;
    }
    case "bulletList":
      return "ul";
    case "orderedList":
      return "ol";
    case "listItem":
      return "li";
    case "blockquote":
      return "blockquote";
    case "codeBlock":
      return "pre";
    default:
      return null;
  }
}

function getMarkTagName(name: string): string | null {
  switch (name) {
    case "bold":
      return "strong";
    case "italic":
      return "em";
    case "underline":
      return "u";
    case "strike":
      return "s";
    case "code":
      return "code";
    case "textStyle":
      return "span";
    default:
      return null;
  }
}

function computeElementPath(editor: Editor): string {
  const { $from } = editor.state.selection;
  const parts: string[] = [];

  for (let depth = 1; depth <= $from.depth; depth++) {
    const node = $from.node(depth);
    const tag = getNodeTagName(node.type.name, node.attrs as Record<string, unknown>);
    if (tag) {
      parts.push(tag);
    }
  }

  const activeMarks = editor.state.storedMarks ?? $from.marks();
  for (const mark of activeMarks) {
    const tag = getMarkTagName(mark.type.name);
    if (tag && !parts.includes(tag)) {
      parts.push(tag);
    }
  }

  return parts.length > 0 ? parts.join(" › ") : "p";
}

function computeBlockIndentState(editor: Editor): { canOutdent: boolean; canIndent: boolean } {
  if (editor.isActive("listItem")) {
    return {
      canOutdent: editor.can().liftListItem("listItem"),
      canIndent: editor.can().sinkListItem("listItem"),
    };
  }

  const { from, to } = editor.state.selection;
  let canOutdent = false;
  let canIndent = false;

  editor.state.doc.nodesBetween(from, to, (node) => {
    if (node.type.name !== "paragraph" && node.type.name !== "heading") {
      return;
    }
    const level = typeof node.attrs.indent === "number" ? node.attrs.indent : 0;
    if (level > 0) canOutdent = true;
    if (level < MAX_INDENT_LEVEL) canIndent = true;
  });

  return { canOutdent, canIndent };
}

function getActiveBlockId(editor: Editor): string {
  for (let level = 1; level <= 6; level++) {
    if (editor.isActive("heading", { level })) {
      return `heading-${level}`;
    }
  }
  if (editor.isActive("codeBlock")) {
    return "codeBlock";
  }
  return "paragraph";
}

function ToolbarButton({
  active = false,
  disabled = false,
  label,
  title,
  onClick,
  className,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  label: string;
  title?: string;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={title ?? label}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-md text-[#222f3e] transition-colors hover:bg-[#e3eaf2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:text-[#222f3e]/35",
        active && "bg-[#dce6f2] text-[#1a2430]",
        className,
      )}
    >
      {children}
    </button>
  );
}

function ToolbarGroup({ children }: { children: React.ReactNode }) {
  return <div className="inline-flex items-center gap-0.5">{children}</div>;
}

export interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  className?: string;
}

export function RichTextEditor({
  id,
  value,
  onChange,
  onBlur,
  disabled = false,
  "aria-invalid": ariaInvalid,
  className,
}: RichTextEditorProps) {
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [colorPopoverOpen, setColorPopoverOpen] = React.useState(false);
  const [selectedColor, setSelectedColor] = React.useState("#000000");
  const [editorHeight, setEditorHeight] = React.useState(340);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const lastEmittedRef = React.useRef(value);
  const onChangeRef = React.useRef(onChange);
  const onBlurRef = React.useRef(onBlur);
  React.useEffect(() => {
    onChangeRef.current = onChange;
    onBlurRef.current = onBlur;
  }, [onChange, onBlur]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
        link: {
          openOnClick: false,
        },
      }),
      TextStyle,
      Color,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Indent,
      ListStyle,
      CharacterCount,
    ],
    content: value || "",
    editable: !disabled,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        class:
          "rich-text-content min-h-full w-full px-4 py-3 text-[15px] text-[#222f3e] outline-none",
      },
    },
    onUpdate: ({ editor: instance }) => {
      const nextHtml = instance.isEmpty ? "" : instance.getHTML();
      lastEmittedRef.current = nextHtml;
      onChangeRef.current(nextHtml);
    },
    onBlur: () => {
      onBlurRef.current?.();
    },
  });

  React.useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  React.useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedRef.current) return;
    lastEmittedRef.current = value;
    editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  const editorState = useEditorState({
    editor,
    selector: ({ editor: ed }) => {
      if (!ed) {
        return {
          canUndo: false,
          canRedo: false,
          activeBlockId: "paragraph",
          isBold: false,
          isItalic: false,
          activeColor: null as string | null,
          align: "left" as "left" | "center" | "right" | "justify",
          isBulletList: false,
          bulletStyle: "disc" as BulletListStyle,
          isOrderedList: false,
          orderedStyle: "decimal" as OrderedListStyle,
          canOutdent: false,
          canIndent: true,
          elementPath: "p",
          wordCount: 0,
        };
      }

      const align: "left" | "center" | "right" | "justify" = ed.isActive({ textAlign: "center" })
        ? "center"
        : ed.isActive({ textAlign: "right" })
          ? "right"
          : ed.isActive({ textAlign: "justify" })
            ? "justify"
            : "left";

      const bulletAttrs = ed.getAttributes("bulletList") as { listStyleType?: string | null };
      const orderedAttrs = ed.getAttributes("orderedList") as { listStyleType?: string | null };
      const textStyleAttrs = ed.getAttributes("textStyle") as { color?: string | null };
      const indentState = computeBlockIndentState(ed);

      return {
        canUndo: ed.can().undo(),
        canRedo: ed.can().redo(),
        activeBlockId: getActiveBlockId(ed),
        isBold: ed.isActive("bold"),
        isItalic: ed.isActive("italic"),
        activeColor: textStyleAttrs.color ?? null,
        align,
        isBulletList: ed.isActive("bulletList"),
        bulletStyle: (bulletAttrs.listStyleType as BulletListStyle | null) ?? "disc",
        isOrderedList: ed.isActive("orderedList"),
        orderedStyle: (orderedAttrs.listStyleType as OrderedListStyle | null) ?? "decimal",
        canOutdent: indentState.canOutdent,
        canIndent: indentState.canIndent,
        elementPath: computeElementPath(ed),
        wordCount: ed.storage.characterCount.words(),
      };
    },
  });

  const activeBlockLabel =
    BLOCK_OPTIONS.find((item) => item.id === editorState?.activeBlockId)?.label ?? "Paragraph";
  const indicatorColor = editorState?.activeColor ?? selectedColor;

  const handleApplyColor = (color: string) => {
    setSelectedColor(color);
    editor?.chain().focus().setColor(color).run();
    setColorPopoverOpen(false);
  };

  const handleRemoveColor = () => {
    setSelectedColor("#000000");
    editor?.chain().focus().unsetColor().run();
    setColorPopoverOpen(false);
  };

  const handleClearFormatting = () => {
    editor?.chain().focus().unsetAllMarks().clearNodes().unsetTextAlign().resetIndent().run();
  };

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key === "0") {
        e.preventDefault();
        setHelpOpen(true);
      }
    };
    el.addEventListener("keydown", onKeyDown);
    return () => el.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleResizeStart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = editorHeight;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const next = Math.max(200, Math.min(800, startHeight + (moveEvent.clientY - startY)));
      setEditorHeight(next);
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  const wordCount = editorState?.wordCount ?? 0;

  return (
    <>
      <div
        ref={containerRef}
        aria-invalid={ariaInvalid}
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-[10px] border border-[#cccccc] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors focus-within:border-[#94a3b8]",
          ariaInvalid && "border-destructive focus-within:border-destructive",
          disabled && "pointer-events-none opacity-60",
          className,
        )}
      >
        {/* Toolbar */}
        <div
          role="toolbar"
          aria-label="Formatting toolbar"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#e3e7ec] bg-white px-2.5 py-1.5 shadow-[0_2px_4px_-2px_rgba(0,0,0,0.08)]"
        >
          {/* Undo / Redo */}
          <ToolbarGroup>
            <ToolbarButton
              label="Undo"
              title="Undo (Ctrl+Z)"
              disabled={!editor || !editorState?.canUndo}
              onClick={() => editor?.chain().focus().undo().run()}
            >
              <Undo2 className="h-[17px] w-[17px]" />
            </ToolbarButton>
            <ToolbarButton
              label="Redo"
              title="Redo (Ctrl+Y)"
              disabled={!editor || !editorState?.canRedo}
              onClick={() => editor?.chain().focus().redo().run()}
            >
              <Redo2 className="h-[17px] w-[17px]" />
            </ToolbarButton>
          </ToolbarGroup>

          {/* Blocks Dropdown */}
          <ToolbarGroup>
            <DropdownMenu>
              <DropdownMenuTrigger
                type="button"
                disabled={!editor}
                onMouseDown={(e) => e.preventDefault()}
                aria-label="Blocks"
                title="Blocks"
                className="inline-flex h-8 min-w-[126px] items-center justify-between gap-2 rounded-md bg-[#f1f3f5] px-2.5 text-[13px] font-normal text-[#222f3e] transition-colors hover:bg-[#e3eaf2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
              >
                <span className="truncate">{activeBlockLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#4b5563]" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-52 bg-white p-1 text-[#222f3e]">
                {BLOCK_OPTIONS.map((option) => {
                  const isSelected = editorState?.activeBlockId === option.id;
                  return (
                    <DropdownMenuItem
                      key={option.id}
                      onClick={() => {
                        if (editor) option.apply(editor);
                      }}
                      className={cn(
                        "flex items-center justify-between rounded-sm px-2.5 py-1.5",
                        isSelected && "bg-[#e9eff6]",
                      )}
                    >
                      <span className={option.previewClassName}>{option.label}</span>
                      {isSelected && <Check className="h-4 w-4 shrink-0 text-[#222f3e]" />}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </ToolbarGroup>

          {/* Bold / Italic / Text Color */}
          <ToolbarGroup>
            <ToolbarButton
              label="Bold"
              title="Bold (Ctrl+B)"
              active={Boolean(editorState?.isBold)}
              disabled={!editor}
              onClick={() => editor?.chain().focus().toggleBold().run()}
            >
              <Bold className="h-[17px] w-[17px] stroke-[2.4]" />
            </ToolbarButton>
            <ToolbarButton
              label="Italic"
              title="Italic (Ctrl+I)"
              active={Boolean(editorState?.isItalic)}
              disabled={!editor}
              onClick={() => editor?.chain().focus().toggleItalic().run()}
            >
              <Italic className="h-[17px] w-[17px]" />
            </ToolbarButton>

            {/* Text Color Split Button */}
            <div className="inline-flex items-center rounded-md">
              <button
                type="button"
                aria-label="Text color"
                title="Text color"
                disabled={!editor}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => editor?.chain().focus().setColor(indicatorColor).run()}
                className="inline-flex h-8 w-7 flex-col items-center justify-center rounded-l-md text-[#222f3e] transition-colors hover:bg-[#e3eaf2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
              >
                <span className="text-[14px] leading-none font-semibold">A</span>
                <span
                  className="mt-0.5 h-[3px] w-4 rounded-xs border border-black/10"
                  style={{ backgroundColor: indicatorColor }}
                />
              </button>
              <PopoverPrimitive.Root open={colorPopoverOpen} onOpenChange={setColorPopoverOpen}>
                <PopoverPrimitive.Trigger
                  type="button"
                  aria-label="Choose text color"
                  title="Text color palette"
                  disabled={!editor}
                  onMouseDown={(e) => e.preventDefault()}
                  className="inline-flex h-8 w-4 items-center justify-center rounded-r-md text-[#4b5563] transition-colors hover:bg-[#e3eaf2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronDown className="h-3 w-3" />
                </PopoverPrimitive.Trigger>
                <PopoverPrimitive.Portal>
                  <PopoverPrimitive.Positioner
                    side="bottom"
                    align="start"
                    sideOffset={4}
                    className="z-50"
                  >
                    <PopoverPrimitive.Popup className="rounded-lg border border-border bg-white p-2.5 shadow-lg outline-none">
                      <div className="grid grid-cols-5 gap-1.5">
                        {TEXT_COLOR_PALETTE.flat().map((swatch) => {
                          const isCurrent =
                            editorState?.activeColor?.toLowerCase() === swatch.value.toLowerCase();
                          return (
                            <button
                              key={swatch.value}
                              type="button"
                              title={swatch.label}
                              aria-label={swatch.label}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => handleApplyColor(swatch.value)}
                              className={cn(
                                "flex h-6 w-6 items-center justify-center rounded-xs border border-black/15 transition-transform hover:scale-110",
                                isCurrent && "ring-2 ring-[#222f3e] ring-offset-1",
                              )}
                              style={{ backgroundColor: swatch.value }}
                            >
                              {isCurrent && (
                                <Check
                                  className={cn(
                                    "h-3.5 w-3.5",
                                    swatch.value === "#FFFFFF" ||
                                      swatch.value === "#ECF0F1" ||
                                      swatch.value === "#BFEDD2" ||
                                      swatch.value === "#FBEEB8" ||
                                      swatch.value === "#F8CAC6" ||
                                      swatch.value === "#ECCAFA" ||
                                      swatch.value === "#C2E0F4"
                                      ? "text-black"
                                      : "text-white",
                                  )}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border pt-2">
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={handleRemoveColor}
                          className="inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-xs text-[#222f3e] hover:bg-[#e3eaf2]"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Remove color
                        </button>
                        <label
                          title="Custom color"
                          className="inline-flex cursor-pointer items-center gap-1 rounded-sm px-2 py-1 text-xs text-[#222f3e] hover:bg-[#e3eaf2]"
                        >
                          <Pipette className="h-3.5 w-3.5" />
                          <span>Custom</span>
                          <input
                            type="color"
                            value={indicatorColor.startsWith("#") ? indicatorColor : "#000000"}
                            onChange={(e) => {
                              setSelectedColor(e.target.value);
                              editor?.chain().setColor(e.target.value).run();
                            }}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </PopoverPrimitive.Popup>
                  </PopoverPrimitive.Positioner>
                </PopoverPrimitive.Portal>
              </PopoverPrimitive.Root>
            </div>
          </ToolbarGroup>

          {/* Text Align */}
          <ToolbarGroup>
            <ToolbarButton
              label="Align left"
              title="Align left"
              active={editorState?.align === "left"}
              disabled={!editor}
              onClick={() => editor?.chain().focus().setTextAlign("left").run()}
            >
              <AlignLeft className="h-[17px] w-[17px]" />
            </ToolbarButton>
            <ToolbarButton
              label="Align center"
              title="Align center"
              active={editorState?.align === "center"}
              disabled={!editor}
              onClick={() => editor?.chain().focus().setTextAlign("center").run()}
            >
              <AlignCenter className="h-[17px] w-[17px]" />
            </ToolbarButton>
            <ToolbarButton
              label="Align right"
              title="Align right"
              active={editorState?.align === "right"}
              disabled={!editor}
              onClick={() => editor?.chain().focus().setTextAlign("right").run()}
            >
              <AlignRight className="h-[17px] w-[17px]" />
            </ToolbarButton>
            <ToolbarButton
              label="Justify"
              title="Justify"
              active={editorState?.align === "justify"}
              disabled={!editor}
              onClick={() => editor?.chain().focus().setTextAlign("justify").run()}
            >
              <AlignJustify className="h-[17px] w-[17px]" />
            </ToolbarButton>
          </ToolbarGroup>

          {/* Lists & Indent */}
          <ToolbarGroup>
            {/* Bullet List Split Button */}
            <div className="inline-flex items-center rounded-md">
              <ToolbarButton
                label="Bullet list"
                title="Bullet list"
                active={Boolean(editorState?.isBulletList)}
                disabled={!editor}
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                className="w-7 rounded-r-none"
              >
                <List className="h-[17px] w-[17px]" />
              </ToolbarButton>
              <DropdownMenu>
                <DropdownMenuTrigger
                  type="button"
                  aria-label="Bullet list style"
                  title="Bullet list style"
                  disabled={!editor}
                  onMouseDown={(e) => e.preventDefault()}
                  className={cn(
                    "inline-flex h-8 w-4 items-center justify-center rounded-r-md text-[#4b5563] transition-colors hover:bg-[#e3eaf2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
                    editorState?.isBulletList && "bg-[#dce6f2]",
                  )}
                >
                  <ChevronDown className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-36 bg-white p-1 text-[#222f3e]">
                  {BULLET_LIST_STYLES.map((style) => {
                    const isSelected =
                      editorState?.isBulletList && editorState.bulletStyle === style.value;
                    return (
                      <DropdownMenuItem
                        key={style.value}
                        onClick={() => editor?.commands.setBulletListStyle(style.value)}
                        className={cn(
                          "flex items-center justify-between px-2 py-1.5 text-xs",
                          isSelected && "bg-[#e9eff6]",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-3 text-center text-sm leading-none">
                            {style.symbol}
                          </span>
                          {style.label}
                        </span>
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Numbered List Split Button */}
            <div className="inline-flex items-center rounded-md">
              <ToolbarButton
                label="Numbered list"
                title="Numbered list"
                active={Boolean(editorState?.isOrderedList)}
                disabled={!editor}
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                className="w-7 rounded-r-none"
              >
                <ListOrdered className="h-[17px] w-[17px]" />
              </ToolbarButton>
              <DropdownMenu>
                <DropdownMenuTrigger
                  type="button"
                  aria-label="Numbered list style"
                  title="Numbered list style"
                  disabled={!editor}
                  onMouseDown={(e) => e.preventDefault()}
                  className={cn(
                    "inline-flex h-8 w-4 items-center justify-center rounded-r-md text-[#4b5563] transition-colors hover:bg-[#e3eaf2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40",
                    editorState?.isOrderedList && "bg-[#dce6f2]",
                  )}
                >
                  <ChevronDown className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-44 bg-white p-1 text-[#222f3e]">
                  {ORDERED_LIST_STYLES.map((style) => {
                    const isSelected =
                      editorState?.isOrderedList && editorState.orderedStyle === style.value;
                    return (
                      <DropdownMenuItem
                        key={style.value}
                        onClick={() => editor?.commands.setOrderedListStyle(style.value)}
                        className={cn(
                          "flex items-center justify-between px-2 py-1.5 text-xs",
                          isSelected && "bg-[#e9eff6]",
                        )}
                      >
                        <span>{style.label}</span>
                        <span className="ml-2 text-[11px] text-muted-foreground">
                          {style.sample}
                        </span>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Outdent / Indent */}
            <ToolbarButton
              label="Decrease indent"
              title="Decrease indent"
              disabled={!editor || !editorState?.canOutdent}
              onClick={() => editor?.chain().focus().outdent().run()}
            >
              <IndentDecrease className="h-[17px] w-[17px]" />
            </ToolbarButton>
            <ToolbarButton
              label="Increase indent"
              title="Increase indent"
              disabled={!editor || !editorState?.canIndent}
              onClick={() => editor?.chain().focus().indent().run()}
            >
              <IndentIncrease className="h-[17px] w-[17px]" />
            </ToolbarButton>
          </ToolbarGroup>

          {/* Clear Formatting */}
          <ToolbarGroup>
            <ToolbarButton
              label="Clear formatting"
              title="Clear formatting"
              disabled={!editor}
              onClick={handleClearFormatting}
            >
              <RemoveFormatting className="h-[17px] w-[17px]" />
            </ToolbarButton>
          </ToolbarGroup>

          {/* Help */}
          <ToolbarGroup>
            <ToolbarButton label="Help" title="Help (Alt+0)" onClick={() => setHelpOpen(true)}>
              <CircleHelp className="h-[17px] w-[17px]" />
            </ToolbarButton>
          </ToolbarGroup>
        </div>

        {/* Editable Canvas */}
        <div
          className="cursor-text overflow-y-auto bg-white"
          style={{ height: `${editorHeight}px` }}
        >
          <EditorContent editor={editor} className="h-full" />
        </div>

        {/* Status Bar */}
        <div className="relative flex h-7 items-center justify-between border-t border-[#e3e7ec] bg-white px-2.5 text-[11.5px] text-[#6b7280] select-none">
          <span className="truncate font-normal lowercase">{editorState?.elementPath ?? "p"}</span>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="hidden text-[11.5px] text-[#6b7280] hover:text-[#222f3e] sm:inline-block"
          >
            Press Alt+0 for help
          </button>

          <div className="flex items-center gap-2">
            <span className="tabular-nums">
              {wordCount} {wordCount === 1 ? "word" : "words"}
            </span>
            <button
              type="button"
              aria-label="Resize editor"
              title="Drag to resize"
              onMouseDown={handleResizeStart}
              className="inline-flex h-4 w-4 cursor-ns-resize items-end justify-end text-[#9ca3af] hover:text-[#4b5563]"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path
                  d="M9 1L1 9M9 5L5 9"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Help Dialog */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editor Shortcuts &amp; Help</DialogTitle>
            <DialogDescription>
              Gunakan shortcut berikut untuk mempercepat penulisan konten berita.
            </DialogDescription>
          </DialogHeader>
          <div className="divide-y divide-border rounded-md border border-border text-xs">
            {KEYBOARD_SHORTCUTS.map((item) => (
              <div key={item.action} className="flex items-center justify-between px-3 py-2">
                <span className="text-foreground">{item.action}</span>
                <kbd className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {item.shortcut}
                </kbd>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
