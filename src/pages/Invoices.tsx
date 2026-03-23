import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchPartnerInvoices,
  uploadInvoice,
  deleteInvoice,
} from "@/lib/authService";
import type { PartnerInvoice } from "@/types/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FileText,
  Loader2,
  Upload,
  Trash2,
  Percent,
  Clock,
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const YEARS = [2024, 2025, 2026];
const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];

export default function Invoices() {
  const { partner } = useAuth();
  const [documents, setDocuments] = useState<PartnerInvoice[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterYear, setFilterYear] = useState<string>("all");
  const [filterPeriod, setFilterPeriod] = useState<string>("all");

  const [selectedYear, setSelectedYear] = useState<string>("2026");
  const [selectedQuarter, setSelectedQuarter] = useState<string>("Q1");

  // Upload state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (partner?.partner_id) {
      fetchDocuments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partner, filterYear, filterPeriod]);

  const fetchDocuments = async () => {
    if (!partner) return;
    setLoading(true);
    try {
      const params: {
        partnerId: string;
        active: boolean;
        year?: number;
        quarter?: string;
      } = {
        partnerId: partner.partner_id,
        active: true,
      };
      if (filterYear !== "all") params.year = parseInt(filterYear);
      if (filterPeriod !== "all") params.quarter = filterPeriod.toUpperCase();

      const response = await fetchPartnerInvoices(params);
      if (response.success) {
        setDocuments(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch documents:", err);
    }
    setLoading(false);
  };
  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner || !uploadFile) return;

    setUploading(true);
    try {
      const response = await uploadInvoice(
        uploadFile,
        selectedYear,
        selectedQuarter,
        partner.partner_id,
      );
      if (response.success) {
        toast({
          title: "Invoice uploaded",
          description: "Your invoice has been submitted for processing.",
        });
        setIsUploadOpen(false);
        setUploadFile(null);
        fetchDocuments();
      }
    } catch (err) {
      const error = err as Error;
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload invoice",
        variant: "destructive",
      });
    }
    setUploading(false);
  };

  const handleDelete = async (id: string) => {
    if (
      !partner ||
      !window.confirm("Are you sure you want to delete this invoice?")
    )
      return;

    try {
      const response = await deleteInvoice(id, partner.partner_id);
      if (response.success) {
        toast({ title: "Invoice deleted" });
        fetchDocuments();
      }
    } catch (err) {
      const error = err as Error;
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const formatDate = (timestamp: number | string | null) => {
    if (!timestamp) return "—";
    return format(new Date(timestamp), "MMM dd, yyyy");
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Invoices</h1>
            <p className="text-muted-foreground mt-1">
              Manage your uploaded invoice documents
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-[100px]">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
              <SelectTrigger className="w-[100px]">
                <SelectValue placeholder="Quarter" />
              </SelectTrigger>
              <SelectContent>
                {QUARTERS.map((q) => (
                  <SelectItem key={q} value={q}>
                    {q}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Upload className="h-4 w-4" />
                  Upload Invoice
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Upload Payout Invoice</DialogTitle>
                  <DialogDescription>
                    Upload your commission invoice for {selectedQuarter}{" "}
                    {selectedYear}.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleUpload} className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoice-file">Select File (PDF)</Label>
                    <Input
                      id="invoice-file"
                      type="file"
                      accept=".pdf"
                      onChange={(e) =>
                        setUploadFile(e.target.files?.[0] || null)
                      }
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Year</Label>
                      <Input value={selectedYear} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label>Quarter</Label>
                      <Input value={selectedQuarter} disabled />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={uploading || !uploadFile}>
                      {uploading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Upload
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Uploaded Invoices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Year:</span>
                  <Select value={filterYear} onValueChange={setFilterYear}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="All Years" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Years</SelectItem>
                      {YEARS.map((y) => (
                        <SelectItem key={y} value={y.toString()}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">Period:</span>
                  <Select value={filterPeriod} onValueChange={setFilterPeriod}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="All Quarters" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Quarters</SelectItem>
                      {QUARTERS.map((q) => (
                        <SelectItem key={q} value={q.toLowerCase()}>
                          {q}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : documents.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-muted rounded-lg">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                <p className="text-muted-foreground">
                  No invoices uploaded yet.
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Upload your first payout invoice using the button above.
                </p>
              </div>
            ) : (
              <div className="rounded-md border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Year / Quarter</TableHead>
                      <TableHead>Filename</TableHead>
                      <TableHead>Upload Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents
                      .filter((doc) => {
                        const yearMatch =
                          filterYear === "all" ||
                          doc.year.toString() === filterYear;
                        const quarterMatch =
                          filterPeriod === "all" ||
                          doc.quarter.toLowerCase() ===
                            filterPeriod.toLowerCase();
                        return yearMatch && quarterMatch;
                      })
                      .map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell className="font-medium text-sm">
                            {doc.year} {doc.quarter}
                          </TableCell>
                          <TableCell className="font-medium text-sm">
                            <a
                              href={doc.invoice_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {doc.invoice_name}
                            </a>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDate(doc.created_at)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(doc.id)}
                                title="Delete"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
