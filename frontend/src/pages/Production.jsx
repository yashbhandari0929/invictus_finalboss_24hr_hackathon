import { useState, useEffect } from 'react';
import { getPCBs, recordProduction, getConsumptionHistory } from '../services/api';
import { FiActivity, FiAlertCircle } from 'react-icons/fi';

const Production = () => {
  const [pcbs, setPCBs] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    pcb_id: '',
    quantity_produced: 1,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pcbsRes, historyRes] = await Promise.all([
        getPCBs(),
        getConsumptionHistory(),
      ]);
      setPCBs(pcbsRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await recordProduction(formData);
      setSuccess('Production recorded successfully!');
      setFormData({ pcb_id: '', quantity_produced: 1 });
      fetchData();
    } catch (err) {
      if (err.response?.data?.insufficientComponents) {
        const components = err.response.data.insufficientComponents;
        setError(
          `Insufficient stock for: ${components
            .map(
              (c) =>
                `${c.component_name} (need ${c.required}, have ${c.available})`
            )
            .join(', ')}`
        );
      } else {
        setError(err.response?.data?.error || 'Production recording failed');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPCB = pcbs.find((p) => p.id === parseInt(formData.pcb_id));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Production Entry</h1>
        <p className="text-gray-600">Record PCB production and auto-deduct components</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Production Form */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiActivity className="text-blue-600 mr-2" />
            Record Production
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start">
              <FiAlertCircle className="mr-2 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select PCB
              </label>
              <select
                value={formData.pcb_id}
                onChange={(e) => setFormData({ ...formData, pcb_id: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                required
              >
                <option value="">Choose a PCB...</option>
                {pcbs.map((pcb) => (
                  <option key={pcb.id} value={pcb.id}>
                    {pcb.pcb_name} ({pcb.pcb_code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity Produced
              </label>
              <input
                type="number"
                min="1"
                value={formData.quantity_produced}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    quantity_produced: parseInt(e.target.value) || 1,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                required
              />
            </div>

            {selectedPCB && selectedPCB.components && selectedPCB.components[0] && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm font-semibold text-blue-900 mb-2">
                  Components to be deducted:
                </p>
                <div className="space-y-1">
                  {selectedPCB.components.map((comp, idx) => (
                    <div key={idx} className="text-sm text-blue-800">
                      • {comp.component_name}: {comp.quantity_required} ×{' '}
                      {formData.quantity_produced} ={' '}
                      <strong>
                        {comp.quantity_required * formData.quantity_produced}
                      </strong>{' '}
                      units
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Recording...' : 'Record Production'}
            </button>
          </form>
        </div>

        {/* Recent Production History */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            Recent Production History
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {history.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-gray-800">{item.pcb_name}</p>
                    <p className="text-xs text-gray-500">{item.pcb_code}</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(item.consumed_at).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{item.component_name}</span>
                  <span className="mx-2">•</span>
                  <span>{item.quantity_consumed} units consumed</span>
                  <span className="mx-2">•</span>
                  <span className="text-blue-600">
                    {item.production_quantity} PCBs produced
                  </span>
                </div>
              </div>
            ))}
            {history.length === 0 && (
              <p className="text-center text-gray-500 py-8">No production history yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Production;