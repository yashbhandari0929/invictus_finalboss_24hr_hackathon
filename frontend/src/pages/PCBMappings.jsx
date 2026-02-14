import { useState, useEffect } from 'react';
import { getPCBs, createPCB, updatePCB, deletePCB, getComponents } from '../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX } from 'react-icons/fi';

const PCBMappings = () => {
  const [pcbs, setPCBs] = useState([]);
  const [components, setComponents] = useState([]);
  const [filteredPCBs, setFilteredPCBs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPCB, setEditingPCB] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    pcb_name: '',
    pcb_code: '',
    description: '',
    components: [],
  });
  const [selectedComponent, setSelectedComponent] = useState('');
  const [componentQuantity, setComponentQuantity] = useState(1);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const filtered = pcbs.filter(
      (pcb) =>
        pcb.pcb_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pcb.pcb_code.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPCBs(filtered);
  }, [searchTerm, pcbs]);

  const fetchData = async () => {
    try {
      const [pcbsRes, componentsRes] = await Promise.all([getPCBs(), getComponents()]);
      setPCBs(pcbsRes.data);
      setFilteredPCBs(pcbsRes.data);
      setComponents(componentsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPCB) {
        await updatePCB(editingPCB.id, formData);
      } else {
        await createPCB(formData);
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this PCB?')) {
      try {
        await deletePCB(id);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.error || 'Delete failed');
      }
    }
  };

  const handleEdit = (pcb) => {
    setEditingPCB(pcb);
    setFormData({
      pcb_name: pcb.pcb_name,
      pcb_code: pcb.pcb_code,
      description: pcb.description || '',
      components: pcb.components || [],
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      pcb_name: '',
      pcb_code: '',
      description: '',
      components: [],
    });
    setEditingPCB(null);
    setSelectedComponent('');
    setComponentQuantity(1);
  };

  const addComponentToMapping = () => {
    if (!selectedComponent) return;

    const component = components.find((c) => c.id === parseInt(selectedComponent));
    if (!component) return;

    const alreadyAdded = formData.components.some(
      (c) => c.component_id === component.id
    );

    if (alreadyAdded) {
      alert('Component already added to this PCB');
      return;
    }

    setFormData({
      ...formData,
      components: [
        ...formData.components,
        {
          component_id: component.id,
          component_name: component.component_name,
          part_number: component.part_number,
          quantity_required: componentQuantity,
        },
      ],
    });

    setSelectedComponent('');
    setComponentQuantity(1);
  };

  const removeComponentFromMapping = (componentId) => {
    setFormData({
      ...formData,
      components: formData.components.filter((c) => c.component_id !== componentId),
    });
  };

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">PCB Mappings</h1>
          <p className="text-gray-600">Define PCBs and their component requirements</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <FiPlus className="mr-2" />
          Add PCB
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search PCBs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      {/* PCB Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPCBs.map((pcb) => (
          <div
            key={pcb.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-800">{pcb.pcb_name}</h3>
                <p className="text-sm text-gray-600">{pcb.pcb_code}</p>
                {pcb.description && (
                  <p className="text-sm text-gray-500 mt-1">{pcb.description}</p>
                )}
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(pcb)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <FiEdit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(pcb.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Required Components ({pcb.components?.[0] ? pcb.components.length : 0})
              </h4>
              {pcb.components && pcb.components[0] ? (
                <div className="space-y-2">
                  {pcb.components.map((comp, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-2 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {comp.component_name}
                        </p>
                        <p className="text-xs text-gray-500">{comp.part_number}</p>
                      </div>
                      <span className="text-sm font-semibold text-blue-600">
                        × {comp.quantity_required}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No components mapped</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredPCBs.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <p className="text-gray-500">No PCBs found</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 my-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingPCB ? 'Edit PCB' : 'Add PCB'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PCB Name
                  </label>
                  <input
                    type="text"
                    value={formData.pcb_name}
                    onChange={(e) => setFormData({ ...formData, pcb_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PCB Code
                  </label>
                  <input
                    type="text"
                    value={formData.pcb_code}
                    onChange={(e) => setFormData({ ...formData, pcb_code: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  rows="2"
                />
              </div>

              {/* Component Mapping */}
              <div className="border-t border-gray-200 pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Component Mapping
                </label>

                <div className="flex gap-2 mb-4">
                  <select
                    value={selectedComponent}
                    onChange={(e) => setSelectedComponent(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Select Component</option>
                    {components.map((comp) => (
                      <option key={comp.id} value={comp.id}>
                        {comp.component_name} ({comp.part_number})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={componentQuantity}
                    onChange={(e) => setComponentQuantity(parseInt(e.target.value) || 1)}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Qty"
                  />
                  <button
                    type="button"
                    onClick={addComponentToMapping}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <FiPlus />
                  </button>
                </div>

                {formData.components.length > 0 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {formData.components.map((comp) => (
                      <div
                        key={comp.component_id}
                        className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {comp.component_name}
                          </p>
                          <p className="text-xs text-gray-500">{comp.part_number}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-semibold text-blue-600">
                            × {comp.quantity_required}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeComponentFromMapping(comp.component_id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <FiX size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingPCB ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PCBMappings;