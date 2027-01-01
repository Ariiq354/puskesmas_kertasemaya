"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import type { User } from "@/db/schema";
import { useForm } from "@tanstack/react-form";
import axios, { isAxiosError } from "axios";
import { toast } from "sonner";
import { Loader2, Trash } from "lucide-react";

import { Heading } from "@/components/ui/heading";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AlertModal } from "@/components/modal/alert-modal";

const baseFields = {
  username: z
    .string()
    .trim()
    .min(3, "Username must contain at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-zA-Z0-9_.]+$/, "Username can only contain letters, numbers, underscores, and dots"),
  email: z.email("Invalid email address"),
  role: z.enum(["admin", "user"], { message: "Role is required" }),
};

const createSchema = z.object({
  ...baseFields,
  password: z
    .string()
    .min(6, "Password must contain at least 6 characters")
    .max(100, "Password max character reached"),
});

const editSchema = z.object({
  ...baseFields,
  password: z
    .string()
    .max(100, "Password max character reached")
    .refine((val) => val.length === 0 || val.length >= 6, {
      message: "Password must contain at least 6 characters",
    }),
});

const roleItems = {
  admin: "Admin",
  user: "User",
} as const;

interface UserFormProps {
  initialData: User | null;
}

export const UserForm: React.FC<UserFormProps> = ({ initialData }) => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const title = initialData ? "Edit User" : "Create User";
  const description = initialData ? "Edit a user." : "Add a new user";
  const toastMessage = initialData ? "User updated." : "User created.";
  const action = initialData ? "Save changes" : "Create";

  const form = useForm({
    defaultValues: {
      username: initialData?.username ?? "",
      email: initialData?.email ?? "",
      role: (initialData?.role === "admin" ? "admin" : "user") as "admin" | "user",
      password: "",
    },
    validators: {
      onSubmit: initialData ? editSchema : createSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        setLoading(true);
        if (initialData) {
          await axios.patch("/api/user", {
            ...value,
            password: value.password || undefined,
            id: initialData.id,
          });
        } else {
          await axios.post("/api/user", value);
        }
        router.refresh();
        router.push("/dashboard");
        toast.success(toastMessage);
      } catch (err) {
        const message =
          isAxiosError<string>(err) && typeof err.response?.data === "string"
            ? err.response.data
            : "Something went wrong.";
        toast.error(message);
      } finally {
        setLoading(false);
      }
    },
  });

  const onDelete = async () => {
    try {
      setLoading(true);
      await axios.delete("/api/user", { data: { id: initialData?.id } });
      router.refresh();
      router.push("/dashboard");
      toast.success("User deleted.");
    } catch (err) {
      const message =
        isAxiosError<string>(err) && typeof err.response?.data === "string"
          ? err.response.data
          : "Something went wrong";
      toast.error(message);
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
          <form.Field name="username">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Username
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    autoComplete="off"
                    placeholder="Enter your username"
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
          <form.Field name="email">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Email
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    placeholder="Enter your email"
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
          <form.Field name="role">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Role
                  </FieldLabel>
                  <Select
                    items={roleItems}
                    value={field.state.value}
                    onValueChange={(val) => {
                      if (val === "admin" || val === "user") {
                        field.handleChange(val);
                      }
                    }}
                  >
                    <SelectTrigger id={field.name} className="w-[180px]" aria-invalid={isInvalid}>
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="user">User</SelectItem>
                    </SelectContent>
                  </Select>
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              );
            }}
          </form.Field>
          <form.Field name="password">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name} className="text-black">
                    Password{initialData ? " (optional)" : ""}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="password"
                    placeholder={
                      initialData ? "Leave blank to keep current password" : "Enter your password"
                    }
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
