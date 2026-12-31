"use client";

import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { send } from "@emailjs/browser";
import { toast } from "sonner";

import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const formSchema = z.object({
  username: z.string().min(3).max(255),
  email: z.email(),
  number: z.string().min(10).max(20),
  message: z.string().min(5),
});

export default function Kritik() {
  const form = useForm({
    defaultValues: {
      username: "",
      email: "",
      number: "",
      message: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await send(
          process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "service_y5h1ja3",
          process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "template_5brviu6",
          value,
          {
            publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "Zc7_12fsMNiVT6Agi",
          },
        );
        toast.success("pesan terkirim");
        form.reset();
      } catch {
        toast.error("Error");
      }
    },
  });

  return (
    <div className="container bg-red-100 rounded-lg p-12 flex items-center flex-col mb-24 shadow-lg">
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-red-700 items-center justify-center">
          Kritik & Saran
        </h1>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit();
        }}
        className="w-full max-w-2xl mt-6"
      >
        <FieldGroup className="gap-4">
          <form.Field name="username">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="pl-2 text-lg">
                    Nama
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    className="bg-white"
                    placeholder="Nama"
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
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
            <form.Field name="email">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name} className="pl-2 text-lg">
                      E-mail
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      className="bg-white"
                      placeholder="contoh@gmail.com"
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
            <form.Field name="number">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name} className="pl-2 text-lg">
                      No. Telp
                    </FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      className="bg-white"
                      placeholder="No. Telepon"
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
          </div>
          <form.Field name="message">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="pl-2 text-xl">
                    Ulasan dan Masukan
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    name={field.name}
                    className="bg-white text-[17px]"
                    placeholder="Tulis Komplain atau Saran anda"
                    rows={10}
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
          <p className="text-base text-muted-foreground text-justify font-light py-1 px-3">
            Tanggapan Anda akan kami gunakan untuk meningkatkan layanan kami di masa mendatang,
            Terima kasih.
          </p>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button
                disabled={isSubmitting}
                className="bg-red-700 hover:bg-red-600 w-full text-lg"
                type="submit"
              >
                Kirim Pesan
              </Button>
            )}
          </form.Subscribe>
        </FieldGroup>
      </form>
    </div>
  );
}
