"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import type { TbGaleri } from "@/db/schema";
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
import VideoUpload from "@/components/ui/video-upload";

const formSchema = z.object({
  path: z.string().min(1, "Link is required"),
  nama: z.string().min(1, "Name is required"),
  konten: z.string().min(1, "Deskripsi is required"),
});

interface VideoFormProps {
  initialData: TbGaleri | null;
}

export const VideoForm: React.FC<VideoFormProps> = ({ initialData }) => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const title = initialData ? "Edit Video" : "Create Video";
  const description = initialData ? "Edit a Video." : "Add a new Video";
  const toastMessage = initialData ? "Video updated." : "Video created.";
  const action = initialData ? "Save changes" : "Create";

  const form = useForm({
    defaultValues: {
      path: initialData?.path ?? "",
      nama: initialData?.nama ?? "",
      konten: initialData?.konten ?? "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        setLoading(true);
        if (initialData) {
          await axios.patch("/api/galeri", {
            ...value,
            id_galeri: initialData.id_galeri,
          });
        } else {
          await axios.post("/api/galeri", { ...value, jenis: "video" });
        }
        router.refresh();
        router.push("/dashboard/video");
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
      await axios.delete("/api/galeri", {
        data: { id_galeri: initialData?.id_galeri },
      });
      router.refresh();
      router.push("/dashboard/video");
      toast.success("Video deleted.");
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
          <form.Field name="path">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Link
                  </FieldLabel>
                  <VideoUpload
                    value={field.state.value}
                    onChange={(url) => field.handleChange(url)}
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
                    placeholder="Enter video name"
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
          <form.Field name="konten">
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
                    placeholder="Enter video description"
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
