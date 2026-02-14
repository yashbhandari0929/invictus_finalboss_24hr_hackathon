import { useState } from 'react';
import { importComponents, exportComponents, exportConsumption } from '../services/api';
import { FiUpload, FiDownload, FiFile, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const ImportExport = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImportResult(null);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      alert('Please select a file first');
      return;
    }
    
    setImporting(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    
    try {
      const response = await importComponents(formData);
      setImportResult(response.data);
      setSelectedFile(null);
      const fileInput = document.getElementById('fileInput');
      if (fileInput) fileInput.value = '';
    } catch (error) {
      console.error('Import error:', error);
      alert(error.response?.data?.error || 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const handleExportComponents = async () => {
    try {
      const response = await exportComponents();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `components_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert(error.response?.data?.error || 'Export failed');
    }
  };

  const handleExportConsumption = async () => {
    try {
      const response = await exportConsumption();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `consumption_report_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert(error.response?.data?.error || 'Export failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Import/Export</h1>
        <p className="text-gray-600">Bulk operations with Excel files</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Import Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiUpload className="text-blue-600 mr-2" />
            Import Components
          </h2>
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900 font-medium mb-2">Excel Format Required:</p>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• Column A: Component Name</li>
                <li>• Column B: Part Number (unique)</li>
                <li>• Column C: Current Stock</li>
                <li>• Column D: Monthly Required Quantity</li>
              </ul>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <FiFile className="mx-auto text-gray-400 mb-2" size={48} />
              <input
                id="fileInput"
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label
                htmlFor="fileInput"
                className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
              >
                Click to select file
              </label>
              {selectedFile && (
                <p className="mt-2 text-sm text-gray-600">{selectedFile.name}</p>
              )}
            </div>

            <button
              onClick={handleImport}
              disabled={!selectedFile || importing}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {importing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Importing...
                </>
              ) : (
                <>
                  <FiUpload className="mr-2" />
                  Import Components
                </>
              )}
            </button>

            {importResult && (
              <div className={`p-4 rounded-lg ${
                importResult.errors?.length > 0
                  ? 'bg-yellow-50 border border-yellow-200'
                  : 'bg-green-50 border border-green-200'
              }`}>
                <div className="flex items-start">
                  {importResult.errors?.length > 0 ? (
                    <FiAlertCircle className="text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                  ) : (
                    <FiCheckCircle className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800 mb-2">Import Results:</p>
                    <ul className="text-sm space-y-1">
                      {importResult.imported > 0 && (
                        <li className="text-green-700">✓ {importResult.imported} components imported</li>
                      )}
                      {importResult.updated > 0 && (
                        <li className="text-blue-700">↻ {importResult.updated} components updated</li>
                      )}
                      {importResult.errors?.length > 0 && (
                        <li className="text-yellow-700">⚠ {importResult.errors.length} errors</li>
                      )}
                    </ul>
                    {importResult.errors?.length > 0 && (
                      <details className="mt-2">
                        <summary className="text-xs text-gray-600 cursor-pointer">View errors</summary>
                        <ul className="mt-2 text-xs text-gray-600 space-y-1">
                          {importResult.errors.map((err, idx) => (
                            <li key={idx}>• {err}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Export Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiDownload className="text-green-600 mr-2" />
            Export Data
          </h2>
          <div className="space-y-4">
            <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <h3 className="font-semibold text-gray-800 mb-1">Components Inventory</h3>
              <p className="text-sm text-gray-600 mb-3">
                Export all components with current stock levels and status
              </p>
              <button
                onClick={handleExportComponents}
                className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center"
              >
                <FiDownload className="mr-2" />
                Export Components
              </button>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <h3 className="font-semibold text-gray-800 mb-1">Consumption Report</h3>
              <p className="text-sm text-gray-600 mb-3">
                Export complete consumption history with PCB details
              </p>
              <button
                onClick={handleExportConsumption}
                className="w-full bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center"
              >
                <FiDownload className="mr-2" />
                Export Consumption
              </button>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-2">Export Tips:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Files are downloaded as Excel (.xlsx) format</li>
                <li>• Component export includes stock status indicators</li>
                <li>• Consumption report shows detailed production history</li>
                <li>• Use exports for backup or external analysis</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Sample Template Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Sample Import Template</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-4 py-2 text-left">Component Name</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Part Number</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Current Stock</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Monthly Required Quantity</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Capacitor 10µF</td>
                <td className="border border-gray-300 px-4 py-2">CAP-10UF-001</td>
                <td className="border border-gray-300 px-4 py-2">1000</td>
                <td className="border border-gray-300 px-4 py-2">500</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Resistor 100Ω</td>
                <td className="border border-gray-300 px-4 py-2">RES-100-001</td>
                <td className="border border-gray-300 px-4 py-2">2000</td>
                <td className="border border-gray-300 px-4 py-2">800</td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">LED Red 5mm</td>
                <td className="border border-gray-300 px-4 py-2">LED-RED-5MM</td>
                <td className="border border-gray-300 px-4 py-2">500</td>
                <td className="border border-gray-300 px-4 py-2">300</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ImportExport;