import { useSearchParams, useNavigate } from "react-router-dom";
import { Sidebar } from "../Dashboard/components/Sidebar";
import { Dashboard } from "./components/Dashboard";

export default function App() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const campaignId = searchParams.get("id");

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        {!campaignId ? (
          <div className="p-8">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">No Campaign Selected</h2>
              <p className="text-gray-600 mb-6">
                Please select a campaign from the dashboard to view analytics.
              </p>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <Dashboard campaignId={campaignId} />
        )}
      </div>
    </div>
  );
}
