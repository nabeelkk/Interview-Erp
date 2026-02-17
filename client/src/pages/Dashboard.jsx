import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  UserOutlined,
  QuestionCircleOutlined,
  FileTextOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Card, Spin, Progress, Statistic } from 'antd';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { candidateAPI, questionAPI, interviewAPI } from '../services/api';
import { formatDateTime, getPerformanceLevel } from '../utils/helpers';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    candidates: { total: 0, byStatus: [] },
    questions: { total: 0, active: 0, byCategory: [], byDifficulty: [] },
    interviews: {
      total: 0, completed: 0, inProgress: 0,
      averageScore: 0, recentInterviews: []
    },
  });

  const COLORS = ['#0ea5e9', '#a855f7', '#10b981', '#f59e0b', '#ef4444'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [candidatesRes, questionsRes, interviewsRes] = await Promise.all([
        candidateAPI.getStats(),
        questionAPI.getStats(),
        interviewAPI.getStats(),
      ]);
      setStats({
        candidates: candidatesRes.data.data,
        questions: questionsRes.data.data,
        interviews: interviewsRes.data.data,
      });
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Candidates',
      value: stats.candidates.total,
      icon: <UserOutlined className="text-4xl" />,
      color: 'from-blue-500 to-blue-700',
      bg: 'bg-blue-50',
      link: '/candidates',
    },
    {
      title: 'Total Questions',
      value: stats.questions.total,
      icon: <QuestionCircleOutlined className="text-4xl" />,
      color: 'from-purple-500 to-purple-700',
      bg: 'bg-purple-50',
      link: '/questions',
    },
    {
      title: 'Total Interviews',
      value: stats.interviews.total,
      icon: <FileTextOutlined className="text-4xl" />,
      color: 'from-green-500 to-green-700',
      bg: 'bg-green-50',
      link: '/interviews',
    },
    {
      title: 'Avg. Score',
      value: `${stats.interviews.averageScore}%`,
      icon: <TrophyOutlined className="text-4xl" />,
      color: 'from-orange-500 to-orange-700',
      bg: 'bg-orange-50',
      link: '/leaderboard',
    },
  ];

  const statusCardData = [
    {
      title: 'Completed',
      value: stats.interviews.completed,
      icon: <CheckCircleOutlined />,
      color: 'text-green-600',
      bg: 'bg-green-100',
    },
    {
      title: 'In Progress',
      value: stats.interviews.inProgress,
      icon: <SyncOutlined spin />,
      color: 'text-blue-600',
      bg: 'bg-blue-100',
    },
    {
      title: 'Active Questions',
      value: stats.questions.active,
      icon: <QuestionCircleOutlined />,
      color: 'text-purple-600',
      bg: 'bg-purple-100',
    },
    {
      title: 'Total Candidates',
      value: stats.candidates.total,
      icon: <TeamOutlined />,
      color: 'text-orange-600',
      bg: 'bg-orange-100',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" tip="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Main Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Link key={index} to={stat.link}>
            <div className={`bg-gradient-to-br ${stat.color} text-white rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:scale-105 transform transition-all duration-300 cursor-pointer`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium mb-2">{stat.title}</p>
                  <p className="text-4xl font-bold">{stat.value}</p>
                </div>
                <div className="opacity-20 text-6xl">{stat.icon}</div>
              </div>
              <div className="mt-4 text-white/70 text-xs">Click to view all →</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statusCardData.map((item, index) => (
          <div key={index} className="bg-white rounded-xl p-4 shadow-md hover:shadow-lg transition-shadow">
            <div className={`w-10 h-10 ${item.bg} rounded-lg flex items-center justify-center ${item.color} text-xl mb-3`}>
              {item.icon}
            </div>
            <p className="text-2xl font-bold text-gray-800">{item.value}</p>
            <p className="text-sm text-gray-500 mt-1">{item.title}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Candidate Status Chart */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Candidate Status Distribution</h3>
          {stats.candidates.byStatus && stats.candidates.byStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={stats.candidates.byStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="_id"
                  label={({ _id, count }) => `${_id}: ${count}`}
                >
                  {stats.candidates.byStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400">
              <div className="text-center">
                <UserOutlined className="text-5xl mb-3" />
                <p>No candidate data yet</p>
              </div>
            </div>
          )}
        </div>

        {/* Questions by Category Chart */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Questions by Category</h3>
          {stats.questions.byCategory && stats.questions.byCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.questions.byCategory} barSize={35}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                />
                <Bar dataKey="count" name="Questions" radius={[6, 6, 0, 0]}>
                  {stats.questions.byCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-400">
              <div className="text-center">
                <QuestionCircleOutlined className="text-5xl mb-3" />
                <p>No question data yet</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Difficulty Distribution */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Questions by Difficulty</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {['Easy', 'Medium', 'Hard'].map((level) => {
            const count = stats.questions.byDifficulty?.find(d => d._id === level)?.count || 0;
            const total = stats.questions.total || 1;
            const pct = Math.round((count / total) * 100);
            const colors = { Easy: '#10b981', Medium: '#f59e0b', Hard: '#ef4444' };
            return (
              <div key={level} className="flex items-center gap-4">
                <Progress
                  type="circle"
                  percent={pct}
                  width={80}
                  strokeColor={colors[level]}
                  format={() => `${count}`}
                />
                <div>
                  <p className="font-semibold text-gray-700">{level}</p>
                  <p className="text-sm text-gray-500">{count} questions</p>
                  <p className="text-xs text-gray-400">{pct}% of total</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Interviews */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-800">Recent Interviews</h3>
          <Link to="/interviews" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
            View All →
          </Link>
        </div>
        <div className="space-y-3">
          {stats.interviews.recentInterviews && stats.interviews.recentInterviews.length > 0 ? (
            stats.interviews.recentInterviews.map((interview) => {
              const performance = getPerformanceLevel(interview.percentage);
              const performanceColors = {
                success: 'bg-green-100 text-green-700',
                info: 'bg-blue-100 text-blue-700',
                warning: 'bg-yellow-100 text-yellow-700',
                error: 'bg-red-100 text-red-700',
              };
              return (
                <div
                  key={interview._id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-lg">
                      {interview.candidateName?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{interview.candidateName}</p>
                      <p className="text-sm text-gray-500">{interview.position}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                        <ClockCircleOutlined /> {formatDateTime(interview.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Progress
                      type="circle"
                      percent={Number(interview.percentage)}
                      width={55}
                      strokeColor={
                        performance.color === 'success' ? '#10b981' :
                        performance.color === 'info' ? '#0ea5e9' :
                        performance.color === 'warning' ? '#f59e0b' : '#ef4444'
                      }
                      format={p => `${p}%`}
                    />
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${performanceColors[performance.color]}`}>
                      {performance.label}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 text-gray-400">
              <FileTextOutlined className="text-5xl mb-3" />
              <p className="text-lg font-medium">No interviews yet</p>
              <p className="text-sm">Start your first interview to see data here</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/candidates">
            <button className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2">
              <UserOutlined /> Add New Candidate
            </button>
          </Link>
          <Link to="/questions">
            <button className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2">
              <QuestionCircleOutlined /> Manage Questions
            </button>
          </Link>
          <Link to="/interviews">
            <button className="w-full py-4 px-6 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2">
              <FileTextOutlined /> Start Interview
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;