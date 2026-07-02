import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import Loader from "../components/Loader";

function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [status, setStatus] = useState("processing"); // processing, success, error
  const [order, setOrder] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    const createOrder = async () => {
      if (!sessionId) {
        setStatus("error");
        setErrorMessage("No payment session found.");
        return;
      }

      try {
        // Call backend to create order from Stripe session
        // Backend verifies payment with Stripe and calculates prices from DB
        const { data } = await api.post("/payment/create-order", {
          session_id: sessionId,
        });

        if (data.success) {
          setOrder(data.order);
          clearCart();
          setStatus("success");
        } else {
          setStatus("error");
          setErrorMessage("Failed to create order.");
        }
      } catch (error) {
        const msg = error.response?.data?.message;

        if (msg?.includes("already exists")) {
          // Order was already created (idempotency) - try to find it
          setStatus("success");
          setOrder(error.response?.data?.order || null);
        } else {
          setStatus("error");
          setErrorMessage(
            msg || "Failed to process payment. Please contact support.",
          );
        }
      }
    };

    createOrder();
  }, [sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (status === "processing") {
    return <Loader />;
  }

  if (status === "error") {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">❌</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Payment Processing Failed
        </h1>
        <p className="text-gray-500 mb-6">{errorMessage}</p>
        <p className="text-sm text-gray-400 mb-6">
          If you were charged, please contact support with your email.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/orders"
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            View My Orders
          </Link>
          <Link
            to="/products"
            className="px-6 py-3 border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-3xl">✅</span>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Order Placed Successfully!
      </h1>
      <p className="text-gray-500 mb-6">
        Thank you for your purchase. Your order has been confirmed.
      </p>

      {order && (
        <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Order Number</span>
            <span className="font-medium text-gray-900">
              {order.orderNumber || order._id?.slice(-8).toUpperCase()}
            </span>
          </div>
          <div className="flex justify-between text-sm mt-2">
            <span className="text-gray-500">Amount Paid</span>
            <span className="font-bold text-gray-900">
              ₹{order.totalPrice?.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm mt-2">
            <span className="text-gray-500">Status</span>
            <span className="text-green-600 font-medium">
              {order.orderStatus}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          to="/orders"
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          View My Orders
        </Link>
        <Link
          to="/products"
          className="px-6 py-3 border border-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;
