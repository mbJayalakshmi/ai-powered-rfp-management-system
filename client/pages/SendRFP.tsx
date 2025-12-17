import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RFP, Vendor } from "@shared/api";
import { ArrowLeft, Loader2, CheckCircle } from "lucide-react";

export default function SendRFP() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [rfp, setRfp] = useState<RFP | null>(null);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [rfpRes, vendorsRes] = await Promise.all([
        fetch(`/api/rfps/${id}`),
        fetch("/api/vendors"),
      ]);

      if (rfpRes.ok) {
        const rfpData = await rfpRes.json();
        setRfp(rfpData.rfp);
      }

      if (vendorsRes.ok) {
        const vendorsData = await vendorsRes.json();
        setVendors(vendorsData.vendors || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!id || selectedVendors.length === 0) return;

    setSending(true);
    try {
      const response = await fetch("/api/rfps/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rfpId: id,
          vendorIds: selectedVendors,
        }),
      });

      if (!response.ok) throw new Error("Failed to send RFP");

      setSent(true);
      setTimeout(() => {
        navigate(`/rfps/${id}`);
      }, 2000);
    } catch (error) {
      console.error("Error sending RFP:", error);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!rfp) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <Link to="/" className="flex items-center gap-2 text-indigo-600 font-semibold">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>
        </nav>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-gray-600">RFP not found</p>
        </div>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-8 pb-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              RFP Sent Successfully!
            </h2>
            <p className="text-gray-600">
              Your RFP has been sent to {selectedVendors.length} vendor
              {selectedVendors.length !== 1 ? "s" : ""}
            </p>
            <p className="text-sm text-gray-500 mt-4">Redirecting...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link to="/" className="flex items-center gap-2 text-indigo-600 font-semibold">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Send RFP to Vendors</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-gray-900">{rfp.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {rfp.description.substring(0, 150)}...
                  </p>
                </div>

                <h3 className="font-semibold text-gray-900 mb-4">
                  Select Vendors ({selectedVendors.length} selected)
                </h3>

                {vendors.length === 0 ? (
                  <div className="py-8 text-center text-gray-500">
                    <p className="mb-4">No vendors available</p>
                    <Link to="/vendors">
                      <Button>Add Vendors First</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {vendors.map((vendor) => (
                      <label
                        key={vendor.id}
                        className="flex items-center p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                      >
                        <Checkbox
                          checked={selectedVendors.includes(vendor.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedVendors([
                                ...selectedVendors,
                                vendor.id,
                              ]);
                            } else {
                              setSelectedVendors(
                                selectedVendors.filter((id) => id !== vendor.id)
                              );
                            }
                          }}
                        />
                        <div className="ml-4 flex-1">
                          <p className="font-medium text-gray-900">
                            {vendor.name}
                          </p>
                          <p className="text-sm text-gray-600">{vendor.email}</p>
                          {vendor.company && (
                            <p className="text-xs text-gray-500">
                              {vendor.company}
                            </p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>RFP Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Budget</p>
                  <p className="text-lg font-bold text-gray-900">
                    ${rfp.budget.toLocaleString()} {rfp.currency}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Delivery</p>
                  <p className="text-lg font-bold text-gray-900">
                    {rfp.deliveryTimeframe}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Recipients
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedVendors.length}
                  </p>
                </div>
                <Button
                  onClick={handleSend}
                  disabled={
                    sending || selectedVendors.length === 0
                  }
                  className="w-full gap-2"
                >
                  {sending && <Loader2 className="w-4 h-4 animate-spin" />}
                  {sending ? "Sending..." : "Send RFP"}
                </Button>
                <Link to={`/rfps/${id}`} className="block">
                  <Button variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
