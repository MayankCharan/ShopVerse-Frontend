import { useState, useEffect } from "react";
import {
  getAdminUsers,
  updateAdminUserRole,
  updateSellerRequest,
} from "../../services/adminApi";
import toast from "react-hot-toast";

function AdminUsers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await getAdminUsers();
      setUsers(data.users);
    } catch (error) {
      toast.error("Failed to fetch users");
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await updateAdminUserRole(id, role);
      toast.success("Role updated successfully");
      fetchUsers(); // Refresh to get latest state
    } catch (error) {
      toast.error("Failed to update role");
    }
  };

  const handleSellerAction = async (id, status) => {
    try {
      await updateSellerRequest(id, status);
      toast.success(`Seller request ${status}`);
      fetchUsers(); // Refresh to get latest state
    } catch (error) {
      toast.error("Failed to update request");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Manage Users & Seller Applications
      </h1>
      <div className="bg-white rounded-xl shadow-sm border overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Current Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Seller Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {u.name}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs bg-gray-100 rounded-full capitalize font-medium">
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {u.role === "customer" ? (
                    u.sellerRequest === "none" ? (
                      <span className="text-gray-400">Not Requested</span>
                    ) : u.sellerRequest === "pending" ? (
                      <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-700 rounded-full font-medium">
                        Pending Review
                      </span>
                    ) : u.sellerRequest === "rejected" ? (
                      <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full font-medium">
                        Rejected
                      </span>
                    ) : null
                  ) : (
                    <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full font-medium">
                      Active
                    </span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-2">
                    {/* Admin Quick Role Change */}
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="text-sm border border-gray-200 rounded px-2 py-1.5 w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="customer">Set as Customer</option>
                      <option value="seller">Set as Seller</option>
                    </select>

                    {/* Seller Application Buttons */}
                    {u.role === "customer" && u.sellerRequest === "pending" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSellerAction(u._id, "approved")}
                          className="flex-1 text-xs bg-green-500 text-white px-2 py-1.5 rounded hover:bg-green-600 transition-colors font-medium"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleSellerAction(u._id, "rejected")}
                          className="flex-1 text-xs bg-red-500 text-white px-2 py-1.5 rounded hover:bg-red-600 transition-colors font-medium"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="px-6 py-10 text-center text-gray-500"
                >
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default AdminUsers;
