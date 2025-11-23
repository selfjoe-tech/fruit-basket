// app/components/(dashboard)/categories/category-card.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import EditCategoryModal from "./edit-category-dialog";
import { ConfirmActionDialog } from "./confirm-action-dialog";
import {
  deleteCategoryAction,
  togglePublishCategoryAction,
} from "@/app/lib/actions/dashboard-info/category";
import { MoreVertical, Edit, Trash2, Globe } from "lucide-react";

export const CategoryCard = ({ cat }: { cat: any }) => {
  const router = useRouter();
  const [localName, setLocalName] = useState<string>(cat?.name ?? "");
  const [isPublished, setIsPublished] = useState<boolean>(
    !!cat?.isPublished || cat?.status === "published"
  );

  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  // Delete (server-driven)
  const handleDelete = async (id: string) => {
    setDeleting(true);
    try {
      await deleteCategoryAction(id);
      // refresh after deletion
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

    // optimistic update
    setIsPublished(next);
    setPublishing(true);
    setConfirmPublish(false); // close modal if open

    try {
      await togglePublishCategoryAction(cat.id);
      // success: server is source of truth — optionally refresh or rely on optimistic UI
    } catch (err) {
      console.error("toggle publish failed", err);
      setIsPublished(prev); // revert
      alert("Failed to update publish status. Please try again.");
    } finally {
      setPublishing(false);
    }
  };

  // Callbacks for EditCategoryModal (optimistic name edit)
  const handleOptimisticNameUpdate = (newName: string) => {
    setLocalName(newName);
  };

  const handleRevertName = (prevName: string) => {
    setLocalName(prevName);
    alert("Failed to update category name. Reverting.");
  };

  const handleAfterNameSaved = () => {
    // optional: refresh so server and list stay in sync
    router.refresh();
  };

  return (
    <div className="block border border-gray-200 shadow-sm p-4 rounded-xl bg-white relative">
      {/* Category Info */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <div className="font-semibold text-base">{localName}</div>
          <div className="text-sm text-gray-600">{cat.description}</div>
          <div className="mt-2">
            <span
              className={`px-2 py-0.5 text-xs rounded-full ${
                isPublished ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              }`}
            >
              {isPublished ? "Published" : "Unpublished"}
            </span>
          </div>
        </div>

        {/* Dropdown Trigger + Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="p-2 rounded-full hover:bg-gray-100"
            aria-expanded={menuOpen}
            aria-haspopup="true"
          >
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
              <button
                onClick={() => {
                  setEditingCategory(cat);
                  setShowEditModal(true);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2 w-full text-sm text-gray-700 hover:bg-gray-50"
              >
                <Edit className="w-4 h-4" /> Edit
              </button>

              <button
                onClick={() => {
                  setConfirmDelete(true);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2 w-full text-sm text-red-600 hover:bg-red-50"
                disabled={deleting}
              >
                <Trash2 className="w-4 h-4" /> {deleting ? "Deleting..." : "Delete"}
              </button>

              <button
                onClick={() => {
                  setConfirmPublish(true);
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2 w-full text-sm text-gray-700 hover:bg-gray-50"
                disabled={publishing}
              >
                <Globe className="w-4 h-4" /> {isPublished ? "Unpublish" : "Publish"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal (optimistic callbacks) */}
      {editingCategory && (
        <EditCategoryModal
          open={showEditModal}
          onClose={() => setShowEditModal(false)}
          category={editingCategory}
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
    </div>
  );
};
