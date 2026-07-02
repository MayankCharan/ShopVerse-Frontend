import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";
import toast from "react-hot-toast";
import {
  HiOutlineStar,
  HiOutlineShoppingCart,
  HiMinus,
  HiPlus,
} from "react-icons/hi";

function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/product/${id}`);
      setProduct(data.product);
    } catch (error) {
      toast.error("Product not found");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!user) return toast.error("Please login to add items to cart");
    addToCart(product._id, quantity);
  };

  if (loading || !product) return <Loader />;

  const discount = Math.round(
    ((product.cuttedPrice - product.price) / product.cuttedPrice) * 100,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/products"
        className="text-sm text-blue-600 hover:underline mb-6 inline-block"
      >
        &larr; Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Images Section */}
        <div>
          <div className="bg-gray-100 rounded-xl overflow-hidden aspect-square mb-4">
            <img
              src={product.images[selectedImage]?.url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${selectedImage === index ? "border-blue-600" : "border-transparent hover:border-gray-300"}`}
                >
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div>
          <p className="text-sm text-gray-500 uppercase tracking-wide">
            {product.category}
          </p>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">
            {product.name}
          </h1>

          <div className="flex items-center gap-2 mt-3">
            <HiOutlineStar className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            <span className="font-medium">{product.ratings?.toFixed(1)}</span>
            <span className="text-gray-400">
              ({product.numOfReviews} Reviews)
            </span>
          </div>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl font-bold text-gray-900">
              ₹{product.price.toLocaleString()}
            </span>
            {product.cuttedPrice > product.price && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  ₹{product.cuttedPrice.toLocaleString()}
                </span>
                <span className="text-sm font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>

          <div className="mt-6 border-t border-gray-100 pt-6 space-y-3 text-sm text-gray-600">
            <p>
              <span className="font-medium text-gray-900">Availability:</span>{" "}
              {product.stock > 0 ? (
                <span className="text-green-600 font-medium">In Stock</span>
              ) : (
                <span className="text-red-600 font-medium">Out of Stock</span>
              )}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center border border-gray-200 rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 text-gray-600 hover:bg-gray-50"
              >
                <HiMinus className="w-4 h-4" />
              </button>
              <span className="px-4 py-2 border-x border-gray-200 font-medium">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity(Math.min(product.stock, quantity + 1))
                }
                className="px-3 py-2 text-gray-600 hover:bg-gray-50"
              >
                <HiPlus className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <HiOutlineShoppingCart className="w-5 h-5" /> ADD TO CART
            </button>
          </div>

          <div className="mt-8 bg-gray-50 rounded-xl p-6">
            <h3 className="font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {product.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ProductDetails;
