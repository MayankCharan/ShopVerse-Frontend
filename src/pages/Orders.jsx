import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Loader from "./Loader";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await api.get("/orders/me");
      setOrders(data.orders);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Processing":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      case "Shipped":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Delivered":
        return "bg-green-50 text-green-700 border-green-200";
      case "Cancelled":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) return <Loader />;

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">📦</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
        <p className="text-gray-500 mb-6">You haven't placed any orders yet</p>
        <Link
          to="/products"
          className="inline-flex px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="bg-white rounded-xl border border-gray-100 overflow-hidden"
          >
            {/* Order Header */}
            <div className="bg-gray-50 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Order ID:</span>{" "}
                  <span className="font-medium text-gray-900">
                    #{order._id.slice(-8).toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Date:</span>{" "}
                  <span className="text-gray-900">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Total:</span>{" "}
                  <span className="font-bold text-gray-900">
                    ₹{order.totalPrice.toLocaleString()}
                  </span>
                </div>
              </div>
              <span
                className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(
                  order.orderStatus,
                )}`}
              >
                {order.orderStatus}
              </span>
            </div>

            {/* Order Items */}
            <div className="p-6">
              <div className="space-y-3">
                {order.orderItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Qty: {item.quantity} × ₹{item.price.toLocaleString()}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-gray-900">
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>

              {/* Order Details */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <details className="group">
                  <summary className="text-sm text-blue-600 font-medium cursor-pointer hover:underline">
                    View Order Details
                  </summary>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 mb-1">Shipping Address</p>
                      <p className="text-gray-900">
                        {order.shippingInfo.address}, {order.shippingInfo.city},{" "}
                        {order.shippingInfo.state} -{" "}
                        {order.shippingInfo.pinCode}
                      </p>
                      <p className="text-gray-500 mt-1">
                        Phone: {order.shippingInfo.phoneNo}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Payment Info</p>
                      <p className="text-gray-900">
                        Status:{" "}
                        <span className="text-green-600 font-medium">
                          {order.paymentInfo.status}
                        </span>
                      </p>
                      {order.paymentInfo.id && (
                        <p className="text-gray-500 text-xs mt-1">
                          ID: {order.paymentInfo.id}
                        </p>
                      )}
                      <p className="text-gray-500 mt-2">
                        Items Price: ₹{order.itemsPrice.toLocaleString()}
                      </p>
                      <p className="text-gray-500">
                        Shipping: ₹{order.shippingPrice.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Orders;
