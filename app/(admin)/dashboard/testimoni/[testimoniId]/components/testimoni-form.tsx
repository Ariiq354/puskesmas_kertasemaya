"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import type { TbTestimoni } from "@/db/schema";
import { useForm } from "@tanstack/react-form";
import axios from "axios";
import { toast } from "sonner";
import { Loader2, Trash } from "lucide-react";

import { Heading } from "@/components/ui/heading";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AlertModal } from "@/components/modal/alert-modal";
import ImageUpload from "@/components/ui/image-upload";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  path_image: z.string().min(1, "Image is required"),
  nama: z.string().min(1, "Nama is required"),
  message: z.string().min(1, "Testimoni is required"),
});

interface TestimoniFormProps {
  initialData: TbTestimoni | null;
}

export const TestimoniForm: React.FC<TestimoniFormProps> = ({ initialData }) => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const title = initialData ? "Edit testimoni" : "Create testimoni";
  const description = initialData ? "Edit a testimoni." : "Add a new testimoni";
  const toastMessage = initialData ? "Testimoni updated." : "Testimoni created.";
  const action = initialData ? "Save changes" : "Create";

  const form = useForm({
    defaultValues: {
      path_image: initialData?.path_image ?? "",
      nama: initialData?.nama ?? "",
      message: initialData?.message ?? "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        setLoading(true);
        if (initialData) {
          await axios.patch("/api/testimoni", {
            ...value,
            id_testimoni: initialData.id_testimoni,
          });
        } else {
          await axios.post("/api/testimoni", value);
        }
        router.refresh();
        router.push("/dashboard/testimoni");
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
      await axios.delete("/api/testimoni", {
        data: { id_testimoni: initialData?.id_testimoni },
      });
      router.refresh();
      router.push("/dashboard/testimoni");
      toast.success("Testimoni deleted.");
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
                    Nama
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    placeholder="Enter name"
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
          <form.Field name="message">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Testimoni
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    placeholder="Enter testimoni"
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
