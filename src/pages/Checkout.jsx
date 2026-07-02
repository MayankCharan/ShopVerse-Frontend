import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../services/api";
import toast from "react-hot-toast";
import { HiOutlineCash, HiOutlineCreditCard } from "react-icons/hi";

function Checkout() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { cart, getCartTotal, clearCart } = useCart();
  const { itemsPrice, shippingPrice, totalPrice, totalItems } = getCartTotal();

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [form, setForm] = useState({
    address: "",
    city: "",
    state: "",
    country: "India",
    pinCode: "",
    phoneNo: "",
  });

  useEffect(() => {
    if (searchParams.get("cancelled") === "true") {
      toast.error("Payment was cancelled. Please try again.");
    }
  }, [searchParams]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Security: Sanitize inputs
    if (name === "pinCode") {
      // Only allow digits, max 6
      setForm({ ...form, [name]: value.replace(/\D/g, "").slice(0, 6) });
    } else if (name === "phoneNo") {
      // Only allow digits, max 10
      setForm({ ...form, [name]: value.replace(/\D/g, "").slice(0, 10) });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const validateForm = () => {
    const { address, city, state, pinCode, phoneNo } = form;

    if (!address.trim()) {
      toast.error("Please enter your address");
      return false;
    }
    if (address.trim().length < 10) {
      toast.error("Please enter a complete address");
      return false;
    }
    if (!city.trim()) {
      toast.error("Please enter your city");
      return false;
    }
    if (!state.trim()) {
      toast.error("Please enter your state");
      return false;
    }
    if (!pinCode || pinCode.length !== 6) {
      toast.error("Pin code must be 6 digits");
      return false;
    }
    if (!phoneNo || phoneNo.length !== 10) {
      toast.error("Phone number must be 10 digits");
      return false;
    }
    if (!phoneNo.match(/^[6-9]/)) {
      toast.error("Please enter a valid Indian phone number");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      if (paymentMethod === "cod") {
        // COD: Create order directly
        await api.post("/order/new", {
          shippingInfo: form,
          paymentInfo: {
            id: "COD_" + Date.now(),
            status: "Cash on Delivery",
          },
          // Note: Backend will recalculate prices from database
          // These are just for reference in the request
        });

        clearCart();
        toast.success("Order placed successfully!");
        navigate("/orders");
      } else {
        // Online: Create Stripe checkout session
        // SECURITY: Don't send prices - backend fetches from database
        const { data } = await api.post("/payment/create-session", {
          shippingInfo: form,
          // itemsPrice, shippingPrice, totalPrice REMOVED -
          // backend calculates these from database to prevent tampering
        });

        if (data.success && data.url) {
          // Redirect to Stripe
          window.location.href = data.url;
        }
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to process order";
      toast.error(msg);
      setLoading(false);
    }
  };

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">🛒</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          Your cart is empty
        </h2>
        <p className="text-gray-500 mb-6">
          Add some products before checking out
        </p>
        <button
          onClick={() => navigate("/products")}
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          Go to Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl border border-gray-100 p-6"
          >
            <h3 className="font-bold text-gray-900 mb-5">Shipping Address</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House no., Street, Area"
                  required
                  rows={3}
                  maxLength={200}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Mumbai"
                  required
                  maxLength={100}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="state"
                  onChange={handleChange}
                  placeholder="Maharashtra"
                  required
                  maxLength={100}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Pin Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  name="pinCode"
                  value={form.pinCode}
                  onChange={handleChange}
                  placeholder="400001"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  name="phoneNo"
                  value={form.phoneNo}
                  onChange={handleChange}
                  placeholder="9876543210"
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mt-8">
              <h3 className="font-bold text-gray-900 mb-4">Payment Method</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                    paymentMethod === "cod"
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      paymentMethod === "cod" ? "bg-blue-600" : "bg-gray-100"
                    }`}
                  >
                    <HiOutlineCash
                      className={`w-5 h-5 ${
                        paymentMethod === "cod" ? "text-white" : "text-gray-500"
                      }`}
                    />
                  </div>
                  <div>
                    <p
                      className={`font-semibold text-sm ${
                        paymentMethod === "cod"
                          ? "text-blue-700"
                          : "text-gray-900"
                      }`}
                    >
                      Cash on Delivery
                    </p>
                    <p className="text-xs text-gray-500">
                      Pay when you receive
                    </p>
                  </div>
                  <div
                    className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      paymentMethod === "cod"
                        ? "border-blue-600"
                        : "border-gray-300"
                    }`}
                  >
                    {paymentMethod === "cod" && (
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("online")}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                    paymentMethod === "online"
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      paymentMethod === "online" ? "bg-blue-600" : "bg-gray-100"
                    }`}
                  >
                    <HiOutlineCreditCard
                      className={`w-5 h-5 ${
                        paymentMethod === "online"
                          ? "text-white"
                          : "text-gray-500"
                      }`}
                    />
                  </div>
                  <div>
                    <p
                      className={`font-semibold text-sm ${
                        paymentMethod === "online"
                          ? "text-blue-700"
                          : "text-gray-900"
                      }`}
                    >
                      Credit / Debit Card
                    </p>
                    <p className="text-xs text-gray-500">
                      Secure payment via Stripe
                    </p>
                  </div>
                  <div
                    className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      paymentMethod === "online"
                        ? "border-blue-600"
                        : "border-gray-300"
                    }`}
                  >
                    {paymentMethod === "online" && (
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                    )}
                  </div>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full py-3.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </>
              ) : paymentMethod === "cod" ? (
                `Place Order (COD) - ₹${totalPrice.toLocaleString()}`
              ) : (
                `Pay ₹${totalPrice.toLocaleString()} with Stripe`
              )}
            </button>
          </form>
        </div>

        <div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {cart.items.map((item) => {
                if (!item.product) return null;
                return (
                  <div key={item.product._id} className="flex gap-3">
                    <img
                      src={item.product.images[0]?.url}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-900 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Qty: {item.quantity} × ₹
                        {item.product.price.toLocaleString()}
                      </p>
                    </div>
                    <p className="text-xs font-medium text-gray-900">
                      ₹{(item.product.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>
            <hr className="border-gray-100 my-4" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Price ({totalItems} items)</span>
                <span>₹{itemsPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>
                  {shippingPrice === 0 ? (
                    <span className="text-green-600 font-medium">FREE</span>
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
              <p className="text-xs text-gray-400 mt-1">
                * Final prices will be confirmed at order placement
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
