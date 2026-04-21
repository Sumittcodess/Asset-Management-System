'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Wrench, History, Eye, Trash2, AlertTriangle, Loader2, Edit3 } from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { FetchedAssetItem, AssetFormType } from '@/types/AssestType';
import { deleteAssetAction, updateAssetAction } from '@/action/AssestAction';
import { assetSchema } from '@/validation/AssestFormSchema';
import AssetUpdateForm from './AssetUpdateForm';
import DeleteDialog from '../../../../custom-components/DeleteDialog';
import { useDeleteAssetQuery } from '@/action/Tanstack/TanQuery/AssetQuery';

interface AssetTableProps {
  isLoading: boolean;
  filteredAssets: FetchedAssetItem[];
  onView: (asset: FetchedAssetItem) => void;
}

export default function AssetTable({ isLoading, filteredAssets, onView }: AssetTableProps) {
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [activeAsset, setActiveAsset] = useState<FetchedAssetItem | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { mutateAsync, isPending } = useDeleteAssetQuery();

  // Form Setup
  const { reset } = useForm<AssetFormType>({
    resolver: zodResolver(assetSchema),
  });

  const handleUpdateClick = (asset: any) => {
    setActiveAsset(asset);
    reset({
      name: asset.name,
      code: asset.code,
      type: asset.type,
      category: asset.category,
      status: asset.status,
      description: asset.description || '',
      value: asset.value,
      siteId: asset.siteId || '',
      ownership: {
        ownedBy: asset.ownership?.ownedBy || 'company',
        vendor: asset.ownership?.vendor || '',
      },
    });
    setIsUpdateOpen(true);
  };

  const confirmDelete = async () => {
    if (!activeAsset) return;
    setIsActionLoading(true);
    try {
      const response: any = await mutateAsync(activeAsset._id);
      if (response.success) {
        toast.success(`Asset deleted successfully`);
        setIsDeleteDialogOpen(false);
      } else {
        toast.error(response.message || 'Failed to delete');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsActionLoading(false);
      setActiveAsset(null);
    }
  };

  return (
    <>
      <div className="bg-white md:border border-slate-200 rounded-xl md:shadow-sm overflow-hidden flex flex-col font-sans text-sm">
        {/* DESKTOP VIEW */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="min-w-[950px]">
            <TableHeader className="bg-slate-50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">
                  Asset Info
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Type / Category
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Value
                </TableHead>
                <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                    <Loader2 className="animate-spin inline mr-2" /> Loading assets...
                  </TableCell>
                </TableRow>
              ) : filteredAssets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                    No assets found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAssets.map((item) => (
                  <TableRow
                    key={item._id}
                    className="hover:bg-slate-50/50 border-b transition-colors"
                  >
                    <TableCell className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shadow-sm">
                          <Wrench className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{item.name}</span>
                          <span className="text-[12px] text-slate-500 mt-0.5 font-mono bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                            {item.code}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-[14px] text-slate-700 font-medium capitalize">
                          {item.type}
                        </span>
                        <span className="text-[12px] text-slate-400 capitalize">
                          {item.category}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`font-medium px-2.5 py-0.5 text-[12px] border-transparent capitalize
                        ${
                          item.status === 'available'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.status === 'in_use'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-orange-50 text-orange-700'
                        }`}
                      >
                        {item.status?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold text-slate-700">
                      SAR {Number(item.value || 0).toLocaleString()}
                    </TableCell>
                    <TableCell className="py-4 pr-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          className="h-8 px-3 transition-all"
                        >
                          <Link href={`/dashboard/assets-tracking/${item._id}`}>
                            <History className="h-3.5 w-3.5" />
                            History
                          </Link>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onView(item)}
                          className="h-8 px-3 transition-all"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateClick(item)}
                          className="h-8 px-3 text-green-600 border-green-200 hover:bg-green-50 transition-all"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Update
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActiveAsset(item);
                            setIsDeleteDialogOpen(true);
                          }}
                          className="h-8 px-3 text-red-600 border-red-200 hover:bg-red-50 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* MOBILE CARD VIEW */}
        <div className="md:hidden flex flex-col gap-4 p-4">
          {isLoading ? (
            <div className="h-32 flex items-center justify-center text-slate-500">
              <Loader2 className="animate-spin mr-2 text-blue-600" /> Loading...
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="h-32 flex items-center justify-center text-slate-500">
              No assets found.
            </div>
          ) : (
            filteredAssets.map((item) => (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="p-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 h-fit">
                      <Wrench className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 text-base">{item.name}</span>
                      <span className="text-xs text-slate-500 font-mono mt-0.5 uppercase tracking-tighter">
                        {item.code}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`font-semibold capitalize border-transparent
                  ${
                    item.status === 'available'
                      ? 'bg-emerald-50 text-emerald-700'
                      : item.status === 'in_use'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-orange-50 text-orange-700'
                  }`}
                  >
                    {item.status?.replace('_', ' ')}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-50">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-slate-400 font-bold">Category</span>
                    <span className="font-medium text-slate-700 truncate capitalize">
                      {item.type} / {item.category}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-slate-400 font-bold">Value</span>
                    <span className="text-sm font-bold text-slate-900">
                      SAR {Number(item.value || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" asChild className="h-9 gap-1.5">
                    <Link href={`/dashboard/assets-tracking/${item._id}`}>
                      <History className="h-4 w-4" />
                      History
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onView(item)}
                    className="h-9 gap-1.5"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateClick(item)}
                    className="h-9 gap-1.5 text-green-600 border-green-200"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveAsset(item);
                      setIsDeleteDialogOpen(true);
                    }}
                    className="h-9 gap-1.5 text-red-600 border-red-200"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- UPDATE ASSET DIALOG --- */}
      <AssetUpdateForm
        isOpen={isUpdateOpen}
        setIsOpen={setIsUpdateOpen}
        activeAsset={activeAsset}
      />

      {/* --- DELETE CONFIRMATION --- */}
      <DeleteDialog
        isOpen={isDeleteDialogOpen}
        setIsOpen={setIsDeleteDialogOpen}
        title="Delete Asset"
        itemName={activeAsset?.name || ''}
        onConfirm={confirmDelete}
        isActionLoading={isActionLoading}
      />
    </>
  );
}
