import React, { useState, useEffect } from 'react';
import {
  PlusOutlined, EditOutlined, DeleteOutlined,
  SearchOutlined, BookOutlined,QuestionCircleOutlined
} from '@ant-design/icons';
import { Table, Button, Modal, Form, Input, Select, Tag, Space, Popconfirm, Badge } from 'antd';
import { questionAPI } from '../services/api';
import { getDifficultyColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const { TextArea } = Input;
const { Option } = Select;

const QuestionBank = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [form] = Form.useForm();
  const [filters, setFilters] = useState({ category: null, difficulty: null, search: '' });

  useEffect(() => {
    fetchQuestions();
  }, [filters]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await questionAPI.getAll({
        category: filters.category || undefined,
        difficulty: filters.difficulty || undefined,
        search: filters.search || undefined,
      });
      setQuestions(response.data.data);
    } catch (error) {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingQuestion(null);
    form.resetFields();
    form.setFieldsValue({ category: 'General', difficulty: 'Medium', maxScore: 10, isActive: true });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingQuestion(record);
    form.setFieldsValue({ ...record, tags: record.tags?.join(', ') });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await questionAPI.delete(id);
      toast.success('Question deleted successfully');
      fetchQuestions();
    } catch (error) {
      toast.error('Failed to delete question');
    }
  };

  const handleSubmit = async (values) => {
    try {
      const data = {
        ...values,
        tags: values.tags ? values.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      if (editingQuestion) {
        await questionAPI.update(editingQuestion._id, data);
        toast.success('Question updated successfully!');
      } else {
        await questionAPI.create(data);
        toast.success('Question created successfully!');
      }
      setModalVisible(false);
      form.resetFields();
      fetchQuestions();
    } catch (error) {
      toast.error('Failed to save question');
    }
  };

  const categoryColors = {
    Technical: 'blue', Behavioral: 'green', Situational: 'orange', General: 'purple', HR: 'red',
  };

  const difficultyTagColor = {
    Easy: 'success', Medium: 'warning', Hard: 'error',
  };

  const columns = [
    {
      title: '#',
      key: 'index',
      width: 55,
      render: (_, __, index) => (
        <span className="font-semibold text-gray-500">{index + 1}</span>
      ),
    },
    {
      title: 'Question',
      dataIndex: 'question',
      key: 'question',
      ellipsis: true,
      render: (text) => (
        <span className="text-gray-800 font-medium">{text}</span>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 130,
      render: (category) => (
        <Tag color={categoryColors[category] || 'default'}>{category}</Tag>
      ),
      filters: ['Technical', 'Behavioral', 'Situational', 'General', 'HR'].map(c => ({ text: c, value: c })),
      onFilter: (value, record) => record.category === value,
    },
    {
      title: 'Difficulty',
      dataIndex: 'difficulty',
      key: 'difficulty',
      width: 110,
      render: (difficulty) => (
        <Tag color={difficultyTagColor[difficulty] === 'success' ? 'green' : difficultyTagColor[difficulty] === 'warning' ? 'orange' : 'red'}>
          {difficulty}
        </Tag>
      ),
      filters: ['Easy', 'Medium', 'Hard'].map(d => ({ text: d, value: d })),
      onFilter: (value, record) => record.difficulty === value,
    },
    {
      title: 'Max Score',
      dataIndex: 'maxScore',
      key: 'maxScore',
      width: 100,
      align: 'center',
      render: (score) => (
        <span className="font-bold text-primary-600">{score}</span>
      ),
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      key: 'tags',
      width: 200,
      render: (tags) => (
        <div className="flex flex-wrap gap-1">
          {tags?.slice(0, 2).map((tag, i) => (
            <Tag key={i} color="default" className="text-xs">{tag}</Tag>
          ))}
          {tags?.length > 2 && <Tag className="text-xs">+{tags.length - 2}</Tag>}
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 90,
      render: (isActive) => (
        <Badge status={isActive ? 'success' : 'error'} text={isActive ? 'Active' : 'Inactive'} />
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
            title="Delete this question?"
            description="This action cannot be undone."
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
      {/* Header Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['Technical', 'Behavioral', 'General', 'HR'].map((cat) => {
          const count = questions.filter(q => q.category === cat).length;
          const colors = { Technical: 'from-blue-500 to-blue-600', Behavioral: 'from-green-500 to-green-600', General: 'from-purple-500 to-purple-600', HR: 'from-red-500 to-red-600' };
          return (
            <div key={cat} className={`bg-gradient-to-br ${colors[cat]} text-white rounded-xl p-4 shadow-md`}>
              <p className="text-white/80 text-xs font-medium">{cat}</p>
              <p className="text-3xl font-bold mt-1">{count}</p>
              <p className="text-white/70 text-xs mt-1">questions</p>
            </div>
          );
        })}
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl shadow-md p-5">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="flex flex-1 gap-3 w-full">
            <Input
              placeholder="Search questions or tags..."
              prefix={<SearchOutlined className="text-gray-400" />}
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="flex-1"
              allowClear
              size="large"
            />
            <Select
              placeholder="Category"
              value={filters.category}
              onChange={(value) => setFilters({ ...filters, category: value })}
              className="w-40"
              allowClear
              size="large"
            >
              {['Technical', 'Behavioral', 'Situational', 'General', 'HR'].map(c => (
                <Option key={c} value={c}>{c}</Option>
              ))}
            </Select>
            <Select
              placeholder="Difficulty"
              value={filters.difficulty}
              onChange={(value) => setFilters({ ...filters, difficulty: value })}
              className="w-36"
              allowClear
              size="large"
            >
              {['Easy', 'Medium', 'Hard'].map(d => (
                <Option key={d} value={d}>{d}</Option>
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
            Add Question
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <BookOutlined className="text-primary-600 text-xl" />
          <h3 className="font-bold text-gray-800 text-lg">Question Bank</h3>
          <span className="ml-auto text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {questions.length} questions
          </span>
        </div>
        <Table
          columns={columns}
          dataSource={questions}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} questions`,
            className: 'px-6 py-4',
          }}
          scroll={{ x: 1100 }}
          rowClassName="hover:bg-blue-50 transition-colors"
        />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <QuestionCircleOutlined className="text-white text-sm" />
            </div>
            <span>{editingQuestion ? 'Edit Question' : 'Add New Question'}</span>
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
            name="question"
            label={<span className="font-semibold">Question Text</span>}
            rules={[{ required: true, message: 'Please enter the question' }]}
          >
            <TextArea
              rows={3}
              placeholder="Enter the interview question here..."
              className="rounded-lg"
              showCount
              maxLength={500}
            />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="category"
              label={<span className="font-semibold">Category</span>}
              rules={[{ required: true, message: 'Please select a category' }]}
            >
              <Select size="large" className="rounded-lg">
                {['Technical', 'Behavioral', 'Situational', 'General', 'HR'].map(c => (
                  <Option key={c} value={c}>{c}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="difficulty"
              label={<span className="font-semibold">Difficulty</span>}
              rules={[{ required: true, message: 'Please select difficulty' }]}
            >
              <Select size="large" className="rounded-lg">
                <Option value="Easy"><Tag color="green">Easy</Tag></Option>
                <Option value="Medium"><Tag color="orange">Medium</Tag></Option>
                <Option value="Hard"><Tag color="red">Hard</Tag></Option>
              </Select>
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="maxScore"
              label={<span className="font-semibold">Maximum Score</span>}
              rules={[{ required: true, message: 'Please enter max score' }]}
            >
              <Input type="number" min={1} max={100} size="large" placeholder="10" suffix="pts" />
            </Form.Item>

            <Form.Item
              name="isActive"
              label={<span className="font-semibold">Status</span>}
              rules={[{ required: true }]}
            >
              <Select size="large">
                <Option value={true}><Badge status="success" text="Active" /></Option>
                <Option value={false}><Badge status="error" text="Inactive" /></Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item
            name="tags"
            label={<span className="font-semibold">Tags <span className="font-normal text-gray-400">(comma separated)</span></span>}
          >
            <Input size="large" placeholder="e.g., JavaScript, React, Node.js" />
          </Form.Item>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <Button size="large" onClick={() => { setModalVisible(false); form.resetFields(); }}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              className="bg-gradient-to-r from-primary-500 to-secondary-500 border-0 shadow-md px-8"
            >
              {editingQuestion ? 'Update Question' : 'Create Question'}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default QuestionBank;