import React, { useState, useEffect } from 'react';
import {
  TrophyOutlined, CrownOutlined, FireOutlined,
  StarFilled, RiseOutlined, UserOutlined,
} from '@ant-design/icons';
import { Select, Spin, Progress, Tag, Card } from 'antd';
import { interviewAPI } from '../services/api';
import { formatDateTime, getPerformanceLevel } from '../utils/helpers';
import toast from 'react-hot-toast';

const { Option } = Select;

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ limit: 20 });

  useEffect(() => {
    fetchLeaderboard();
  }, [filters]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await interviewAPI.getLeaderboard(filters);
      setLeaderboard(response.data.data);
    } catch (error) {
      toast.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getPerformanceBadge = (percentage) => {
    const p = getPerformanceLevel(percentage);
    const styles = {
      success: 'bg-green-100 text-green-700 border-green-200',
      info: 'bg-blue-100 text-blue-700 border-blue-200',
      warning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      error: 'bg-red-100 text-red-700 border-red-200',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${styles[p.color]}`}>
        {p.label}
      </span>
    );
  };

  const getRankStyle = (index) => {
    if (index === 0) return { card: 'border-2 border-yellow-400 shadow-yellow-200 shadow-xl bg-gradient-to-br from-yellow-50 to-orange-50', badge: 'bg-gradient-to-br from-yellow-400 to-yellow-600', text: 'text-yellow-500' };
    if (index === 1) return { card: 'border-2 border-gray-300 shadow-gray-200 shadow-xl bg-gradient-to-br from-gray-50 to-slate-50', badge: 'bg-gradient-to-br from-gray-400 to-gray-600', text: 'text-gray-400' };
    if (index === 2) return { card: 'border-2 border-amber-500 shadow-amber-200 shadow-lg bg-gradient-to-br from-amber-50 to-orange-50', badge: 'bg-gradient-to-br from-amber-500 to-amber-700', text: 'text-amber-500' };
    return { card: 'bg-white', badge: 'bg-gradient-to-br from-primary-500 to-secondary-500', text: 'text-primary-500' };
  };

  const getAvatarColor = (name) => {
    const colors = ['#0ea5e9', '#a855f7', '#10b981', '#f59e0b', '#ef4444'];
    return colors[(name?.charCodeAt(0) || 0) % colors.length];
  };

  const getRankIcon = (index) => {
    if (index === 0) return <CrownOutlined className="text-yellow-500 text-2xl" />;
    if (index === 1) return <TrophyOutlined className="text-gray-400 text-xl" />;
    if (index === 2) return <TrophyOutlined className="text-amber-500 text-xl" />;
    return <span className="text-gray-400 font-bold text-lg">#{index + 1}</span>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" tip="Loading leaderboard..." />
      </div>
    );
  }

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
              <TrophyOutlined className="text-3xl text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Leaderboard</h1>
              <p className="text-white/80">Top performers ranked by interview score</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Select
              placeholder="Show"
              value={filters.limit}
              onChange={(value) => setFilters({ ...filters, limit: value })}
              className="w-28"
              size="large"
            >
              <Option value={5}>Top 5</Option>
              <Option value={10}>Top 10</Option>
              <Option value={20}>Top 20</Option>
              <Option value={50}>Top 50</Option>
            </Select>
          </div>
        </div>

        {/* Summary Stats */}
        {leaderboard.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold">{leaderboard.length}</div>
              <div className="text-white/70 text-xs mt-1">Total Ranked</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold">
                {leaderboard[0]?.percentage || 0}%
              </div>
              <div className="text-white/70 text-xs mt-1">Highest Score</div>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <div className="text-2xl font-bold">
                {leaderboard.length > 0
                  ? Math.round(leaderboard.reduce((acc, l) => acc + Number(l.percentage), 0) / leaderboard.length)
                  : 0}%
              </div>
              <div className="text-white/70 text-xs mt-1">Average Score</div>
            </div>
          </div>
        )}
      </div>

      {/* Podium (Top 3) */}
      {top3.length >= 1 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
          {/* 2nd Place */}
          <div className="order-2 md:order-1 md:mt-8">
            {top3[1] ? (
              <div className={`rounded-2xl p-6 shadow-lg ${getRankStyle(1).card} transition-all hover:scale-105`}>
                <div className="text-center space-y-3">
                  <div className="flex justify-center">{getRankIcon(1)}</div>
                  <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white text-2xl font-bold shadow-lg"
                    style={{ backgroundColor: getAvatarColor(top3[1].candidateName) }}>
                    {top3[1].candidateName?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-lg">{top3[1].candidateName}</p>
                    <p className="text-gray-500 text-sm">{top3[1].position}</p>
                  </div>
                  <Progress type="circle" percent={Number(top3[1].percentage)} width={80} strokeColor="#9ca3af" />
                  <div className="text-gray-600 text-sm font-medium">
                    {top3[1].totalScore}/{top3[1].maxTotalScore} pts
                  </div>
                  {getPerformanceBadge(top3[1].percentage)}
                </div>
              </div>
            ) : <div />}
          </div>

          {/* 1st Place */}
          <div className="order-1 md:order-2">
            {top3[0] && (
              <div className={`rounded-2xl p-6 shadow-2xl ${getRankStyle(0).card} transition-all hover:scale-105 relative`}>
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                    🏆 TOP PERFORMER
                  </div>
                </div>
                <div className="text-center space-y-3 mt-2">
                  <div className="flex justify-center">{getRankIcon(0)}</div>
                  <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white text-3xl font-bold shadow-xl border-4 border-yellow-300"
                    style={{ backgroundColor: getAvatarColor(top3[0].candidateName) }}>
                    {top3[0].candidateName?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-xl">{top3[0].candidateName}</p>
                    <p className="text-gray-500 text-sm">{top3[0].position}</p>
                  </div>
                  <Progress type="circle" percent={Number(top3[0].percentage)} width={100} strokeColor={{ '0%': '#fbbf24', '100%': '#d97706' }} />
                  <div className="text-gray-600 text-sm font-medium">
                    {top3[0].totalScore}/{top3[0].maxTotalScore} pts
                  </div>
                  {getPerformanceBadge(top3[0].percentage)}
                </div>
              </div>
            )}
          </div>

          {/* 3rd Place */}
          <div className="order-3 md:mt-12">
            {top3[2] ? (
              <div className={`rounded-2xl p-6 shadow-lg ${getRankStyle(2).card} transition-all hover:scale-105`}>
                <div className="text-center space-y-3">
                  <div className="flex justify-center">{getRankIcon(2)}</div>
                  <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white text-2xl font-bold shadow-lg"
                    style={{ backgroundColor: getAvatarColor(top3[2].candidateName) }}>
                    {top3[2].candidateName?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-gray-800 text-lg">{top3[2].candidateName}</p>
                    <p className="text-gray-500 text-sm">{top3[2].position}</p>
                  </div>
                  <Progress type="circle" percent={Number(top3[2].percentage)} width={80} strokeColor="#d97706" />
                  <div className="text-gray-600 text-sm font-medium">
                    {top3[2].totalScore}/{top3[2].maxTotalScore} pts
                  </div>
                  {getPerformanceBadge(top3[2].percentage)}
                </div>
              </div>
            ) : <div />}
          </div>
        </div>
      )}

      {/* Full Rankings Table */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
          <FireOutlined className="text-orange-500 text-xl" />
          <h3 className="font-bold text-gray-800 text-lg">Complete Rankings</h3>
          <span className="ml-auto text-sm text-gray-400">{leaderboard.length} candidates ranked</span>
        </div>

        {leaderboard.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <TrophyOutlined className="text-6xl mb-4" />
            <p className="text-xl font-medium">No completed interviews yet</p>
            <p className="text-sm mt-2">Conduct and complete interviews to see rankings here</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {leaderboard.map((item, index) => {
              const rankStyle = getRankStyle(index);
              const performance = getPerformanceLevel(Number(item.percentage));
              const strokeColors = {
                success: '#10b981', info: '#0ea5e9', warning: '#f59e0b', error: '#ef4444',
              };
              return (
                <div
                  key={item._id}
                  className={`flex items-center gap-4 px-6 py-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200 ${index < 3 ? 'bg-gradient-to-r from-gray-50/60 to-white' : ''}`}
                >
                  {/* Rank */}
                  <div className={`w-12 h-12 rounded-full ${rankStyle.badge} text-white flex items-center justify-center font-bold text-lg shadow-md flex-shrink-0`}>
                    {index < 3 ? (
                      index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'
                    ) : (
                      index + 1
                    )}
                  </div>

                  {/* Avatar */}
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm"
                    style={{ backgroundColor: getAvatarColor(item.candidateName) }}
                  >
                    {item.candidateName?.charAt(0)}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-gray-800 text-base">{item.candidateName}</p>
                      {index === 0 && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-semibold">Best Candidate</span>}
                    </div>
                    <p className="text-gray-500 text-sm truncate">{item.position}</p>
                    <p className="text-gray-400 text-xs mt-0.5">{formatDateTime(item.interviewDate)}</p>
                  </div>

                  {/* Score Progress */}
                  <div className="hidden md:flex items-center gap-3 w-40">
                    <div className="flex-1">
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>{item.totalScore} pts</span>
                        <span>{item.maxTotalScore} max</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${item.percentage}%`,
                            backgroundColor: strokeColors[performance.color],
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Percentage Circle */}
                  <div className="flex-shrink-0">
                    <Progress
                      type="circle"
                      percent={Number(item.percentage)}
                      width={58}
                      strokeColor={strokeColors[performance.color]}
                      format={p => <span className="text-xs font-bold">{p}%</span>}
                    />
                  </div>

                  {/* Performance Badge */}
                  <div className="flex-shrink-0 hidden sm:block">
                    {getPerformanceBadge(item.percentage)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;