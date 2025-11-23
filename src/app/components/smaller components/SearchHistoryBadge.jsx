"use client";

import React from "react";
import { FiX } from "react-icons/fi";

/**
 * SearchHistoryBadge
 * Props:
 *  - label: string (required)
 *  - avatar?: string (image url) - optional small avatar circle
 *  - onClick?: () => void  (click the badge to re-run search)
 *  - onRemove?: () => void (click X to remove)
 */
export default function SearchHistoryBadge({ label, avatar, onClick = () => {}, onRemove = () => {} }) {
  return (
    <div className="inline-flex items-center gap-3 bg-gray-100 dark:bg-gray-800 rounded-full px-3 py-2 mr-3 mb-3 shadow-sm">
      {avatar ? (
        <img src={avatar} alt="" className="w-6 h-6 rounded-full object-cover flex-shrink-0" />
      ) : (
        <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">
          {label?.charAt(0)?.toUpperCase() ?? "S"}
        </div>
      )}

      <button
        type="button"
        onClick={onClick}
        className="text-sm text-gray-800 dark:text-gray-100 font-medium leading-none whitespace-nowrap"
        aria-label={`Search: ${label}`}
      >
        {label}
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        aria-label={`Remove ${label} from history`}
        className="ml-2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 focus:outline-none"
      >
        <FiX className="w-4 h-4" />
      </button>
    </div>
  );
}
