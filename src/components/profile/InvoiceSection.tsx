import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Loader2, Upload, FileText, Plus, Download, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface Commission {
  id: string;
  invoice_number: string;
  amount: number;
  invoiced_value: number;
  quarter: string;
  year: number;
  accounts?: { brand_name: string };
}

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

export function InvoiceSection() {
  const { partner, user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    invoice_number: '',
    amount: '',
    commission_id: '',
    notes: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (partner) {
      fetchInvoices();
      fetchPendingCommissions();
    }
  }, [partner]);

  const fetchInvoices = async () => {
    if (!partner) return;
    const { data } = await supabase
      .from('invoices')
      .select('*')
      .eq('partner_id', partner.id)
      .order('created_at', { ascending: false });
    if (data) setInvoices(data as Invoice[]);
    setLoading(false);
  };

  const fetchPendingCommissions = async () => {
    if (!partner) return;
    const { data } = await supabase
      .from('commissions')
      .select('id, invoice_number, amount, invoiced_value, quarter, year, accounts(brand_name)')
      .eq('partner_id', partner.id)
      .eq('status', 'pending');
    if (data) setCommissions(data as unknown as Commission[]);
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

  const handleUploadInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partner || !user) return;

    setUploading(true);
    let fileUrl: string | null = null;

    if (selectedFile) {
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
      fileUrl = urlData.publicUrl;
    }

    const { error } = await supabase
      .from('invoices')
      .insert({
        partner_id: partner.id,
        invoice_number: formData.invoice_number,
        amount: parseFloat(formData.amount),
        commission_id: formData.commission_id || null,
        type: 'uploaded',
        file_url: fileUrl,
        notes: formData.notes || null,
      });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Invoice uploaded', description: 'Your invoice has been submitted successfully.' });
      setFormData({ invoice_number: '', amount: '', commission_id: '', notes: '' });
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setDialogOpen(false);
      fetchInvoices();
    }
    setUploading(false);
  };

  const handleGenerateInvoice = async (commission: Commission) => {
    if (!partner) return;

    const { error } = await supabase
      .from('invoices')
      .insert({
        partner_id: partner.id,
        invoice_number: `INV-${commission.quarter}-${commission.year}-${Date.now().toString(36).toUpperCase()}`,
        amount: commission.amount,
        commission_id: commission.id,
        type: 'generated',
        notes: `Auto-generated for ${commission.quarter} ${commission.year} - ${commission.accounts?.brand_name || 'N/A'}`,
      });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Invoice generated', description: `Invoice created for ${commission.quarter} ${commission.year} commission.` });
      fetchInvoices();
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(amount);

  const getStatusBadge = (status: string) => {
    const classes: Record<string, string> = {
      pending: 'status-badge-pending',
      approved: 'status-badge-paid',
      rejected: 'status-badge-overdue',
    };
    return <span className={classes[status] || 'status-badge-pending'}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Generate from Commissions */}
      {commissions.length > 0 && (
        <Card className="card-elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Generate Invoice from Pending Commissions
            </CardTitle>
            <CardDescription>
              Auto-generate invoices based on your pending commission records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quarter</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead className="text-right">Commission Amount</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commissions.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.quarter} {c.year}</TableCell>
                    <TableCell>{c.accounts?.brand_name || '-'}</TableCell>
                    <TableCell className="text-right font-medium text-primary">
                      {formatCurrency(Number(c.amount))}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => handleGenerateInvoice(c)}>
                        <Plus className="h-4 w-4 mr-1" /> Generate
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Upload Invoice */}
      <Card className="card-elevated">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Invoices
              </CardTitle>
              <CardDescription>Upload invoices or generate them from your commissions</CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Upload className="h-4 w-4 mr-2" /> Upload Invoice
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Upload Invoice</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUploadInvoice} className="space-y-4 pt-4">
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
                  {commissions.length > 0 && (
                    <div className="space-y-2">
                      <Label>Link to Commission (Optional)</Label>
                      <Select
                        value={formData.commission_id}
                        onValueChange={(v) => setFormData(p => ({ ...p, commission_id: v }))}
                      >
                        <SelectTrigger><SelectValue placeholder="Select commission" /></SelectTrigger>
                        <SelectContent>
                          {commissions.map(c => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.quarter} {c.year} - {c.accounts?.brand_name} - {formatCurrency(c.amount)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="invoiceFile">Invoice File (PDF, max 10MB)</Label>
                    <Input
                      id="invoiceFile"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      ref={fileInputRef}
                      onChange={handleFileChange}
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
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : invoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No invoices yet. Upload or generate one above.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">File</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono text-sm">{inv.invoice_number}</TableCell>
                    <TableCell>
                      <span className={inv.type === 'generated' ? 'status-badge-live' : 'status-badge-pending'}>
                        {inv.type === 'generated' ? 'Generated' : 'Uploaded'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(inv.amount)}</TableCell>
                    <TableCell>{getStatusBadge(inv.status)}</TableCell>
                    <TableCell>{format(new Date(inv.created_at), 'MMM dd, yyyy')}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                      {inv.notes || '-'}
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
  );
}
