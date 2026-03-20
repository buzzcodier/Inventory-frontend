import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, itemName, isDeleting }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden p-6 text-center transform transition-all scale-100">
        
        {/* Warning Icon */}
        <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-rose-100 mb-4">
          <ExclamationTriangleIcon className="h-8 w-8 text-rose-600" />
        </div>
        
        <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Item?</h3>
        
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">
          Are you sure you want to delete <span className="font-semibold text-slate-800">{itemName}</span>? 
          This will permanently remove all associated data and cannot be undone.
        </p>
        
        {/* Action Buttons */}
        <div className="flex space-x-3 w-full">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 bg-rose-600 text-white font-medium rounded-lg hover:bg-rose-700 transition disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>

      </div>
    </div>
  );
}