import { useState, useEffect } from "react";
import { getSellerDashboardStats } from "../../services/adminApi";

function SellerDashboard() {
  const [stats, setStats] = useState({ totalProducts: 0, totalOrders: 0 });

  useEffect(() => {
    getSellerDashboardStats()
      .then((res) => setStats(res.data.stats))
      .catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Seller Dashboard</h1>
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">My Products</p>
          <p className="text-2xl font-bold mt-1">{stats.totalProducts}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Orders</p>
          <p className="text-2xl font-bold mt-1">{stats.totalOrders}</p>
        </div>
      </div>
    </div>
  );
}
export default SellerDashboard;
