import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RFP, Proposal } from "@shared/api";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface ComparisonData {
  summary: string;
  scores: Record<string, number>;
  recommendation: string;
}

export default function RFPDetails() {
  const { id } = useParams<{ id: string }>();
  const [rfp, setRfp] = useState<RFP | null>(null);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [comparison, setComparison] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [submittingProposal, setSubmittingProposal] = useState(false);
  const [proposalForm, setProposalForm] = useState({
    vendorName: "",
    vendorEmail: "",
    content: "",
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [rfpRes, proposalsRes, comparisonRes] = await Promise.all([
        fetch(`/api/rfps/${id}`),
        fetch(`/api/proposals?rfpId=${id}`),
        fetch(`/api/rfps/${id}/compare`),
      ]);

      if (rfpRes.ok) {
        const rfpData = await rfpRes.json();
        setRfp(rfpData.rfp);
      }

      if (proposalsRes.ok) {
        const proposalsData = await proposalsRes.json();
        setProposals(proposalsData.proposals || []);
      }

      if (comparisonRes.ok) {
        const comparisonData = await comparisonRes.json();
        setComparison(comparisonData.comparison);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setSubmittingProposal(true);
    try {
      const response = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rfpId: id,
          vendorName: proposalForm.vendorName,
          vendorEmail: proposalForm.vendorEmail,
          content: proposalForm.content,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      const responseText = await response.text();
      if (!responseText) {
        throw new Error("Empty response from server");
      }

      const data = JSON.parse(responseText);
      setProposals([data.proposal, ...proposals]);
      setProposalForm({ vendorName: "", vendorEmail: "", content: "" });
      setShowProposalForm(false);

      // Refresh comparison
      setTimeout(() => {
        fetchData();
      }, 1000);
    } catch (error) {
      console.error("Error submitting proposal:", error);
      alert(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setSubmittingProposal(false);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-indigo-600 font-semibold">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <div className="flex gap-4">
            <Link to={`/rfps/${id}/send`}>
              <Button variant="outline" className="gap-2">
                Send to Vendors
              </Button>
            </Link>
            <Button onClick={() => setShowProposalForm(true)} className="gap-2">
              <Send className="w-4 h-4" />
              Add Proposal
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="proposals">
              Proposals ({proposals.length})
            </TabsTrigger>
            <TabsTrigger value="comparison">Comparison</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-t-lg">
                <CardTitle>{rfp.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Description
                        </label>
                        <p className="mt-2 text-gray-900">{rfp.description}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Budget
                        </label>
                        <p className="mt-2 text-2xl font-bold text-indigo-600">
                          ${rfp.budget.toLocaleString()} {rfp.currency}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Delivery Timeframe
                        </label>
                        <p className="mt-2 text-gray-900">{rfp.deliveryTimeframe}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Payment Terms
                        </label>
                        <p className="mt-2 text-gray-900">{rfp.paymentTerms}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Warranty Terms
                        </label>
                        <p className="mt-2 text-gray-900">{rfp.warrantyTerms}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Requirements
                        </label>
                        <ul className="space-y-2">
                          {Object.entries(rfp.requirements).map(([key, value]) => (
                            <li key={key} className="text-sm text-gray-700">
                              <strong>{key}:</strong> {String(value)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="proposals" className="space-y-6">
            {proposals.length === 0 ? (
              <Card>
                <CardContent className="pt-12 pb-12 text-center">
                  <p className="text-gray-500 mb-4">No proposals yet</p>
                  <Button onClick={() => setShowProposalForm(true)}>
                    Add First Proposal
                  </Button>
                </CardContent>
              </Card>
            ) : (
              proposals.map((proposal) => (
                <Card key={proposal.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{proposal.vendorName}</CardTitle>
                        <p className="text-sm text-gray-600">
                          {proposal.vendorEmail}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(proposal.receivedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Raw Response
                      </label>
                      <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded">
                        {proposal.rawResponse}
                      </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      {proposal.parsedData.price && (
                        <div className="bg-blue-50 p-4 rounded">
                          <p className="text-sm font-medium text-gray-700">Price</p>
                          <p className="text-xl font-bold text-indigo-600 mt-1">
                            ${proposal.parsedData.price.toLocaleString()}
                            {proposal.parsedData.currency && (
                              <span className="text-sm"> {proposal.parsedData.currency}</span>
                            )}
                          </p>
                        </div>
                      )}
                      {proposal.parsedData.complianceScore && (
                        <div className="bg-green-50 p-4 rounded">
                          <p className="text-sm font-medium text-gray-700">
                            Compliance Score
                          </p>
                          <p className="text-xl font-bold text-green-600 mt-1">
                            {proposal.parsedData.complianceScore}/100
                          </p>
                        </div>
                      )}
                      {proposal.parsedData.completenessScore && (
                        <div className="bg-purple-50 p-4 rounded">
                          <p className="text-sm font-medium text-gray-700">
                            Completeness Score
                          </p>
                          <p className="text-xl font-bold text-purple-600 mt-1">
                            {proposal.parsedData.completenessScore}/100
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 pt-4">
                      {proposal.parsedData.paymentTerms && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Payment Terms
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {proposal.parsedData.paymentTerms}
                          </p>
                        </div>
                      )}
                      {proposal.parsedData.deliveryTimeline && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            Delivery Timeline
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {proposal.parsedData.deliveryTimeline}
                          </p>
                        </div>
                      )}
                    </div>

                    {proposal.parsedData.summary && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          Summary
                        </p>
                        <p className="text-sm text-gray-700">
                          {proposal.parsedData.summary}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="comparison" className="space-y-6">
            {!comparison || proposals.length < 2 ? (
              <Card>
                <CardContent className="pt-12 pb-12 text-center">
                  <p className="text-gray-500 mb-4">
                    {proposals.length < 2
                      ? "Need at least 2 proposals to compare"
                      : "No comparison data available"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{comparison.summary}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Vendor Scores</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {Object.entries(comparison.scores).map(([vendor, score]) => (
                        <div key={vendor}>
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium text-gray-900">{vendor}</p>
                            <p className="text-lg font-bold text-indigo-600">
                              {score}/100
                            </p>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div
                              className="bg-indigo-600 h-3 rounded-full"
                              style={{ width: `${score}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recommendation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">{comparison.recommendation}</p>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={showProposalForm} onOpenChange={setShowProposalForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Vendor Proposal</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitProposal} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Vendor Name *
              </label>
              <input
                type="text"
                required
                value={proposalForm.vendorName}
                onChange={(e) =>
                  setProposalForm({
                    ...proposalForm,
                    vendorName: e.target.value,
                  })
                }
                placeholder="Vendor name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Vendor Email *
              </label>
              <input
                type="email"
                required
                value={proposalForm.vendorEmail}
                onChange={(e) =>
                  setProposalForm({
                    ...proposalForm,
                    vendorEmail: e.target.value,
                  })
                }
                placeholder="vendor@example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Proposal Content *
              </label>
              <Textarea
                required
                value={proposalForm.content}
                onChange={(e) =>
                  setProposalForm({
                    ...proposalForm,
                    content: e.target.value,
                  })
                }
                placeholder="Enter vendor proposal details..."
                className="h-32"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowProposalForm(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submittingProposal}
                className="gap-2"
              >
                {submittingProposal && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                Submit Proposal
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
