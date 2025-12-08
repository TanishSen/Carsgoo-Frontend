import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { parseCarCSV, downloadSampleCSV, type CSVParseResult } from '@/lib/csvParser';
import { Upload, Download, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

interface CSVUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploadComplete?: () => void;
}

export function CSVUploadDialog({
  open,
  onOpenChange,
  onUploadComplete,
}: CSVUploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parseResult, setParseResult] = useState<CSVParseResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [step, setStep] = useState<'select' | 'preview' | 'result'>('select');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setParseResult(null);
    setUploadResult(null);
    setStep('select');

    try {
      const result = await parseCarCSV(selectedFile);
      setParseResult(result);
      setStep('preview');
    } catch (error) {
      console.error('Error parsing CSV:', error);
      alert('Failed to parse CSV file. Please check the format.');
    }
  };

  const handleValidate = async () => {
    if (!parseResult) return;

    setIsUploading(true);
    try {
      const response = await fetch('http://localhost:3000/cars/validate-csv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          parseResult.data.map((car) => ({
            brand: car.brand,
            model: car.model,
            year: car.year,
            category: car.category,
            cityName: car.city,
            pricing: [car.pricing], // Array with single city pricing
            seats: car.seats,
            transmission: car.transmission,
            fuelType: car.fuelType,
            description: car.description,
            features: car.features.join(', '),
          })),
        ),
      });

      const validation = await response.json();
      
      if (validation.errors.length > 0 || validation.duplicates.length > 0) {
        setParseResult({
          ...parseResult,
          errors: [...parseResult.errors, ...validation.errors],
        });
      }
    } catch (error) {
      console.error('Error validating CSV:', error);
      alert('Failed to validate with server. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpload = async () => {
    if (!parseResult || parseResult.errors.length > 0) return;

    setIsUploading(true);
    try {
      const response = await fetch('http://localhost:3000/cars/bulk-upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          parseResult.data.map((car) => ({
            brand: car.brand,
            model: car.model,
            year: car.year,
            category: car.category,
            cityName: car.city,
            pricing: [car.pricing], // Array with single city pricing
            seats: car.seats,
            transmission: car.transmission,
            fuelType: car.fuelType,
            description: car.description,
            features: car.features.join(', '),
          })),
        ),
      });

      const result = await response.json();
      setUploadResult(result);
      setStep('result');
      
      if (result.success > 0 && onUploadComplete) {
        onUploadComplete();
      }
    } catch (error) {
      console.error('Error uploading cars:', error);
      alert('Failed to upload cars. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setParseResult(null);
    setUploadResult(null);
    setStep('select');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>Bulk Upload Cars from CSV</DialogTitle>
          <DialogDescription>
            Upload a CSV file to add multiple cars at once. Download the sample CSV
            to see the required format.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {step === 'select' && (
            <>
              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={downloadSampleCSV}
                  className="gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Sample CSV
                </Button>

                <div className="flex-1">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-slate-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-md file:border-0
                      file:text-sm file:font-semibold
                      file:bg-blue-50 file:text-blue-700
                      hover:file:bg-blue-100"
                  />
                </div>
              </div>

              {file && !parseResult && (
                <div className="text-sm text-gray-600">
                  Parsing {file.name}...
                </div>
              )}
            </>
          )}

          {step === 'preview' && parseResult && (
            <>
              {parseResult.errors.length > 0 && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Validation Errors ({parseResult.errors.length})</AlertTitle>
                  <AlertDescription>
                    <div className="mt-2 max-h-40 overflow-auto">
                      <ul className="list-disc list-inside space-y-1">
                        {parseResult.errors.slice(0, 10).map((error, i) => (
                          <li key={i} className="text-sm">
                            Row {error.row}, {error.field}: {error.message}
                          </li>
                        ))}
                        {parseResult.errors.length > 10 && (
                          <li className="text-sm font-semibold">
                            ... and {parseResult.errors.length - 10} more errors
                          </li>
                        )}
                      </ul>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {parseResult.duplicates.length > 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Duplicate Cars ({parseResult.duplicates.length})</AlertTitle>
                  <AlertDescription>
                    <div className="mt-2 max-h-24 overflow-auto">
                      <ul className="list-disc list-inside space-y-1">
                        {parseResult.duplicates.slice(0, 5).map((dup, i) => (
                          <li key={i} className="text-sm">
                            {dup.brand} {dup.model} {dup.year}
                          </li>
                        ))}
                        {parseResult.duplicates.length > 5 && (
                          <li className="text-sm font-semibold">
                            ... and {parseResult.duplicates.length - 5} more
                          </li>
                        )}
                      </ul>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {parseResult.errors.length === 0 && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertTitle>Ready to Upload</AlertTitle>
                  <AlertDescription>
                    {parseResult.data.length} cars are ready to be uploaded.
                  </AlertDescription>
                </Alert>
              )}

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Brand</TableHead>
                      <TableHead>Model</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Daily Price</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parseResult.data.slice(0, 10).map((car, index) => (
                      <TableRow key={index}>
                        <TableCell>{car.brand}</TableCell>
                        <TableCell>{car.model}</TableCell>
                        <TableCell>{car.year}</TableCell>
                        <TableCell>{car.category}</TableCell>
                        <TableCell>{car.city}</TableCell>
                        <TableCell>₹{car.pricing.local?.baseFare || 'N/A'}</TableCell>
                        <TableCell>{car.status}</TableCell>
                      </TableRow>
                    ))}
                    {parseResult.data.length > 10 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-sm text-gray-500">
                          ... and {parseResult.data.length - 10} more cars
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </>
          )}

          {step === 'result' && uploadResult && (
            <>
              <Alert>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertTitle>Upload Complete</AlertTitle>
                <AlertDescription>
                  <div className="mt-2 space-y-1">
                    <p>✓ {uploadResult.created} cars created</p>
                    <p>↻ {uploadResult.updated} cars updated</p>
                    {uploadResult.failed > 0 && (
                      <p className="text-red-600">✗ {uploadResult.failed} cars failed</p>
                    )}
                  </div>
                </AlertDescription>
              </Alert>

              {uploadResult.errors.length > 0 && (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertTitle>Upload Errors ({uploadResult.errors.length})</AlertTitle>
                  <AlertDescription>
                    <div className="mt-2 max-h-40 overflow-auto">
                      <ul className="list-disc list-inside space-y-1">
                        {uploadResult.errors.map((error: any, i: number) => (
                          <li key={i} className="text-sm">
                            Row {error.row}: {error.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          {step === 'preview' && (
            <>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                onClick={handleValidate}
                disabled={isUploading || parseResult?.data.length === 0}
                variant="outline"
              >
                {isUploading ? 'Validating...' : 'Validate with Server'}
              </Button>
              <Button
                onClick={handleUpload}
                disabled={
                  isUploading ||
                  !parseResult ||
                  parseResult.errors.length > 0 ||
                  parseResult.data.length === 0
                }
              >
                {isUploading ? 'Uploading...' : `Upload ${parseResult?.data.length || 0} Cars`}
              </Button>
            </>
          )}
          {step === 'result' && (
            <Button onClick={handleClose}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
