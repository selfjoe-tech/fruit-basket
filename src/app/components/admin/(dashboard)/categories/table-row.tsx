// app/components/(dashboard)/categories/table-row.tsx
"use client";

import React, { useState } from "react";
import EditCategoryDialog from "./edit-category-dialog";
import { deleteCategoryAction, togglePublishCategoryAction } from "@/app/lib/actions/dashboard-info/category";
import { useRouter } from "next/navigation";
import { ConfirmActionDialog } from "./confirm-action-dialog";

export const TableRow = ({ cat }: { cat: any }) => {
  const router = useRouter();

  // Local optimistic state seeded from the prop
  const [localName, setLocalName] = useState<string>(cat?.name ?? "");
  const [isPublished, setIsPublished] = useState<boolean>(!!cat?.isPublished || cat?.status === "published");

  // UI state
  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);

  // processing flags
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Delete (no optimistic remove here; parent/list will refresh)
  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await deleteCategoryAction(id);
      // refresh list after deletion
      router.refresh();
    } catch (err) {
      console.error("delete error", err);
      alert("Failed to delete category");
    } finally {
      setDeleting(false);
    }
  };

  // Optimistic publish/unpublish
  const handleConfirmTogglePublish = async () => {
    const prev = isPublished;
    const next = !prev;

    // optimistic
    setIsPublished(next);
    setPublishing(true);
    setConfirmPublish(false); // close modal

    try {
      await togglePublishCategoryAction(cat.id);
      // success: server is source of truth; optionally you can refresh single row
    } catch (err) {
      console.error("toggle publish failed", err);
      // revert
      setIsPublished(prev);
      alert("Failed to update publish status. Please try again.");
    } finally {
      setPublishing(false);
    }
  };

  // Called by EditCategoryDialog *before* it calls the server
  const handleOptimisticNameUpdate = (newName: string) => {
    setLocalName(newName);
  };

  // Called by EditCategoryDialog if server update failed and it requests a revert
  const handleRevertName = (prevName: string) => {
    setLocalName(prevName);
    alert("Failed to update category name. Reverting.");
  };

  // Called by EditCategoryDialog after a successful save (optional extra)
  const handleAfterNameSaved = () => {
    // you can refresh entire list, but optimistic update already changed the UI
    router.refresh();
  };

  return (
    <>
      <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3">
          {/* show localName (optimistic) */}
          <div className="font-medium">{localName}</div>

          {/* Edit dialog instance (only mounted when editing) */}
          {editingCategory && (
            <EditCategoryDialog
              open={showEditModal}
              onClose={() => setShowEditModal(false)}
              category={editingCategory}
              // optimistic callbacks:
              onOptimisticUpdate={(newName: string) => handleOptimisticNameUpdate(newName)}
              onRevert={(prevName: string) => handleRevertName(prevName)}
              onUpdated={() => handleAfterNameSaved()}
            />
          )}

          {/* Delete confirmation */}
          <ConfirmActionDialog
            open={confirmDelete}
            onClose={() => setConfirmDelete(false)}
            title="Delete category?"
            message="Are you sure you want to delete this category? This cannot be undone."
            confirmText="Delete"
            confirmVariant="destructive"
            onConfirm={() => handleDelete(cat.id)}
          />

          {/* Publish confirmation */}
          <ConfirmActionDialog
            open={confirmPublish}
            onClose={() => setConfirmPublish(false)}
            title={isPublished ? "Unpublish category?" : "Publish category?"}
            message={
              isPublished
                ? "This will hide the category from customers. You can publish it again later."
                : "This will make the category visible to customers."
            }
            confirmText={isPublished ? "Unpublish" : "Publish"}
            confirmVariant={isPublished ? "warning" : "destructive"}
            onConfirm={() => handleConfirmTogglePublish()}
          />
        </td>

        <td className="px-4 py-3">{cat.description}</td>

        <td className="px-4 py-3">
          <span
            className={`px-2 py-0.5 text-xs rounded-full ${
              isPublished ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}
          >
            {isPublished ? "Published" : "Unpublished"}
          </span>
        </td>

        <td className="py-3 text-center">
          <div className="inline-flex gap-2">
            <button
              onClick={() => {
                setEditingCategory(cat);
                setShowEditModal(true);
              }}
              className="px-3 py-1 text-xs rounded-md border border-gray-300 hover:bg-gray-100"
            >
              Edit
            </button>

            <button
              onClick={() => setConfirmDelete(true)}
              disabled={deleting}
              className="px-3 py-1 text-xs rounded-md border border-gray-300 hover:bg-gray-100"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>

            <button
              onClick={() => setConfirmPublish(true)}
              disabled={publishing}
              className={`px-3 py-1 border border-gray-300 rounded-md text-xs ${
                isPublished ? "bg-yellow-500 text-white" : "bg-green-500 text-white"
              }`}
            >
              {publishing ? (isPublished ? "Unpublishing..." : "Publishing...") : isPublished ? "Unpublish" : "Publish"}
            </button>
          </div>
        </td>
      </tr>
    </>
  );
};
