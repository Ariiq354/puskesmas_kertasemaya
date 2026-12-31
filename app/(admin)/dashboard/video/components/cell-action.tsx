"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Edit, Link, MoreHorizontal, Trash, View } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { AlertModal } from "@/components/modal/alert-modal";
import { ViewModal } from "@/components/modal/view-modal";
import type { VideoColumn } from "./column";

interface VideoColumnProps {
  data: VideoColumn;
}

function onCopy(id: number) {
  navigator.clipboard.writeText(id.toString());
  toast.success("Video ID copied to clipboard.");
}

function onLinkCopy(embedUrl: string) {
  const regex = /(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([A-Za-z0-9_-]{11})/;
  const match = embedUrl.match(regex);
  if (!match?.[1]) {
    toast.error("Invalid YouTube link.");
    return;
  }
  const normalLink = `https://www.youtube.com/watch?v=${match[1]}`;
  navigator.clipboard.writeText(normalLink);
  toast.success("Video Link copied to clipboard.");
}

export const CellAction: React.FC<VideoColumnProps> = ({ data }) => {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [video, setVideo] = useState("");
  const [loading, setLoading] = useState(false);

  const onConfirm = async () => {
    try {
      setLoading(true);
      await axios.delete("/api/galeri", {
        data: { id_galeri: data.id_galeri },
      });
      toast.success("Video deleted.");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setOpen(false);
      setLoading(false);
    }
  };

  const onView = (url: string) => {
    setViewOpen(true);
    setVideo(url);
  };

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onConfirm}
        loading={loading}
      />
      <ViewModal title="Video Viewer" isOpen={viewOpen} onClose={() => setViewOpen(false)}>
        <iframe title="Video Viewer" src={video} width={450} height={253} />
      </ViewModal>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" />}>
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onCopy(data.id_galeri)}>
              <Copy className="mr-2 h-4 w-4" /> Copy ID
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onLinkCopy(data.path)}>
              <Link className="mr-2 h-4 w-4" /> Copy Youtube Link
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push(`/dashboard/video/${data.id_galeri}`)}>
            <Edit className="mr-2 h-4 w-4" /> Update
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onView(data.path)}>
            <View className="mr-2 h-4 w-4" /> View
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpen(true)}>
            <Trash className="mr-2 h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
