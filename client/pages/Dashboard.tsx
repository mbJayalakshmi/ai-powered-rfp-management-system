import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RFP } from "@shared/api";
import { Plus, FileText, Users, BarChart3, Zap } from "lucide-react";

export default function Dashboard() {
  const [rfps, setRfps] = useState<RFP[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRFPs();
  }, []);

  const fetchRFPs = async () => {
    try {
      const response = await fetch("/api/rfps");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const responseText = await response.text();
      if (!responseText) {
        setRfps([]);
        return;
      }
      const data = JSON.parse(responseText);
      setRfps(data.rfps || []);
    } catch (error) {
      console.error("Error fetching RFPs:", error);
      setRfps([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadDemoData = async () => {
    try {
      const response = await fetch("/api/demo/load-sample-data", {
        method: "POST",
      });
      if (response.ok) {
        fetchRFPs();
      }
    } catch (error) {
      console.error("Error loading demo data:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-center">
        <p className="text-sm font-medium text-amber-900">
          🎬 Demo Mode Active • No API keys required • All data stored locally
        </p>
      </div>
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">RFP Manager</h1>
          <div className="flex gap-4">
            <Link to="/create-rfp">
              <Button className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                New RFP
              </Button>
            </Link>
            <Link to="/vendors">
              <Button variant="outline" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Vendors
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              RFP Management Dashboard
            </h2>
            <p className="text-gray-600">
              Create, send, and compare vendor proposals
            </p>
          </div>
          {rfps.length === 0 && (
            <Button
              onClick={handleLoadDemoData}
              variant="outline"
              className="gap-2 whitespace-nowrap"
            >
              <Zap className="w-4 h-4" />
              Load Demo Data
            </Button>
          )}
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-12">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Total RFPs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{rfps.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                In Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {rfps.filter((r) => r.updatedAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()).length}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Total Budget
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                $
                {rfps
                  .reduce((sum, r) => sum + r.budget, 0)
                  .toLocaleString()}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600">
                Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">Active</p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Recent RFPs</h3>
          </div>

          {loading ? (
            <div className="px-6 py-8 text-center text-gray-500">
              Loading RFPs...
            </div>
          ) : rfps.length === 0 ? (
            <div className="px-6 py-8 text-center">
              <p className="text-gray-500 mb-4">No RFPs yet</p>
              <Link to="/create-rfp">
                <Button>Create Your First RFP</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {rfps.map((rfp) => (
                <Link
                  key={rfp.id}
                  to={`/rfps/${rfp.id}`}
                  className="block hover:bg-gray-50 transition-colors"
                >
                  <div className="px-6 py-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">
                          {rfp.title}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {rfp.description.substring(0, 100)}...
                        </p>
                        <div className="flex gap-4 mt-2 text-sm text-gray-500">
                          <span>Budget: ${rfp.budget.toLocaleString()}</span>
                          <span>
                            Deadline:{" "}
                            {new Date(rfp.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
