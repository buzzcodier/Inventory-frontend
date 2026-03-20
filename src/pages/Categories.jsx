import { useEffect, useState } from 'react';
import { getCategories, deleteCategory } from '../api/api';
import { TrashIcon, PencilSquareIcon, PlusIcon } from '@heroicons/react/24/outline';
import CategoryForm from '../components/CategoryForm'; // Bringing the form back!

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for the modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await getCategories();
      setCategories(res.data);
    } catch (error) {
      console.error("Failed to fetch categories", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete the category: ${name}?`)) return;
    try {
      await deleteCategory(id);
      fetchCategories(); 
    } catch (error) {
      console.error("Failed to delete category", error);
      alert("Could not delete category. It might be in use by products.");
    }
  };

  const openAddModal = () => {
    setSelectedCategory(null);
    setIsModalOpen(true);
  };

  const openEditModal = (category) => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const handleFormClose = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 relative">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">Manage Categories</h1>
        <button 
          onClick={openAddModal}
          className="bg-indigo-600 flex items-center space-x-1 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium"
        >
          <PlusIcon className="h-5 w-5" />
          <span>New Category</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <p className="text-center py-10 text-slate-500">Loading categories...</p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                <th className="p-4">Category Name</th>
                <th className="p-4">Description</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map(cat => (
                <tr key={cat.id} className="hover:bg-slate-50 transition">
                  <td className="p-4 font-medium text-slate-800">{cat.name}</td>
                  <td className="p-4 text-slate-500">{cat.description || <span className="italic text-slate-300">No description</span>}</td>
                  <td className="p-4 text-right space-x-3">
                    <button 
                      onClick={() => openEditModal(cat)}
                      className="text-indigo-600 hover:text-indigo-800" title="Edit"
                    >
                      <PencilSquareIcon className="h-5 w-5 inline" />
                    </button>
                    <button 
                      onClick={() => handleDelete(cat.id, cat.name)}
                      className="text-rose-500 hover:text-rose-700" title="Delete"
                    >
                      <TrashIcon className="h-5 w-5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="3" className="p-8 text-center text-slate-500">No categories found.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Render the modal conditionally */}
      {isModalOpen && (
        <CategoryForm 
          selectedCategory={selectedCategory}
          onSaved={() => {
            handleFormClose();
            fetchCategories(); // Refresh the table
          }}
          onCancel={handleFormClose}
        />
      )}
    </div>
  );
}