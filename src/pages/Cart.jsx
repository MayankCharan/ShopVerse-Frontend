import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Loader from "../components/Loader";
import { HiOutlineTrash, HiMinus, HiPlus, HiArrowLeft } from "react-icons/hi";

function Cart() {
  const { cart, cartLoading, updateCartItem, removeCartItem } = useCart();
  const { itemsPrice, shippingPrice, totalPrice, totalItems } =
    useCart().getCartTotal();

  if (cartLoading) return <Loader />;

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">🛒</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Your cart is empty
        </h2>
        <p className="text-gray-500 mb-6">Add some products to get started</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          <HiArrowLeft className="w-4 h-4" /> Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Shopping Cart ({totalItems} items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => {
            if (!item.product) return null;
            const itemDiscount = Math.round(
              ((item.product.cuttedPrice - item.product.price) /
                item.product.cuttedPrice) *
                100,
            );
            return (
              <div
                key={item.product._id}
                className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4"
              >
                <Link to={`/product/${item.product._id}`} className="shrink-0">
                  <img
                    src={item.product.images[0]?.url}
                    alt={item.product.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.product._id}`}
                    className="font-medium text-gray-900 text-sm hover:text-blue-600 line-clamp-1"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {item.product.category}
                  </p>

                  <div className="flex items-center gap-2 mt-2">
                    <span className="font-bold text-gray-900">
                      ₹{item.product.price.toLocaleString()}
                    </span>
                    {itemDiscount > 0 && (
                      <>
                        <span className="text-xs text-gray-400 line-through">
                          ₹{item.product.cuttedPrice.toLocaleString()}
                        </span>
                        <span className="text-xs text-green-600 font-medium">
                          -{itemDiscount}%
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200 rounded-lg">
                      <button
                        onClick={() =>
                          updateCartItem(item.product._id, item.quantity - 1)
                        }
                        className="p-1.5 text-gray-600 hover:bg-gray-50"
                      >
                        <HiMinus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateCartItem(
                            item.product._id,
                            Math.min(item.product.stock, item.quantity + 1),
                          )
                        }
                        className="p-1.5 text-gray-600 hover:bg-gray-50"
                      >
                        <HiPlus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeCartItem(item.product._id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <HiOutlineTrash className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Price ({totalItems} items)</span>
                <span>₹{itemsPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>
                  {shippingPrice === 0 ? (
                    <span className="text-green-600">FREE</span>
                  ) : (
                    `₹${shippingPrice}`
                  )}
                </span>
              </div>
              {shippingPrice > 0 && (
                <p className="text-xs text-gray-400">
                  Add ₹{(500 - itemsPrice).toLocaleString()} more for free
                  shipping
                </p>
              )}
              <hr className="border-gray-100" />
              <div className="flex justify-between font-bold text-gray-900 text-base">
                <span>Total</span>
                <span>₹{totalPrice.toLocaleString()}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="block w-full mt-6 py-3 bg-blue-600 text-white text-center font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Proceed to Checkout
            </Link>

            <Link
              to="/products"
              className="block w-full mt-3 py-3 text-blue-600 text-center text-sm font-medium hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
