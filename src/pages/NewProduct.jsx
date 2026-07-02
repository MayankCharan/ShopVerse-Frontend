import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createAdminProduct, createSellerProduct } from "../services/adminApi";
import toast from "react-hot-toast";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi";

function NewProduct() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    cuttedPrice: "",
    category: "",
    stock: "",
  });

  // Start with one empty image slot
  const [images, setImages] = useState([
    { public_id: `img_${Date.now()}`, url: "" },
  ]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (index, value) => {
    const newImages = [...images];
    newImages[index].url = value;
    newImages[index].public_id = `custom_${Date.now()}_${index}`; // Generate ID
    setImages(newImages);
  };

  const addImageField = () => {
    if (images.length < 5) {
      setImages([...images, { public_id: `img_${Date.now()}`, url: "" }]);
    } else {
      toast.error("Maximum 5 images allowed");
    }
  };

  const removeImageField = (index) => {
    if (images.length > 1) {
      setImages(images.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (
      !form.name ||
      !form.description ||
      !form.price ||
      !form.cuttedPrice ||
      !form.category ||
      !form.stock
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    const hasEmptyImage = images.some((img) => !img.url);
    if (hasEmptyImage) {
      toast.error("Please fill all image URLs or remove empty fields");
      return;
    }

    setLoading(true);
    try {
      const payload = { ...form, images };

      // Automatically call Admin or Seller API based on logged-in role
      if (user.role === "admin") {
        await createAdminProduct(payload);
      } else {
        await createSellerProduct(payload);
      }

      toast.success("Product created successfully!");
      navigate(user.role === "admin" ? "/admin/products" : "/seller/products");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
      <p className="text-gray-500 text-sm mt-1">
        Fill in the details below to list a new product.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-6 bg-white p-6 rounded-xl border border-gray-100 shadow-sm"
      >
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Product Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Wireless Headphones"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={4}
            placeholder="Detailed product description..."
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            required
          />
        </div>

        {/* Prices & Stock Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Selling Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              placeholder="999"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              MRP/Cutted Price (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="cuttedPrice"
              value={form.cuttedPrice}
              onChange={handleChange}
              placeholder="1999"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stock <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              placeholder="50"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="e.g. Electronics"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Image URLs */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Image URLs <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={addImageField}
              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
            >
              <HiOutlinePlus className="w-4 h-4" /> Add Image
            </button>
          </div>

          <p className="text-xs text-gray-400 mb-3">
            Paste direct image URLs (e.g., from Unsplash or your CDN).
          </p>

          <div className="space-y-3">
            {images.map((img, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  type="url"
                  value={img.url}
                  onChange={(e) => handleImageChange(index, e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeImageField(index)}
                    className="text-red-500 hover:text-red-700 p-2"
                  >
                    <HiOutlineTrash className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              "Create Product"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default NewProduct;
