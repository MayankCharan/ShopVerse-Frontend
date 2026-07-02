import { useState, useEffect } from "react";
import {
  getSellerOrders,
  updateSellerOrderStatus,
} from "../../services/adminApi";
import api from "../../services/api";
import toast from "react-hot-toast";
import { HiOutlineX, HiOutlineChevronRight } from "react-icons/hi";

function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    getSellerOrders()
      .then((res) => setOrders(res.data.orders))
      .catch(() => {
        toast.error("Failed to fetch orders");
        setLoading(false);
      });
  }, []);

  const handleStatus = async (id, status) => {
    try {
      await updateSellerOrderStatus(id, status);
      toast.success(`Order marked as ${status}`);
      setOrders(
        orders.map((o) => (o._id === id ? { ...o, orderStatus: status } : o)),
      );
      if (selectedOrder?._id === id)
        setSelectedOrder({ ...selectedOrder, orderStatus: status });
    } catch (error) {
      toast.error("Failed to update");
    }
  };

  const viewDetails = async (id) => {
    setDetailsLoading(true);
    try {
      const { data } = await api.get(`/order/${id}`);
      setSelectedOrder(data.order);
    } catch (error) {
      toast.error("Failed to load details");
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      <div
        className={`flex-1 min-w-0 bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col ${selectedOrder ? "hidden lg:flex" : "flex"}`}
      >
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
          <p className="text-sm text-gray-500 mt-1">
            Orders containing your products.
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
                  Action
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
                      className={`px-2 py-1 text-xs rounded-full font-medium ${o.orderStatus === "Delivered" ? "bg-green-100 text-green-700" : o.orderStatus === "Cancelled" ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}
                    >
                      {o.orderStatus}
                    </span>
                  </td>
                  <td
                    className="px-6 py-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => viewDetails(o._id)}
                        className="text-xs border border-gray-300 px-3 py-1.5 rounded-md hover:bg-gray-100 font-medium w-full"
                      >
                        View
                      </button>

                      {o.orderStatus === "Processing" && (
                        <button
                          onClick={() => handleStatus(o._id, "Shipped")}
                          className="text-xs bg-blue-500 text-white px-3 py-1.5 rounded-md hover:bg-blue-600 font-medium w-full"
                        >
                          Mark Shipped
                        </button>
                      )}
                      {o.orderStatus === "Shipped" && (
                        <button
                          onClick={() => handleStatus(o._id, "Delivered")}
                          className="text-xs bg-green-500 text-white px-3 py-1.5 rounded-md hover:bg-green-600 font-medium w-full"
                        >
                          Mark Delivered
                        </button>
                      )}
                      {o.orderStatus !== "Processing" &&
                        o.orderStatus !== "Shipped" && (
                          <span className="text-xs text-gray-400 text-center w-full">
                            -
                          </span>
                        )}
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
            No orders for your products yet.
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="w-full lg:w-96 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              Order Details{" "}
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
              Loading...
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
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 text-base">
                  Shipping Address
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg space-y-1 text-gray-600">
                  <p className="font-medium text-gray-800">
                    {selectedOrder.shippingInfo?.address}
                  </p>
                  <p>
                    {selectedOrder.shippingInfo?.city},{" "}
                    {selectedOrder.shippingInfo?.state} -{" "}
                    {selectedOrder.shippingInfo?.pinCode}
                  </p>
                  <p>Phone: {selectedOrder.shippingInfo?.phoneNo}</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 text-base">
                  Items
                </h3>
                <div className="space-y-4">
                  {selectedOrder.orderItems?.map((item, i) => (
                    <div
                      key={i}
                      className="flex gap-3 border border-gray-100 p-3 rounded-lg"
                    >
                      <img
                        src={item.image}
                        alt=""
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
              <div className="border-t border-gray-200 pt-4 space-y-2 text-gray-600">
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
                  <span>Total:</span>
                  <span>₹{selectedOrder.totalPrice?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
export default SellerOrders;
