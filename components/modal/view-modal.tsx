"use client";

import { useIsMounted } from "@/hooks/use-is-mounted";

import { Modal } from "@/components/ui/modal";

interface ViewModalProps {
  title: string;
  description?: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export const ViewModal: React.FC<ViewModalProps> = ({
  title,
  isOpen,
  onClose,
  children,
  description,
}) => {
  const isMounted = useIsMounted();

  if (!isMounted) {
    return null;
  }

  return (
    <Modal
      title={title}
      description={description ? description : ""}
      isOpen={isOpen}
      onClose={onClose}
    >
      <div className="pt-6 space-x-2 flex items-center justify-center w-full">{children}</div>
    </Modal>
  );
};
