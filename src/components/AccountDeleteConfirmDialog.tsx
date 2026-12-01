import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

import { signOut, deleteAccount } from "../clients/supabaseClient";
import { ROUTES } from "../routes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface IAccountDeleteConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onDeleted?: () => void;
}

export const AccountDeleteConfirmDialog: React.FC<
  IAccountDeleteConfirmDialogProps
> = ({ open, onClose, onDeleted }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) {
      setError(null);
    }
  }, [open]);

  const handleDeleteAccount = async () => {
    try {
      setError(null);
      setLoading(true);
      await deleteAccount();
      await signOut();
      onClose();
      if (onDeleted) {
        onDeleted();
      } else {
        navigate(ROUTES.LANDING, { replace: true });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete your account. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && !loading && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            Deleting your account permanently removes your account, devices, open &amp; archived tabs, bookmark snapshots, and notes immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          This can&apos;t be undone. All of your data is erased immediately and cannot be recovered.
        </div>

        {error && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleDeleteAccount} variant="destructive" disabled={loading} className="gap-2">
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Deleting..." : "Delete account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
