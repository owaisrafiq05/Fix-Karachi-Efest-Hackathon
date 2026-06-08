import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { 
  FaBox, 
  FaCalendarAlt, 
  FaUser, 
  FaPlus, 
  FaTrash, 
  FaEdit, 
  FaCheck, 
  FaTimes,
  FaUpload,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa';
import axios from 'axios';
import Badge from '../../components/ui/badge/Badge';
import Button from '../../components/ui/button/Button';
import { toast } from 'sonner';

interface Branch {
  id: string;
  name: string;
  location: string;
  totalStudents: number;
  totalRevenue: number;
  totalExpenses: number;
}

interface Inventory {
  id: string;
  branchId: string;
  itemName: string;
  quantity: number;
  unit: string;
  date: string;
}

interface Schedule {
  id: string;
  branchId: string;
  frequency: string;
  nextPickup: string;
  status: string;
}

interface Contact {
  id: string;
  branchId: string;
  name: string;
  role: string;
  phone: string;
  email: string;
}

const BulkPickup: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [branches, setBranches] = useState<Branch[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  
  // Form states
  const [inventoryForm, setInventoryForm] = useState({
    branchId: '',
    itemName: '',
    quantity: '',
    unit: ''
  });
  
  const [scheduleForm, setScheduleForm] = useState({
    branchId: '',
    frequency: '',
    nextPickup: ''
  });
  
  const [contactForm, setContactForm] = useState({
    branchId: '',
    name: '',
    role: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch branches
      const branchesResponse = await axios.get('http://localhost:3000/api/institution/branches', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBranches(branchesResponse.data || []);
      
      // Fetch inventory
      const inventoryResponse = await axios.get('http://localhost:3000/api/institution/inventory', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInventory(inventoryResponse.data || []);
      
      // Fetch schedules
      const schedulesResponse = await axios.get('http://localhost:3000/api/institution/schedules', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSchedules(schedulesResponse.data || []);
      
      // Fetch contacts
      const contactsResponse = await axios.get('http://localhost:3000/api/institution/contacts', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(contactsResponse.data || []);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data');
      setLoading(false);
      toast.error('Failed to load data');
    }
  };

  const handleTabChange = (index: number) => {
    setActiveTab(index);
  };

  const handleInventoryInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInventoryForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleScheduleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setScheduleForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContactInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setContactForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleInventorySubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/api/institution/inventory', inventoryForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Inventory added successfully');
      
      // Reset form
      setInventoryForm({
        branchId: '',
        itemName: '',
        quantity: '',
        unit: ''
      });
      
      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error adding inventory:', error);
      toast.error('Failed to add inventory');
    }
  };

  const handleScheduleSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/api/institution/schedules', scheduleForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Schedule added successfully');
      
      // Reset form
      setScheduleForm({
        branchId: '',
        frequency: '',
        nextPickup: ''
      });
      
      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error adding schedule:', error);
      toast.error('Failed to add schedule');
    }
  };

  const handleContactSubmit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:3000/api/institution/contacts', contactForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Contact added successfully');
      
      // Reset form
      setContactForm({
        branchId: '',
        name: '',
        role: '',
        phone: '',
        email: ''
      });
      
      // Refresh data
      fetchData();
    } catch (error) {
      console.error('Error adding contact:', error);
      toast.error('Failed to add contact');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 bg-gradient-to-r from-green-600 to-green-800 rounded-2xl p-6 text-white">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Bulk Pickup Management
        </h1>
        <p className="text-green-100">Manage your institution's bulk pickup operations</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-xl">
          {error}
        </div>
      )}

      <div className="mb-6">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex -mb-px">
            <button
              onClick={() => handleTabChange(0)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 0
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <FaBox className="inline-block mr-2" />
              Upload Inventory
            </button>
            <button
              onClick={() => handleTabChange(1)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 1
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <FaCalendarAlt className="inline-block mr-2" />
              Schedule Frequency
            </button>
            <button
              onClick={() => handleTabChange(2)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 2
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <FaUser className="inline-block mr-2" />
              Location Contacts
            </button>
          </nav>
        </div>
      </div>
      
      {activeTab === 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
                Add Inventory
              </h3>
              <form onSubmit={handleInventorySubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Branch
                  </label>
                  <select
                    name="branchId"
                    value={inventoryForm.branchId}
                    onChange={handleInventoryInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  >
                    <option value="">Select Branch</option>
                    {Array.isArray(branches) && branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Item Name
                  </label>
                  <input
                    type="text"
                    name="itemName"
                    value={inventoryForm.itemName}
                    onChange={handleInventoryInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={inventoryForm.quantity}
                    onChange={handleInventoryInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    name="unit"
                    value={inventoryForm.unit}
                    onChange={handleInventoryInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>
                <Button 
                  onClick={handleInventorySubmit}
                  variant="primary" 
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <FaUpload className="mr-2 h-5 w-5" />
                  Upload Inventory
                </Button>
              </form>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
                Inventory List
              </h3>
              <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Branch
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Item Name
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Quantity
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Unit
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Date Added
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {!Array.isArray(inventory) || inventory.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-4 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                            No inventory items found
                          </td>
                        </tr>
                      ) : (
                        inventory.map((item, index) => (
                          <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                              {branches.find(b => b.id === item.branchId)?.name || 'Unknown Branch'}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                              {item.itemName}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {item.quantity}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {item.unit}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {new Date(item.date).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-4 text-sm">
                              <div className="flex space-x-2">
                                <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                                  <FaEdit />
                                </button>
                                <button className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300">
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
                Schedule Pickup
              </h3>
              <form onSubmit={handleScheduleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Branch
                  </label>
                  <select
                    name="branchId"
                    value={scheduleForm.branchId}
                    onChange={handleScheduleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  >
                    <option value="">Select Branch</option>
                    {Array.isArray(branches) && branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Frequency
                  </label>
                  <select
                    name="frequency"
                    value={scheduleForm.frequency}
                    onChange={handleScheduleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  >
                    <option value="">Select Frequency</option>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Next Pickup
                  </label>
                  <input
                    type="date"
                    name="nextPickup"
                    value={scheduleForm.nextPickup}
                    onChange={handleScheduleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>
                <Button 
                  onClick={handleScheduleSubmit}
                  variant="primary" 
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <FaCalendarAlt className="mr-2 h-5 w-5" />
                  Schedule Pickup
                </Button>
              </form>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
                Scheduled Pickups
              </h3>
              <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Branch
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Frequency
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Next Pickup
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Status
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {!Array.isArray(schedules) || schedules.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-4 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                            No scheduled pickups found
                          </td>
                        </tr>
                      ) : (
                        schedules.map((schedule, index) => (
                          <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                              {branches.find(b => b.id === schedule.branchId)?.name || 'Unknown Branch'}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {schedule.frequency}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {new Date(schedule.nextPickup).toLocaleDateString()}
                            </td>
                            <td className="py-4 px-4 text-sm">
                              <Badge color="success">
                                {schedule.status}
                              </Badge>
                            </td>
                            <td className="py-4 px-4 text-sm">
                              <div className="flex space-x-2">
                                <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                                  <FaEdit />
                                </button>
                                <button className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300">
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
                Add Contact
              </h3>
              <form onSubmit={handleContactSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Branch
                  </label>
                  <select
                    name="branchId"
                    value={contactForm.branchId}
                    onChange={handleContactInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  >
                    <option value="">Select Branch</option>
                    {Array.isArray(branches) && branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={contactForm.name}
                    onChange={handleContactInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Role
                  </label>
                  <input
                    type="text"
                    name="role"
                    value={contactForm.role}
                    onChange={handleContactInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={contactForm.phone}
                    onChange={handleContactInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={contactForm.email}
                    onChange={handleContactInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    required
                  />
                </div>
                <Button 
                  onClick={handleContactSubmit}
                  variant="primary" 
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <FaUser className="mr-2 h-5 w-5" />
                  Add Contact
                </Button>
              </form>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
                Location Contacts
              </h3>
              <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Branch
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Name
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Role
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Phone
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Email
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {!Array.isArray(contacts) || contacts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-4 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                            No contacts found
                          </td>
                        </tr>
                      ) : (
                        contacts.map((contact, index) => (
                          <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                              {branches.find(b => b.id === contact.branchId)?.name || 'Unknown Branch'}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                              {contact.name}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {contact.role}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {contact.phone}
                            </td>
                            <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                              {contact.email}
                            </td>
                            <td className="py-4 px-4 text-sm">
                              <div className="flex space-x-2">
                                <button className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
                                  <FaEdit />
                                </button>
                                <button className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300">
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkPickup; 