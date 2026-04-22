'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface DeleteDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  title: string;
  itemName: string;
  onConfirm: () => void;
  isActionLoading: boolean;
}

export default function DeleteDialog({
  isOpen,
  setIsOpen,
  title,
  itemName,
  onConfirm,
  isActionLoading,
}: DeleteDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px] w-[90vw] rounded-xl p-6 border-none">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4 text-red-600">
            <AlertTriangle />
          </div>
          <DialogTitle className="text-center font-bold text-xl">{title}</DialogTitle>
          <DialogDescription className="text-center">
            Are you sure you want to delete <strong>{itemName}</strong>?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-center gap-2 mt-4">
          <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isActionLoading}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="bg-red-600 font-bold"
            onClick={onConfirm}
            disabled={isActionLoading}
          >
            {isActionLoading ? 'Deleting...' : 'Yes, Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
