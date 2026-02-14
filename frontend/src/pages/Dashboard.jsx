import { useState, useEffect } from 'react';
import { getDashboardStats, getLowStock, getConsumptionHistory } from '../services/api';
import { FiPackage, FiAlertTriangle, FiCpu, FiActivity } from 'react-icons/fi';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalComponents: 0,
    lowStockComponents: 0,
    totalPCBs: 0,
    recentProduction: 0,
  });
  const [lowStock, setLowStock] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, lowStockRes, activityRes] = await Promise.all([
        getDashboardStats(),
        getLowStock(),
        getConsumptionHistory(),
      ]);

      setStats(statsRes.data);
      setLowStock(lowStockRes.data.slice(0, 5));
      setRecentActivity(activityRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Components',
      value: stats.totalComponents,
      icon: FiPackage,
      color: 'bg-blue-500',
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockComponents,
      icon: FiAlertTriangle,
      color: 'bg-orange-500',
    },
    {
      title: 'Total PCBs',
      value: stats.totalPCBs,
      icon: FiCpu,
      color: 'bg-green-500',
    },
    {
      title: 'Recent Production',
      value: stats.recentProduction,
      icon: FiActivity,
      color: 'bg-purple-500',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Overview of your PCB inventory system</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-800">{card.value}</p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Components */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiAlertTriangle className="text-orange-500 mr-2" />
            Low Stock Components
          </h2>
          {lowStock.length > 0 ? (
            <div className="space-y-3">
              {lowStock.map((component) => (
                <div
                  key={component.id}
                  className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200"
                >
                  <div>
                    <p className="font-medium text-gray-800">{component.component_name}</p>
                    <p className="text-sm text-gray-600">{component.part_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-600">
                      {component.current_stock} units
                    </p>
                    <p className="text-xs text-gray-500">
                      Req: {component.monthly_required_quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No low stock components</p>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
            <FiActivity className="text-blue-500 mr-2" />
            Recent Activity
          </h2>
          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{activity.pcb_name}</p>
                    <p className="text-sm text-gray-600">
                      {activity.component_name} × {activity.quantity_consumed}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {new Date(activity.consumed_at).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(activity.consumed_at).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;