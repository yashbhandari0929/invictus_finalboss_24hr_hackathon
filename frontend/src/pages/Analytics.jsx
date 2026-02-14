import { useState, useEffect } from 'react';
import {
  getTopConsumed,
  getLowStock,
  getComponentConsumption,
  getProcurementTriggers,
} from '../services/api';
import { FiTrendingUp, FiAlertTriangle, FiBarChart2, FiShoppingCart } from 'react-icons/fi';

const Analytics = () => {
  const [topConsumed, setTopConsumed] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [consumption, setConsumption] = useState([]);
  const [procurementTriggers, setProcurementTriggers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [topRes, lowRes, consumptionRes, triggersRes] = await Promise.all([
        getTopConsumed(),
        getLowStock(),
        getComponentConsumption(),
        getProcurementTriggers(),
      ]);

      setTopConsumed(topRes.data);
      setLowStock(lowRes.data);
      setConsumption(consumptionRes.data);
      setProcurementTriggers(triggersRes.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
        <p className="text-gray-600">Consumption insights and inventory analytics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Consumed Components */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiTrendingUp className="text-green-600 mr-2" />
            Top Consumed Components
          </h2>
          <div className="space-y-3">
            {topConsumed.slice(0, 10).map((comp, index) => (
              <div
                key={comp.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-gray-800">{comp.component_name}</p>
                    <p className="text-xs text-gray-500">{comp.part_number}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-600">
                    {comp.total_consumed || 0}
                  </p>
                  <p className="text-xs text-gray-500">units</p>
                </div>
              </div>
            ))}
            {topConsumed.length === 0 && (
              <p className="text-center text-gray-500 py-8">No consumption data yet</p>
            )}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiAlertTriangle className="text-orange-600 mr-2" />
            Low Stock Alert
          </h2>
          <div className="space-y-3">
            {lowStock.map((comp) => (
              <div
                key={comp.id}
                className="p-3 bg-orange-50 border border-orange-200 rounded-lg"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-gray-800">{comp.component_name}</p>
                    <p className="text-xs text-gray-600">{comp.part_number}</p>
                  </div>
                  <span className="px-2 py-1 bg-orange-200 text-orange-800 text-xs font-semibold rounded">
                    LOW
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Current Stock:</span>
                  <span className="font-semibold text-orange-700">
                    {comp.current_stock}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Monthly Required:</span>
                  <span className="font-semibold text-gray-700">
                    {comp.monthly_required_quantity}
                  </span>
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-orange-500 h-2 rounded-full"
                    style={{
                      width: `${Math.min(
                        (comp.current_stock / comp.monthly_required_quantity) * 100,
                        100
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
            {lowStock.length === 0 && (
              <p className="text-center text-green-600 py-8">All components well-stocked!</p>
            )}
          </div>
        </div>

        {/* Component-wise Consumption */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiBarChart2 className="text-blue-600 mr-2" />
            Component Consumption Summary
          </h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {consumption.map((comp) => (
              <div
                key={comp.component_name}
                className="flex justify-between items-center p-2 hover:bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {comp.component_name}
                  </p>
                  <p className="text-xs text-gray-500">{comp.part_number}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-blue-600">
                    {comp.total_consumed || 0}
                  </p>
                  <p className="text-xs text-gray-500">
                    {comp.consumption_count || 0} times
                  </p>
                </div>
              </div>
            ))}
            {consumption.length === 0 && (
              <p className="text-center text-gray-500 py-8">No consumption data</p>
            )}
          </div>
        </div>

        {/* Procurement Triggers */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiShoppingCart className="text-purple-600 mr-2" />
            Procurement Triggers
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {procurementTriggers.map((trigger) => (
              <div
                key={trigger.id}
                className="p-3 bg-purple-50 border border-purple-200 rounded-lg"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-gray-800">{trigger.component_name}</p>
                    <p className="text-xs text-gray-600">{trigger.part_number}</p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded ${
                      trigger.status === 'pending'
                        ? 'bg-yellow-200 text-yellow-800'
                        : 'bg-green-200 text-green-800'
                    }`}
                  >
                    {trigger.status}
                  </span>
                </div>
                <div className="text-xs text-gray-600">
                  <p>Stock at trigger: {trigger.current_stock}</p>
                  <p>Monthly required: {trigger.monthly_required}</p>
                  <p>Triggered: {new Date(trigger.triggered_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
            {procurementTriggers.length === 0 && (
              <p className="text-center text-gray-500 py-8">No procurement triggers</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;