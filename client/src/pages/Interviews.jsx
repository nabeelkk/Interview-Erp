import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusOutlined, DeleteOutlined, PlayCircleOutlined,
  EyeOutlined, CalendarOutlined,
} from '@ant-design/icons';
import { Table, Button, Modal, Form, Select, Tag, Space, Popconfirm, Progress } from 'antd';
import { interviewAPI, candidateAPI, questionAPI } from '../services/api';
import { formatDateTime, getPerformanceLevel } from '../utils/helpers';
import toast from 'react-hot-toast';

const { Option } = Select;

const Interviews = () => {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({ status: null });

  useEffect(() => {
    fetchInterviews();
    fetchCandidates();
    fetchQuestions();
  }, [filters]);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const response = await interviewAPI.getAll({ status: filters.status || undefined });
      setInterviews(response.data.data);
    } catch (error) {
      toast.error('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  };

  const fetchCandidates = async () => {
    try {
      const response = await candidateAPI.getAll();
      setCandidates(response.data.data);
    } catch (error) {
      console.error('Error fetching candidates:', error);
    }
  };

  const fetchQuestions = async () => {
    try {
      const response = await questionAPI.getAll({ isActive: 'true' });
      setQuestions(response.data.data);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await interviewAPI.delete(id);
      toast.success('Interview deleted successfully');
      fetchInterviews();
    } catch (error) {
      toast.error('Failed to delete interview');
    }
  };

  const handleSubmit = async (values) => {
    try {
      const response = await interviewAPI.create(values);
      toast.success('Interview started!');
      setModalVisible(false);
      form.resetFields();
      navigate(`/interviews/${response.data.data._id}/conduct`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create interview');
    }
  };

  const statusConfig = {
    'In Progress': { color: 'blue', icon: '🔄' },
    'Completed': { color: 'green', icon: '✅' },
    'Cancelled': { color: 'red', icon: '❌' },
  };

  const recommendationColors = {
    'Strongly Recommended': 'green',
    'Recommended': 'blue',
    'Maybe': 'orange',
    'Not Recommended': 'red',
    'Pending': 'default',
  };

  const columns = [
    {
      title: '#',
      key: 'index',
      width: 55,
      render: (_, __, index) => <span className="text-gray-400 font-medium">{index + 1}</span>,
    },
    {
      title: 'Candidate',
      key: 'candidate',
      render: (_, record) => (
        <div>
          <p className="font-semibold text-gray-800">{record.candidateName}</p>
          <p className="text-xs text-gray-500">{record.position}</p>
        </div>
      ),
    },
    {
      title: 'Interviewer',
      dataIndex: 'interviewer',
      key: 'interviewer',
      width: 140,
    },
    {
      title: 'Score',
      key: 'score',
      width: 130,
      align: 'center',
      render: (_, record) => {
        const performance = getPerformanceLevel(Number(record.percentage));
        const strokeColor = {
          success: '#10b981',
          info: '#0ea5e9',
          warning: '#f59e0b',
          error: '#ef4444',
        };
        return (
          <div className="flex flex-col items-center">
            <Progress
              type="circle"
              percent={Number(record.percentage)}
              width={52}
              strokeColor={strokeColor[performance.color]}
              format={(p) => `${p}%`}
            />
            <span className="text-xs text-gray-500 mt-1">
              {record.totalScore}/{record.maxTotalScore} pts
            </span>
          </div>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status) => (
        <Tag color={statusConfig[status]?.color || 'default'}>
          {statusConfig[status]?.icon} {status}
        </Tag>
      ),
      filters: Object.keys(statusConfig).map(s => ({ text: s, value: s })),
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Recommendation',
      dataIndex: 'recommendation',
      key: 'recommendation',
      width: 190,
      render: (rec) => (
        <Tag color={recommendationColors[rec] || 'default'}>{rec}</Tag>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'interviewDate',
      key: 'interviewDate',
      width: 160,
      render: (date) => (
        <span className="flex items-center gap-1 text-xs text-gray-500">
          <CalendarOutlined /> {formatDateTime(date)}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 130,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={record.status === 'Completed' ? <EyeOutlined /> : <PlayCircleOutlined />}
            onClick={() => navigate(`/interviews/${record._id}/conduct`)}
            className={record.status === 'Completed' ? 'bg-gray-500 border-0' : 'bg-green-500 border-0'}
          >
            {record.status === 'Completed' ? 'View' : 'Conduct'}
          </Button>
          <Popconfirm
            title="Delete this interview?"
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
      {/* Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Object.entries(statusConfig).map(([status, config]) => {
          const count = interviews.filter(i => i.status === status).length;
          const gradients = {
            'In Progress': 'from-blue-500 to-blue-600',
            'Completed': 'from-green-500 to-green-600',
            'Cancelled': 'from-red-500 to-red-600',
          };
          return (
            <div key={status} className={`bg-gradient-to-br ${gradients[status]} text-white rounded-xl p-5 shadow-lg`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">{status}</p>
                  <p className="text-4xl font-bold mt-1">{count}</p>
                </div>
                <span className="text-5xl opacity-30">{config.icon}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters + Button */}
      <div className="bg-white rounded-2xl shadow-md p-5">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <Select
            placeholder="Filter by Status"
            value={filters.status}
            onChange={(value) => setFilters({ ...filters, status: value })}
            className="w-full md:w-48"
            allowClear
            size="large"
          >
            {Object.keys(statusConfig).map(s => (
              <Option key={s} value={s}>{s}</Option>
            ))}
          </Select>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
            size="large"
            className="w-full md:w-auto bg-gradient-to-r from-primary-500 to-secondary-500 border-0 shadow-lg"
          >
            Start New Interview
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <Table
          columns={columns}
          dataSource={interviews}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} interviews`,
          }}
          scroll={{ x: 1400 }}
          rowClassName="hover:bg-blue-50 transition-colors"
        />
      </div>

      {/* Create Interview Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
              <PlayCircleOutlined className="text-white text-sm" />
            </div>
            <span>Start New Interview</span>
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
            name="candidateId"
            label={<span className="font-semibold">Select Candidate</span>}
            rules={[{ required: true, message: 'Please select a candidate' }]}
          >
            <Select
              placeholder="Choose a candidate..."
              showSearch
              filterOption={(input, option) =>
                option.children?.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
              size="large"
            >
              {candidates.map((c) => (
                <Option key={c._id} value={c._id}>
                  {c.name} — {c.position}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="questionIds"
            label={<span className="font-semibold">Select Questions</span>}
            rules={[{ required: true, message: 'Please select at least one question' }]}
            extra={<span className="text-xs text-gray-400">Choose multiple questions for the interview</span>}
          >
            <Select
              mode="multiple"
              placeholder="Choose questions..."
              showSearch
              filterOption={(input, option) =>
                option.children?.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
              size="large"
              maxTagCount="responsive"
            >
              {questions.map((q) => (
                <Option key={q._id} value={q._id}>
                  [{q.category} | {q.difficulty}] {q.question.substring(0, 60)}...
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="interviewer"
            label={<span className="font-semibold">Interviewer</span>}
            rules={[{ required: true, message: 'Please select interviewer' }]}
            initialValue="Admin"
          >
            <Select size="large">
              {['Admin', 'HR Manager', 'Technical Lead', 'Senior Developer', 'CTO'].map(i => (
                <Option key={i} value={i}>{i}</Option>
              ))}
            </Select>
          </Form.Item>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <Button size="large" onClick={() => { setModalVisible(false); form.resetFields(); }}>Cancel</Button>
            <Button
              type="primary" htmlType="submit" size="large"
              className="bg-gradient-to-r from-green-500 to-green-600 border-0 shadow-md px-8"
            >
              🚀 Start Interview
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Interviews;