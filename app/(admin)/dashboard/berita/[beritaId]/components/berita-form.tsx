"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import type { TbBerita } from "@/db/schema";
import { useForm } from "@tanstack/react-form";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Trash } from "lucide-react";
import { Editor } from "@tinymce/tinymce-react";

import { Heading } from "@/components/ui/heading";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AlertModal } from "@/components/modal/alert-modal";
import ImageUpload from "@/components/ui/image-upload";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const formSchema = z.object({
  nama: z.string().min(1, "Name is required"),
  path_image: z.string().min(1, "Image is required"),
  penulis: z.string().min(1, "Penulis is required"),
  jenis: z.string().min(1, "Type is required"),
  deskripsi: z.string().min(1, "Deskripsi is required"),
  konten: z.string().min(1, "Konten is required"),
});

const jenisItems = {
  berita: "Berita",
  artikel: "Artikel",
} as const;

interface BeritaFormProps {
  initialData: TbBerita | null;
}

export const BeritaForm: React.FC<BeritaFormProps> = ({ initialData }) => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const title = initialData ? "Edit News" : "Create News";
  const description = initialData ? "Edit a News." : "Add a new News";
  const toastMessage = initialData ? "News updated." : "News created.";
  const action = initialData ? "Save changes" : "Create";

  const form = useForm({
    defaultValues: {
      nama: initialData?.nama ?? "",
      path_image: initialData?.path_image ?? "",
      penulis: initialData?.penulis ?? "",
      deskripsi: initialData?.deskripsi ?? "",
      jenis: initialData?.jenis ?? "berita",
      konten: initialData?.konten ?? "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        setLoading(true);
        if (initialData) {
          await axios.patch("/api/berita", {
            ...value,
            id_berita: initialData.id_berita,
          });
        } else {
          await axios.post("/api/berita", value);
        }
        router.refresh();
        router.push("/dashboard/berita");
        toast.success(toastMessage);
      } catch {
        toast.error("Something went wrong.");
      } finally {
        setLoading(false);
      }
    },
  });

  const onDelete = async () => {
    try {
      setLoading(true);
      await axios.delete("/api/berita", {
        data: { id_berita: initialData?.id_berita },
      });
      router.refresh();
      router.push("/dashboard/berita");
      toast.success("News deleted.");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onDelete}
        loading={loading}
      />
      <div className="flex items-center justify-between">
        <Heading title={title} description={description} />
        {initialData && (
          <Button disabled={loading} variant="destructive" size="sm" onClick={() => setOpen(true)}>
            <Trash className="h-4 w-4" />
          </Button>
        )}
      </div>
      <Separator />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit();
        }}
        className="space-y-8"
      >
        <FieldGroup>
          <form.Field name="path_image">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <ImageUpload
                    value={field.state.value ? [field.state.value] : []}
                    disabled={loading}
                    onChange={(url) => field.handleChange(url)}
                    onRemove={() => field.handleChange("")}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="nama">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Name
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    placeholder="Enter news name"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="deskripsi">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Deskripsi
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    placeholder="Enter description"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="penulis">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Penulis
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    placeholder="Enter penulis"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="jenis">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Type
                  </FieldLabel>
                  <Select
                    items={jenisItems}
                    value={field.state.value}
                    onValueChange={(val) => {
                      if (val) field.handleChange(val);
                    }}
                  >
                    <SelectTrigger id={field.name} className="w-[180px]" aria-invalid={isInvalid}>
                      <SelectValue placeholder="Jenis" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="berita">Berita</SelectItem>
                      <SelectItem value="artikel">Artikel</SelectItem>
                    </SelectContent>
                  </Select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="konten">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Konten
                  </FieldLabel>
                  <Editor
                    id={field.name}
                    value={field.state.value}
                    onEditorChange={(content) => {
                      field.handleChange(content);
                    }}
                    apiKey={
                      process.env.NEXT_PUBLIC_TINYMCE_API_KEY ??
                      "my1z8ahpmzkf3awiu3fo8o0f5ii9i4p1nrwsnidxa5c102xk"
                    }
                    init={{
                      menubar: false,
                      plugins: [
                        "advlist",
                        "autolink",
                        "lists",
                        "link",
                        "image",
                        "charmap",
                        "preview",
                        "anchor",
                        "searchreplace",
                        "visualblocks",
                        "code",
                        "fullscreen",
                        "insertdatetime",
                        "media",
                        "table",
                        "help",
                        "wordcount",
                      ],
                      toolbar:
                        "undo redo | blocks | " +
                        "bold italic forecolor | alignleft aligncenter " +
                        "alignright alignjustify | bullist numlist outdent indent | " +
                        "removeformat | help",
                    }}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
        </FieldGroup>
        <div>
          <Button disabled={loading} type="submit">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {action}
          </Button>
        </div>
      </form>
    </>
  );
};
