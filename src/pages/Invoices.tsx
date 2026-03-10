import { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Loader2, Upload, FileText, Eye, IndianRupee, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';

interface Invoice {
  id: string;
  invoice_number: string;
  amount: number;
  status: string;
  type: string;
  file_url: string | null;
  notes: string | null;
  created_at: string;
  commission_id: string | null;
}

const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];

function getCurrentQuarter(): string {
  const month = new Date().getMonth();
  if (month < 3) return 'Q1';
  if (month < 6) return 'Q2';
  if (month < 9) return 'Q3';
  return 'Q4';
}

function getCurrentYear(): number {
  return new Date().getFullYear();
}

export default function Invoices() {
  const { partner, user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [pendingTotal, setPendingTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedQuarter, setSelectedQuarter] = useState(getCurrentQuarter());
  const [selectedYear, setSelectedYear] = useState(getCurrentYear());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    invoice_number: '',
    amount: '',
    notes: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // We need to store quarter/year on invoices to filter them.
  // For now, filter by notes containing quarter info or by commission link.
  useEffect(() => {
    if (partner) fetchAll();
  }, [partner, selectedQuarter, selectedYear]);

  const fetchAll = async () => {
    if (!partner) return;
    setLoading(true);

    const [invoicesRes, commissionsRes] = await Promise.all([
      supabase
        .from('invoices')
        .select('*')
        .eq('partner_id', partner.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('commissions')
        .select('amount')
        .eq('partner_id', partner.id)
        .eq('status', 'pending')
        .eq('quarter', selectedQuarter)
        .eq('year', selectedYear),
    ]);

    if (invoicesRes.data) setInvoices(invoicesRes.data as Invoice[]);
    if (commissionsRes.data) {
      const total = commissionsRes.data.reduce((sum, c) => sum + Number(c.amount), 0);
      setPendingTotal(total);
    }
    setLoading(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast({ title: 'File too large', description: 'Maximum file size is 10MB.', variant: 'destructive' });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner || !user || !selectedFile) {
      toast({ title: 'Missing file', description: 'Please select an invoice file to upload.', variant: 'destructive' });
      return;
    }

    setUploading(true);
    const fileExt = selectedFile.name.split('.').pop();
    const filePath = `${user.id}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('invoices')
      .upload(filePath, selectedFile);

    if (uploadError) {
      toast({ title: 'Upload failed', description: uploadError.message, variant: 'destructive' });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from('invoices').getPublicUrl(filePath);

    const { error } = await supabase
      .from('invoices')
      .insert({
        partner_id: partner.id,
        invoice_number: formData.invoice_number,
        amount: parseFloat(formData.amount),
        type: 'uploaded',
        file_url: urlData.publicUrl,
        notes: formData.notes || null,
      });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Invoice uploaded', description: 'Your invoice has been submitted successfully.' });
      resetForm();
      setDialogOpen(false);
      fetchAll();
    }
    setUploading(false);
  };

  const resetForm = () => {
    setFormData({ invoice_number: '', amount: '', notes: '' });
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(amount);

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      pending: 'status-badge-pending',
      approved: 'status-badge-paid',
      rejected: 'status-badge-overdue',
    };
    return <span className={map[status] || 'status-badge-pending'}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
  };

  const handlePreviousQuarter = () => {
    const idx = quarters.indexOf(selectedQuarter);
    if (idx === 0) { setSelectedQuarter('Q4'); setSelectedYear(selectedYear - 1); }
    else setSelectedQuarter(quarters[idx - 1]);
  };

  const handleNextQuarter = () => {
    const idx = quarters.indexOf(selectedQuarter);
    if (idx === 3) { setSelectedQuarter('Q1'); setSelectedYear(selectedYear + 1); }
    else setSelectedQuarter(quarters[idx + 1]);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header with Quarter Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Invoices</h1>
            <p className="text-muted-foreground mt-1">
              Upload invoices against your pending commissions
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Quarter Navigation */}
            <div className="flex items-center gap-2 bg-card rounded-lg border border-border p-1">
              <Button variant="ghost" size="icon" onClick={handlePreviousQuarter}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-1">
                {quarters.map((q) => (
                  <button
                    key={q}
                    onClick={() => setSelectedQuarter(q)}
                    className={selectedQuarter === q ? 'quarter-tab-active' : 'quarter-tab'}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <span className="px-2 font-medium text-foreground">{selectedYear}</span>
              <Button variant="ghost" size="icon" onClick={handleNextQuarter}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button size="lg">
                  <Upload className="h-4 w-4 mr-2" /> Upload Invoice
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Upload Invoice</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpload} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoiceNumber">Invoice Number</Label>
                    <Input
                      id="invoiceNumber"
                      value={formData.invoice_number}
                      onChange={(e) => setFormData(p => ({ ...p, invoice_number: e.target.value }))}
                      placeholder="INV-001"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceAmount">Amount (₹)</Label>
                    <Input
                      id="invoiceAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.amount}
                      onChange={(e) => setFormData(p => ({ ...p, amount: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceFile">Invoice File (PDF/Image, max 10MB)</Label>
                    <Input
                      id="invoiceFile"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="invoiceNotes">Notes (Optional)</Label>
                    <Input
                      id="invoiceNotes"
                      value={formData.notes}
                      onChange={(e) => setFormData(p => ({ ...p, notes: e.target.value }))}
                      placeholder="Any additional notes"
                    />
                  </div>
                  <Button type="submit" disabled={uploading} className="w-full">
                    {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Invoice
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Pending Commission Summary for selected quarter */}
        <Card className="card-elevated border-warning/30 bg-warning/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-warning/10 flex items-center justify-center shrink-0">
                  <AlertCircle className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Commission — {selectedQuarter} {selectedYear}</p>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(pendingTotal)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Invoices</p>
                  <p className="text-2xl font-bold text-foreground">{invoices.length}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                  <FileText className="h-6 w-6 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Approved</p>
                  <p className="text-2xl font-bold text-success">
                    {invoices.filter(i => i.status === 'approved').length}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center">
                  <IndianRupee className="h-6 w-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="card-elevated">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                  <p className="text-2xl font-bold text-warning">
                    {invoices.filter(i => i.status === 'pending').length}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-warning/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-warning" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Invoices Table */}
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle>Submitted Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : invoices.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No invoices uploaded yet.</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Click "Upload Invoice" to submit your first invoice.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="text-right">File</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-mono text-sm">{inv.invoice_number}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(inv.amount)}</TableCell>
                      <TableCell>{getStatusBadge(inv.status)}</TableCell>
                      <TableCell>{format(new Date(inv.created_at), 'MMM dd, yyyy')}</TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                        {inv.notes || '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        {inv.file_url ? (
                          <a href={inv.file_url} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="ghost"><Eye className="h-4 w-4" /></Button>
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
