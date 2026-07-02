import { useState, useEffect } from "react";
import { getAdminDashboardStats } from "../../services/adminApi";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    users: 0,
    revenue: 0,
  });

  useEffect(() => {
    getAdminDashboardStats()
      .then((res) => setStats(res.data.stats))
      .catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Revenue</p>
          <p className="text-2xl font-bold mt-1">
            ₹{stats.revenue.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Orders</p>
          <p className="text-2xl font-bold mt-1">{stats.totalOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Products</p>
          <p className="text-2xl font-bold mt-1">{stats.totalProducts}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Customers</p>
          <p className="text-2xl font-bold mt-1">{stats.users}</p>
        </div>
      </div>
    </div>
  );
}
export default AdminDashboard;
