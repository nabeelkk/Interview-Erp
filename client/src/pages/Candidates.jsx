import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  SearchOutlined, UserOutlined, MailOutlined,
  PhoneOutlined, BankOutlined,
} from '@ant-design/icons';
import { Table, Button, Modal, Form, Input, Select, Tag, Space, Popconfirm, Badge, Avatar } from 'antd';
import { candidateAPI } from '../services/api';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const { Option } = Select;

const Candidates = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({ status: null, search: '' });

  useEffect(() => {
    fetchCandidates();
  }, [filters]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const response = await candidateAPI.getAll({
        status: filters.status || undefined,
        search: filters.search || undefined,
      });
      setCandidates(response.data.data);
    } catch (error) {
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingCandidate(null);
    form.resetFields();
    form.setFieldsValue({ status: 'Pending', experience: 0 });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingCandidate(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await candidateAPI.delete(id);
      toast.success('Candidate deleted successfully');
      fetchCandidates();
    } catch (error) {
      toast.error('Failed to delete candidate');
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingCandidate) {
        await candidateAPI.update(editingCandidate._id, values);
        toast.success('Candidate updated successfully!');
      } else {
        await candidateAPI.create(values);
        toast.success('Candidate added successfully!');
      }
      setModalVisible(false);
      form.resetFields();
      fetchCandidates();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save candidate');
    }
  };

  const statusConfig = {
    Pending: { color: 'gold', bg: 'bg-yellow-50 text-yellow-700' },
    Interviewed: { color: 'blue', bg: 'bg-blue-50 text-blue-700' },
    Selected: { color: 'green', bg: 'bg-green-50 text-green-700' },
    Rejected: { color: 'red', bg: 'bg-red-50 text-red-700' },
  };

  const getAvatarColor = (name) => {
    const colors = ['#0ea5e9', '#a855f7', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];
    const index = name ? name.charCodeAt(0) % colors.length : 0;
    return colors[index];
  };

  const columns = [
    {
      title: '#',
      key: 'index',
      width: 55,
      render: (_, __, index) => <span className="font-semibold text-gray-400">{index + 1}</span>,
    },
    {
      title: 'Candidate',
      key: 'candidate',
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Avatar
            size={42}
            style={{ backgroundColor: getAvatarColor(record.name), fontWeight: 'bold' }}
          >
            {record.name?.charAt(0).toUpperCase()}
          </Avatar>
          <div>
            <p className="font-semibold text-gray-800">{record.name}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <MailOutlined /> {record.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      width: 140,
      render: (phone) => (
        <span className="flex items-center gap-1 text-gray-600">
          <PhoneOutlined /> {phone || '—'}
        </span>
      ),
    },
    {
      title: 'Position',
      dataIndex: 'position',
      key: 'position',
      render: (pos) => (
        <span className="flex items-center gap-1 text-gray-700 font-medium">
          <BankOutlined className="text-primary-500" /> {pos}
        </span>
      ),
    },
    {
      title: 'Experience',
      dataIndex: 'experience',
      key: 'experience',
      width: 110,
      align: 'center',
      render: (exp) => (
        <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-medium">
          {exp} yr{exp !== 1 ? 's' : ''}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Tag color={statusConfig[status]?.color || 'default'}>{status}</Tag>
      ),
      filters: Object.keys(statusConfig).map(s => ({ text: s, value: s })),
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Added On',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (date) => (
        <span className="text-gray-500 text-xs">{formatDate(date, 'MMM D, YYYY')}</span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 110,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            className="bg-primary-500 border-0"
          />
          <Popconfirm
            title="Delete this candidate?"
            description="All interviews for this candidate will also be deleted."
            onConfirm={() => handleDelete(record._id)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Button type="primary" danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Status Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Object.entries(statusConfig).map(([status, config]) => {
          const count = candidates.filter(c => c.status === status).length;
          return (
            <div key={status} className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow">
              <div className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${config.bg} mb-2`}>
                {status}
              </div>
              <p className="text-3xl font-bold text-gray-800">{count}</p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-md p-5">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 gap-3 w-full">
            <Input
              placeholder="Search by name, email or position..."
              prefix={<SearchOutlined className="text-gray-400" />}
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="flex-1"
              allowClear
              size="large"
            />
            <Select
              placeholder="Filter by Status"
              value={filters.status}
              onChange={(value) => setFilters({ ...filters, status: value })}
              className="w-48"
              allowClear
              size="large"
            >
              {Object.keys(statusConfig).map(s => (
                <Option key={s} value={s}>{s}</Option>
              ))}
            </Select>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAdd}
            size="large"
            className="w-full md:w-auto bg-gradient-to-r from-primary-500 to-secondary-500 border-0 shadow-lg"
          >
            Add Candidate
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <UserOutlined className="text-primary-600 text-xl" />
          <h3 className="font-bold text-gray-800 text-lg">All Candidates</h3>
          <span className="ml-auto text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {candidates.length} total
          </span>
        </div>
        <Table
          columns={columns}
          dataSource={candidates}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} candidates`,
          }}
          scroll={{ x: 1200 }}
          rowClassName="hover:bg-blue-50 transition-colors cursor-pointer"
        />
      </div>

      {/* Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <UserOutlined className="text-white text-sm" />
            </div>
            <span>{editingCandidate ? 'Edit Candidate' : 'Add New Candidate'}</span>
          </div>
        }
        open={modalVisible}
        onCancel={() => { setModalVisible(false); form.resetFields(); }}
        footer={null}
        width={680}
        className="top-8"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} className="mt-4">
          <Form.Item
            name="name"
            label={<span className="font-semibold">Full Name</span>}
            rules={[{ required: true, message: 'Please enter candidate name' }]}
          >
            <Input size="large" placeholder="John Doe" prefix={<UserOutlined className="text-gray-400" />} />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="email"
              label={<span className="font-semibold">Email</span>}
              rules={[
                { required: true, message: 'Please enter email' },
                { type: 'email', message: 'Invalid email format' },
              ]}
            >
              <Input size="large" placeholder="john@example.com" prefix={<MailOutlined className="text-gray-400" />} />
            </Form.Item>
            <Form.Item
              name="phone"
              label={<span className="font-semibold">Phone</span>}
              rules={[{ required: true, message: 'Please enter phone' }]}
            >
              <Input size="large" placeholder="+1 234 567 8900" prefix={<PhoneOutlined className="text-gray-400" />} />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="position"
              label={<span className="font-semibold">Position Applied</span>}
              rules={[{ required: true, message: 'Please enter position' }]}
            >
              <Input size="large" placeholder="Full Stack Developer" />
            </Form.Item>
            <Form.Item
              name="experience"
              label={<span className="font-semibold">Experience (Years)</span>}
              rules={[{ required: true, message: 'Please enter experience' }]}
            >
              <Input type="number" min={0} max={50} size="large" placeholder="2" suffix="yrs" />
            </Form.Item>
          </div>

          <Form.Item name="education" label={<span className="font-semibold">Education</span>}>
            <Input size="large" placeholder="B.Tech in Computer Science" />
          </Form.Item>

          <Form.Item
            name="status"
            label={<span className="font-semibold">Status</span>}
            rules={[{ required: true }]}
          >
            <Select size="large">
              {Object.entries(statusConfig).map(([s, c]) => (
                <Option key={s} value={s}><Tag color={c.color}>{s}</Tag></Option>
              ))}
            </Select>
          </Form.Item>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <Button size="large" onClick={() => { setModalVisible(false); form.resetFields(); }}>Cancel</Button>
            <Button
              type="primary" htmlType="submit" size="large"
              className="bg-gradient-to-r from-primary-500 to-secondary-500 border-0 shadow-md px-8"
            >
              {editingCandidate ? 'Update Candidate' : 'Add Candidate'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Candidates;