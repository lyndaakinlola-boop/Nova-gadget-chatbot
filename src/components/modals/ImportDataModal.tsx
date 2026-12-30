import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useBusiness } from '../../context/BusinessContext';
import {
  downloadSampleInventoryTemplate,
  downloadSampleSalesTemplate,
} from '../../services/exports/exportService';
import {
  INVENTORY_REQUIRED_COLUMNS,
  parseImportFile,
  SALES_REQUIRED_COLUMNS,
  validateInventoryImportRows,
  validateSalesImportRows,
  type ImportType,
  type ParsedFileResult,
} from '../../services/imports/importService';
import { formatCurrency } from '../../utils/formatters';

interface ImportDataModalProps {
  open: boolean;
  onClose: () => void;
  defaultType?: ImportType | null;
}

export const ImportDataModal: React.FC<ImportDataModalProps> = ({
  open,
  onClose,
  defaultType = null,
}) => {
  const {
    sales,
    products,
    customers,
    staff,
    suppliers,
    importSalesRows,
    importInventoryRows,
    addToast,
  } = useBusiness();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importType, setImportType] = useState<ImportType | null>(defaultType);
  const [parsed, setParsed] = useState<ParsedFileResult | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [parseError, setParseError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const resetWorkflow = () => {
    setParsed(null);
    setMapping({});
    setParseError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    resetWorkflow();
    setImportType(defaultType);
    onClose();
  };

  const startFilePick = (type: ImportType) => {
    setImportType(type);
    resetWorkflow();
    setTimeout(() => fileInputRef.current?.click(), 50);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !importType) return;
    setParseError(null);
    try {
      const result = await parseImportFile(file);
      if (result.rows.length === 0) {
        setParseError('The uploaded file has no data rows.');
        return;
      }
      // Build auto-mapping by matching header names case-insensitively
      const expectedCols =
        importType === 'Sales'
          ? [
              ...SALES_REQUIRED_COLUMNS,
              'Product Name',
              'Discount',
              'Customer Name',
              'Staff Name',
              'Payment Method',
              'Status',
            ]
          : [
              ...INVENTORY_REQUIRED_COLUMNS,
              'Description',
              'Supplier Name',
            ];
      const autoMap: Record<string, string> = {};
      for (const col of expectedCols) {
        const match = result.headers.find(
          (h) => h.trim().toLowerCase() === col.toLowerCase()
        );
        if (match) autoMap[col] = match;
      }
      setMapping(autoMap);
      setParsed(result);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Unable to parse file.');
    }
  };

  const validatedSales = useMemo(() => {
    if (!parsed || importType !== 'Sales') return [];
    return validateSalesImportRows(parsed.rows, mapping, sales, products, customers, staff);
  }, [parsed, importType, mapping, sales, products, customers, staff]);

  const validatedInventory = useMemo(() => {
    if (!parsed || importType !== 'Inventory') return [];
    return validateInventoryImportRows(parsed.rows, mapping, products, suppliers);
  }, [parsed, importType, mapping, products, suppliers]);

  const activeRows = importType === 'Sales' ? validatedSales : validatedInventory;
  const validCount = activeRows.filter((r) => r.errors.length === 0).length;
  const errorCount = activeRows.length - validCount;

  const handleConfirmImport = async () => {
    if (!parsed || !importType || validCount === 0) return;
    setImporting(true);
    try {
      const count =
        importType === 'Sales'
          ? await importSalesRows(parsed.filename, validatedSales)
          : await importInventoryRows(parsed.filename, validatedInventory);
      addToast({
        type: 'success',
        title: `${importType} import completed`,
        description: `Successfully imported ${count} valid ${importType.toLowerCase()} record(s) from ${parsed.filename}.`,
      });
      handleClose();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Import failed',
        description: err instanceof Error ? err.message : 'An unexpected error occurred.',
      });
    } finally {
      setImporting(false);
    }
  };

  const requiredCols =
    importType === 'Sales' ? SALES_REQUIRED_COLUMNS : INVENTORY_REQUIRED_COLUMNS;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Import Data"
      subtitle="Bring your existing business records into the demo using the supported spreadsheet formats."
      size="xl"
      footer={
        parsed ? (
          <>
            <button
              type="button"
              onClick={resetWorkflow}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]"
            >
              Choose Different File
            </button>
            <button
              type="button"
              onClick={handleConfirmImport}
              disabled={importing || validCount === 0}
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245] disabled:opacity-50"
            >
              {importing ? 'Importing...' : `Confirm Import (${validCount} Valid Rows)`}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]"
          >
            Close
          </button>
        )
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleFileChange}
        className="hidden"
      />

      {parseError && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#DC2626]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{parseError}</span>
        </div>
      )}

      {!parsed ? (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Card 1: Import Sales */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E7DED1] bg-[#FAF7F0] p-5">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C6A46A]/15 text-[#A98245]">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#302820]">Import Sales</h3>
              <p className="mt-1 text-sm text-[#8A7B6B]">
                Upload your sales transactions using the supported template. Matches products by SKU and validates stock availability.
              </p>
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => startFilePick('Sales')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
              >
                <Upload className="h-4 w-4" />
                Upload Sales File (CSV / Excel)
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => downloadSampleSalesTemplate('xlsx')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-xs font-medium text-[#302820] hover:bg-[#F3EDE2]"
                >
                  <Download className="h-3.5 w-3.5 text-[#8A7B6B]" />
                  Download Sample Sales File (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={() => downloadSampleSalesTemplate('csv')}
                  className="inline-flex items-center justify-center rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-xs font-medium text-[#8A7B6B] hover:bg-[#F3EDE2]"
                >
                  .csv
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Import Inventory */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E7DED1] bg-[#FAF7F0] p-5">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#27845B]/12 text-[#27845B]">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#302820]">Import Inventory</h3>
              <p className="mt-1 text-sm text-[#8A7B6B]">
                Upload your product and stock records. Treats quantities as a stock snapshot and records adjustments automatically.
              </p>
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => startFilePick('Inventory')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
              >
                <Upload className="h-4 w-4" />
                Upload Inventory File (CSV / Excel)
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => downloadSampleInventoryTemplate('xlsx')}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-xs font-medium text-[#302820] hover:bg-[#F3EDE2]"
                >
                  <Download className="h-3.5 w-3.5 text-[#8A7B6B]" />
                  Download Sample Inventory File (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={() => downloadSampleInventoryTemplate('csv')}
                  className="inline-flex items-center justify-center rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-xs font-medium text-[#8A7B6B] hover:bg-[#F3EDE2]"
                >
                  .csv
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* File Summary Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="h-5 w-5 text-[#2563EB]" />
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">{parsed.filename}</p>
                <p className="text-xs text-[#64748B]">
                  Import Type: <strong>{importType}</strong> • {activeRows.length} total rows
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[#16A34A]">
                <CheckCircle2 className="h-3.5 w-3.5" /> {validCount} valid
              </span>
              {errorCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[#DC2626]">
                  <X className="h-3.5 w-3.5" /> {errorCount} with errors
                </span>
              )}
            </div>
          </div>

          {/* Column Mapping */}
          <div className="rounded-lg border border-[#E2E8F0] p-3.5">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Required Column Mapping
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {requiredCols.map((col) => (
                <div key={col}>
                  <label className="block text-xs font-medium text-[#0F172A]">{col}</label>
                  <select
                    value={mapping[col] || ''}
                    onChange={(e) => setMapping((m) => ({ ...m, [col]: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">-- Select column --</option>
                    {parsed.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Preview Table */}
          <div className="max-h-72 overflow-auto rounded-lg border border-[#E2E8F0]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 text-[#64748B]">
                <tr>
                  <th className="px-3 py-2 font-medium">#</th>
                  {importType === 'Sales' ? (
                    <>
                      <th className="px-3 py-2 font-medium">Transaction ID</th>
                      <th className="px-3 py-2 font-medium">SKU</th>
                      <th className="px-3 py-2 font-medium">Qty</th>
                      <th className="px-3 py-2 font-medium">Unit Price</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                    </>
                  ) : (
                    <>
                      <th className="px-3 py-2 font-medium">SKU</th>
                      <th className="px-3 py-2 font-medium">Product Name</th>
                      <th className="px-3 py-2 font-medium">Category</th>
                      <th className="px-3 py-2 font-medium">Qty</th>
                      <th className="px-3 py-2 font-medium">Price</th>
                    </>
                  )}
                  <th className="px-3 py-2 font-medium">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {importType === 'Sales'
                  ? validatedSales.map((r) => (
                      <tr key={r.rowIndex} className={r.errors.length > 0 ? 'bg-red-50/40' : ''}>
                        <td className="px-3 py-2 text-[#64748B]">{r.rowIndex}</td>
                        <td className="px-3 py-2 font-medium text-[#0F172A]">{r.transactionId || '—'}</td>
                        <td className="px-3 py-2">{r.sku || '—'}</td>
                        <td className="px-3 py-2">{Number.isFinite(r.quantity) ? r.quantity : '—'}</td>
                        <td className="px-3 py-2">
                          {Number.isFinite(r.unitSellingPrice) ? formatCurrency(r.unitSellingPrice) : '—'}
                        </td>
                        <td className="px-3 py-2">{r.status}</td>
                        <td className="px-3 py-2">
                          {r.errors.length > 0 ? (
                            <span className="text-[#DC2626]">{r.errors.join('; ')}</span>
                          ) : r.warnings.length > 0 ? (
                            <span className="text-[#D97706]">{r.warnings.join('; ')}</span>
                          ) : (
                            <span className="text-[#16A34A]">Ready</span>
                          )}
                        </td>
                      </tr>
                    ))
                  : validatedInventory.map((r) => (
                      <tr key={r.rowIndex} className={r.errors.length > 0 ? 'bg-red-50/40' : ''}>
                        <td className="px-3 py-2 text-[#64748B]">{r.rowIndex}</td>
                        <td className="px-3 py-2 font-medium text-[#0F172A]">{r.sku || '—'}</td>
                        <td className="px-3 py-2">{r.productName || '—'}</td>
                        <td className="px-3 py-2">{r.category}</td>
                        <td className="px-3 py-2">{Number.isFinite(r.quantity) ? r.quantity : '—'}</td>
                        <td className="px-3 py-2">
                          {Number.isFinite(r.sellingPrice) ? formatCurrency(r.sellingPrice) : '—'}
                        </td>
                        <td className="px-3 py-2">
                          {r.errors.length > 0 ? (
                            <span className="text-[#DC2626]">{r.errors.join('; ')}</span>
                          ) : r.warnings.length > 0 ? (
                            <span className="text-[#D97706]">{r.warnings.join('; ')}</span>
                          ) : (
                            <span className="text-[#16A34A]">Ready (New SKU)</span>
                          )}
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Modal>
  );
};
