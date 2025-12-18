"use client";

import { useAuth } from "@/contexts/AuthContext";

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Dashboard
          </h1>
          <div className="space-y-4">
            <p className="text-gray-600 dark:text-gray-300">
              Welcome, {user?.firstName} {user?.lastName}!
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Email: {user?.email}
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Email Verified: {user?.emailVerified ? "Yes" : "No"}
            </p>
            <div className="pt-4">
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
