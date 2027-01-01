"use client";

import { useRouter } from "next/navigation";
import { BiFullscreen } from "react-icons/bi";

import { authClient } from "@/lib/auth-client";

function toggleFullScreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    document.documentElement.requestFullscreen();
  }
}

export default function Topbar() {
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="w-full bg-slate-300 flex justify-end h-16">
      <button
        type="button"
        className="flex items-center hover:bg-slate-400 duration-300 px-4 cursor-pointer"
        onClick={() => void handleSignOut()}
      >
        Log out
      </button>
      <button
        type="button"
        onClick={toggleFullScreen}
        aria-label="Toggle fullscreen"
        className="flex items-center hover:bg-slate-400 duration-300 px-4 cursor-pointer"
      >
        <BiFullscreen size={25} />
      </button>
    </div>
  );
}
