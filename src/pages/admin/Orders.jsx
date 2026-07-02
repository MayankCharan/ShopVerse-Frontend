import { useState, useEffect } from "react";
import {
  getAdminOrders,
  updateAdminOrderStatus,
} from "../../services/adminApi";
import api from "../../services/api";
import toast from "react-hot-toast";
import { HiOutlineX, HiOutlineChevronRight } from "react-icons/hi";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await getAdminOrders();
      setOrders(data.orders);
    } catch (error) {
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateAdminOrderStatus(id, status);
      toast.success("Status updated successfully");

      // Update local state instantly
      setOrders(
        orders.map((o) => (o._id === id ? { ...o, orderStatus: status } : o)),
      );
      if (selectedOrder?._id === id) {
        setSelectedOrder({ ...selectedOrder, orderStatus: status });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const viewDetails = async (id) => {
    setDetailsLoading(true);
    try {
      const { data } = await api.get(`/order/${id}`);
      setSelectedOrder(data.order);
    } catch (error) {
      toast.error("Failed to load order details");
    } finally {
      setDetailsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-700";
      case "Cancelled":
      case "Returned":
        return "bg-red-100 text-red-700";
      case "Shipped":
      case "Confirmed":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Left: Orders Table */}
      <div
        className={`flex-1 min-w-0 bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col ${selectedOrder ? "hidden lg:flex" : "flex"}`}
      >
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-gray-900">Manage Orders</h1>
          <p className="text-sm text-gray-500 mt-1">
            Click 'View' to see order details and shipping address.
          </p>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.map((o) => (
                <tr
                  key={o._id}
                  className={`cursor-pointer transition-colors ${selectedOrder?._id === o._id ? "bg-blue-50 border-l-4 border-l-blue-600" : "hover:bg-gray-50"}`}
                  onClick={() => viewDetails(o._id)}
                >
                  <td className="px-6 py-4 text-sm font-mono text-blue-600">
                    {o.orderNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {o.user?.name}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900">
                    ₹{o.totalPrice?.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusColor(o.orderStatus)}`}
                    >
                      {o.orderStatus}
                    </span>
                  </td>
                  <td
                    className="px-6 py-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => viewDetails(o._id)}
                        className="text-xs border border-gray-300 px-3 py-1.5 rounded-md hover:bg-gray-100 font-medium"
                      >
                        View
                      </button>
                      <select
                        value={o.orderStatus}
                        onChange={(e) =>
                          handleStatusChange(o._id, e.target.value)
                        }
                        className="text-xs border border-gray-300 rounded-md px-2 py-1.5 focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Processing">Processing</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loading && (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Loading...
          </div>
        )}
        {!loading && orders.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-gray-500 py-20">
            No orders yet.
          </div>
        )}
      </div>

      {/* Right: Details Panel */}
      {selectedOrder && (
        <div className="w-full lg:w-96 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              Order Details
              <HiOutlineChevronRight className="w-4 h-4 text-gray-400" />
            </h2>
            <button
              onClick={() => setSelectedOrder(null)}
              className="text-gray-400 hover:text-gray-600 lg:hidden"
            >
              <HiOutlineX className="w-5 h-5" />
            </button>
          </div>

          {detailsLoading ? (
            <div className="flex-1 flex items-center justify-center text-gray-500 p-10">
              Loading details...
            </div>
          ) : (
            <div className="p-6 overflow-y-auto flex-1 space-y-6 text-sm">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <p className="text-xs text-blue-600 font-medium mb-1">
                  ORDER NUMBER
                </p>
                <p className="font-mono font-bold text-blue-900 text-lg">
                  {selectedOrder.orderNumber}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Paid on: {new Date(selectedOrder.paidAt).toLocaleDateString()}
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3 text-base">
                  Shipping Address
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg space-y-1">
                  <p className="text-gray-800 font-medium">
                    {selectedOrder.shippingInfo?.name ||
                      selectedOrder.user?.name}
                  </p>
                  <p className="text-gray-600">
                    {selectedOrder.shippingInfo?.address}
                  </p>
                  <p className="text-gray-600">
                    {selectedOrder.shippingInfo?.city},{" "}
                    {selectedOrder.shippingInfo?.state} -{" "}
                    {selectedOrder.shippingInfo?.pinCode}
                  </p>
                  <p className="text-gray-600">
                    Phone: {selectedOrder.shippingInfo?.phoneNo}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3 text-base">
                  Items ({selectedOrder.orderItems?.length})
                </h3>
                <div className="space-y-4">
                  {selectedOrder.orderItems?.map((item, i) => (
                    <div
                      key={i}
                      className="flex gap-3 border border-gray-100 p-3 rounded-lg"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 rounded-lg object-cover bg-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 text-sm truncate">
                          {item.name}
                        </p>
                        <p className="text-gray-500 text-xs">
                          Qty: {item.quantity} × ₹{item.price.toLocaleString()}
                        </p>
                      </div>
                      <p className="font-bold text-gray-900 whitespace-nowrap">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-900 mb-3 text-base">
                  Payment Summary
                </h3>
                <div className="space-y-2 text-gray-600">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="text-gray-900">
                      ₹{selectedOrder.itemsPrice?.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span className="text-gray-900">
                      {selectedOrder.shippingPrice === 0 ? (
                        <span className="text-green-600 font-medium">FREE</span>
                      ) : (
                        `₹${selectedOrder.shippingPrice}`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-base text-gray-900 border-t border-gray-200 pt-3 mt-3">
                    <span>Total Paid:</span>
                    <span>₹{selectedOrder.totalPrice?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export default AdminOrders;
