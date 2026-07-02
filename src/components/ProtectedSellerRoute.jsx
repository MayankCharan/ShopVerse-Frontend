import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

function ProtectedSellerRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;

  if (!user || user.role !== "seller") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedSellerRoute;
