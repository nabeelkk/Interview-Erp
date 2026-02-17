import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftOutlined, CheckCircleOutlined, CloseCircleOutlined,
  UserOutlined, TrophyOutlined, MessageOutlined,
  StarOutlined, EditOutlined,
} from '@ant-design/icons';
import { Button, Input, InputNumber, Progress, Modal, Form, Select, Spin, Tag, Divider } from 'antd';
import { interviewAPI } from '../services/api';
import { formatDateTime, getPerformanceLevel } from '../utils/helpers';
import toast from 'react-hot-toast';

const { TextArea } = Input;
const { Option } = Select;

const InterviewConduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [completeModalVisible, setCompleteModalVisible] = useState(false);
  const [localAnswer, setLocalAnswer] = useState('');
  const [localScore, setLocalScore] = useState(0);
  const [localFeedback, setLocalFeedback] = useState('');
  const [form] = Form.useForm();
  const saveTimer = useRef(null);

  useEffect(() => {
    if (id) fetchInterview();
  }, [id]);

  useEffect(() => {
    const resp = interview?.responses?.[selectedIdx];
    if (resp) {
      setLocalAnswer(resp.answer || '');
      setLocalScore(resp.score || 0);
      setLocalFeedback(resp.feedback || '');
    }
  }, [selectedIdx, interview]);

  const fetchInterview = async () => {
    try {
      setLoading(true);
      const response = await interviewAPI.getById(id);
      setInterview(response.data.data);
    } catch (error) {
      toast.error('Failed to load interview');
      navigate('/interviews');
    } finally {
      setLoading(false);
    }
  };

  const selectedResponse = interview?.responses?.[selectedIdx];

  const handleSave = async () => {
    if (!selectedResponse) return;
    try {
      setSaving(true);
      const res = await interviewAPI.updateResponse(id, selectedResponse._id, {
        answer: localAnswer,
        score: localScore,
        feedback: localFeedback,
        isAnswered: localAnswer.trim().length > 0,
      });
      setInterview(res.data.data);
      toast.success('Saved!');
    } catch (error) {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleAutoSave = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(handleSave, 1500);
  };

  const handleAnswerChange = (e) => {
    setLocalAnswer(e.target.value);
    handleAutoSave();
  };

  const handleScoreChange = (value) => {
    if (value > selectedResponse?.maxScore) {
      toast.error(`Max score is ${selectedResponse.maxScore}`);
      return;
    }
    setLocalScore(value || 0);
    handleAutoSave();
  };

  const handleFeedbackChange = (e) => {
    setLocalFeedback(e.target.value);
    handleAutoSave();
  };

  const handleCompleteInterview = async (values) => {
    try {
      await handleSave();
      await interviewAPI.complete(id, values);
      toast.success('Interview completed successfully!');
      setCompleteModalVisible(false);
      navigate('/interviews');
    } catch (error) {
      toast.error('Failed to complete interview');
    }
  };

  const goToNext = async () => {
    await handleSave();
    if (selectedIdx < (interview?.responses?.length || 0) - 1) {
      setSelectedIdx(selectedIdx + 1);
    }
  };

  const goToPrev = async () => {
    await handleSave();
    if (selectedIdx > 0) setSelectedIdx(selectedIdx - 1);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spin size="large" tip="Loading interview..." />
      </div>
    );
  }

  if (!interview) return null;

  const answeredCount = interview.responses.filter(r => r.isAnswered).length;
  const completionPct = Math.round((answeredCount / interview.responses.length) * 100) || 0;
  const performance = getPerformanceLevel(Number(interview.percentage));

  const performanceStroke = {
    success: { '0%': '#10b981', '100%': '#059669' },
    info: { '0%': '#0ea5e9', '100%': '#0284c7' },
    warning: { '0%': '#f59e0b', '100%': '#d97706' },
    error: { '0%': '#ef4444', '100%': '#dc2626' },
  };

  const scoreColor = localScore >= selectedResponse?.maxScore * 0.8 ? '#10b981'
    : localScore >= selectedResponse?.maxScore * 0.5 ? '#f59e0b'
    : '#ef4444';

  return (
    <div className="space-y-5">
      {/* Back */}
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/interviews')} className="hover:bg-gray-100">
        Back to Interviews
      </Button>

      {/* Candidate Header */}
      <div className="bg-gradient-to-r from-primary-600 via-primary-500 to-secondary-500 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-3xl font-bold border-2 border-white/30">
              {interview.candidateName?.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{interview.candidateName}</h2>
              <p className="text-white/90 font-medium">{interview.position}</p>
              <p className="text-white/70 text-sm mt-1">
                Interviewer: {interview.interviewer} • {formatDateTime(interview.interviewDate)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold">{interview.percentage}%</div>
              <div className="text-white/80 text-sm">Overall Score</div>
              <div className="text-white/90 text-xs mt-1">{interview.totalScore}/{interview.maxTotalScore} pts</div>
            </div>
            <Progress
              type="circle"
              percent={Number(interview.percentage)}
              width={80}
              strokeColor={performanceStroke[performance.color]}
              trailColor="rgba(255,255,255,0.2)"
              format={() => (
                <span className="text-white text-xs font-bold">{performance.label}</span>
              )}
            />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-white/80 text-sm mb-2">
            <span>Interview Progress</span>
            <span>{answeredCount}/{interview.responses.length} answered</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2.5">
            <div
              className="bg-white rounded-full h-2.5 transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Status Badge */}
      {interview.status === 'Completed' && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircleOutlined className="text-green-500 text-2xl" />
          <div>
            <p className="font-semibold text-green-800">Interview Completed</p>
            <p className="text-green-700 text-sm">
              Recommendation: <strong>{interview.recommendation}</strong>
            </p>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Questions Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-md p-4">
            <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wide flex items-center gap-2">
              <StarOutlined className="text-yellow-500" />
              Questions ({interview.responses.length})
            </h3>
            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {interview.responses.map((response, index) => {
                const isSelected = selectedIdx === index;
                const pct = response.maxScore > 0 ? Math.round((response.score / response.maxScore) * 100) : 0;
                return (
                  <div
                    key={response._id}
                    onClick={() => { if (!saving) setSelectedIdx(index); }}
                    className={`p-3 rounded-xl cursor-pointer transition-all duration-200 border-2 ${
                      isSelected
                        ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white border-primary-400 shadow-md'
                        : 'bg-gray-50 hover:bg-gray-100 border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-gray-700'}`}>
                        Q{index + 1}
                      </span>
                      {response.isAnswered ? (
                        <CheckCircleOutlined className={`text-sm ${isSelected ? 'text-white' : 'text-green-500'}`} />
                      ) : (
                        <CloseCircleOutlined className={`text-sm ${isSelected ? 'text-white/70' : 'text-gray-300'}`} />
                      )}
                    </div>
                    <div className="mt-2">
                      <div className={`text-xs ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                        {response.score}/{response.maxScore} pts
                      </div>
                      <div className={`w-full h-1.5 rounded-full mt-1 ${isSelected ? 'bg-white/20' : 'bg-gray-200'}`}>
                        <div
                          className={`h-1.5 rounded-full transition-all ${isSelected ? 'bg-white' : 'bg-primary-500'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Question Detail */}
        <div className="lg:col-span-3 space-y-4">
          {selectedResponse ? (
            <>
              {/* Question Card */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="bg-primary-100 text-primary-700 text-xs font-bold px-2 py-1 rounded-full">
                        Question {selectedIdx + 1} of {interview.responses.length}
                      </span>
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                        Max: {selectedResponse.maxScore} pts
                      </span>
                    </div>
                    <p className="text-gray-800 text-lg font-medium leading-relaxed">
                      {selectedResponse.question}
                    </p>
                  </div>
                </div>
              </div>

              {/* Answer Card */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <MessageOutlined className="text-primary-500" />
                  Candidate's Answer
                </h4>
                <TextArea
                  value={localAnswer}
                  onChange={handleAnswerChange}
                  placeholder="Type the candidate's answer here as they speak..."
                  rows={5}
                  className="rounded-xl text-gray-700"
                  disabled={interview.status === 'Completed'}
                  showCount
                  maxLength={2000}
                />
              </div>

              {/* Score Card */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <TrophyOutlined className="text-yellow-500" />
                  Score This Answer
                </h4>
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                  <div className="flex items-center gap-4">
                    <InputNumber
                      value={localScore}
                      onChange={handleScoreChange}
                      min={0}
                      max={selectedResponse.maxScore}
                      size="large"
                      className="w-28"
                      disabled={interview.status === 'Completed'}
                    />
                    <span className="text-gray-500 font-medium">
                      / {selectedResponse.maxScore} points
                    </span>
                  </div>
                  <div className="flex-1 w-full">
                    <div className="flex justify-between text-sm text-gray-500 mb-1">
                      <span>Score</span>
                      <span className="font-semibold" style={{ color: scoreColor }}>
                        {Math.round((localScore / (selectedResponse.maxScore || 1)) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3">
                      <div
                        className="h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.round((localScore / (selectedResponse.maxScore || 1)) * 100)}%`,
                          backgroundColor: scoreColor,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>0</span>
                      <span>Poor</span>
                      <span>Average</span>
                      <span>Good</span>
                      <span>{selectedResponse.maxScore}</span>
                    </div>
                  </div>
                </div>

                {/* Score Quick Buttons */}
                {interview.status !== 'Completed' && (
                  <div className="flex gap-2 mt-4 flex-wrap">
                    {[0, Math.round(selectedResponse.maxScore * 0.3), Math.round(selectedResponse.maxScore * 0.5), Math.round(selectedResponse.maxScore * 0.7), Math.round(selectedResponse.maxScore * 0.9), selectedResponse.maxScore].map((v, i) => (
                      <button
                        key={i}
                        onClick={() => { setLocalScore(v); handleAutoSave(); }}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all border-2 ${
                          localScore === v
                            ? 'bg-primary-500 text-white border-primary-500'
                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-primary-300'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Feedback Card */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                  <EditOutlined className="text-secondary-500" />
                  Interviewer Feedback
                </h4>
                <TextArea
                  value={localFeedback}
                  onChange={handleFeedbackChange}
                  placeholder="Add your feedback, observations, or notes about this answer..."
                  rows={3}
                  className="rounded-xl"
                  disabled={interview.status === 'Completed'}
                />
              </div>

              {/* Navigation + Save */}
              {interview.status !== 'Completed' && (
                <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                  <div className="flex gap-3">
                    <Button
                      size="large"
                      onClick={goToPrev}
                      disabled={selectedIdx === 0}
                      className="px-6"
                    >
                      ← Previous
                    </Button>
                    <Button
                      size="large"
                      type="primary"
                      onClick={goToNext}
                      disabled={selectedIdx === interview.responses.length - 1}
                      className="bg-primary-500 border-0 px-6"
                    >
                      Next →
                    </Button>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      size="large"
                      onClick={handleSave}
                      loading={saving}
                      className="border-primary-400 text-primary-600 hover:bg-primary-50"
                    >
                      💾 Save
                    </Button>
                    <Button
                      type="primary"
                      size="large"
                      icon={<CheckCircleOutlined />}
                      onClick={() => setCompleteModalVisible(true)}
                      className="bg-gradient-to-r from-green-500 to-green-600 border-0 shadow-lg px-6"
                    >
                      Complete Interview
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-2xl shadow-md p-16 text-center text-gray-400">
              <StarOutlined className="text-6xl mb-4" />
              <p className="text-lg font-medium">Select a question to start</p>
            </div>
          )}
        </div>
      </div>

      {/* Complete Interview Modal */}
      <Modal
        title={
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
              <TrophyOutlined className="text-white text-sm" />
            </div>
            <span>Complete Interview</span>
          </div>
        }
        open={completeModalVisible}
        onCancel={() => setCompleteModalVisible(false)}
        footer={null}
        width={580}
      >
        <Form form={form} layout="vertical" onFinish={handleCompleteInterview} className="mt-4">
          {/* Score Summary */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-5 mb-6 border border-blue-100">
            <h4 className="font-bold text-gray-700 mb-4 text-center">Interview Summary</h4>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-primary-600">{interview.percentage}%</div>
                <div className="text-xs text-gray-500 mt-1">Final Score</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-secondary-600">
                  {interview.totalScore}/{interview.maxTotalScore}
                </div>
                <div className="text-xs text-gray-500 mt-1">Points</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">{answeredCount}/{interview.responses.length}</div>
                <div className="text-xs text-gray-500 mt-1">Answered</div>
              </div>
            </div>
            <div className="mt-4 text-center">
              <span className={`inline-flex px-4 py-1.5 rounded-full text-sm font-semibold ${
                performance.color === 'success' ? 'bg-green-100 text-green-700' :
                performance.color === 'info' ? 'bg-blue-100 text-blue-700' :
                performance.color === 'warning' ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }`}>
                {performance.label} Performance
              </span>
            </div>
          </div>

          <Form.Item
            name="recommendation"
            label={<span className="font-semibold">Final Recommendation</span>}
            rules={[{ required: true, message: 'Please select a recommendation' }]}
            initialValue="Pending"
          >
            <Select size="large">
              <Option value="Strongly Recommended">
                <Tag color="green">⭐ Strongly Recommended</Tag>
              </Option>
              <Option value="Recommended">
                <Tag color="blue">👍 Recommended</Tag>
              </Option>
              <Option value="Maybe">
                <Tag color="orange">🤔 Maybe</Tag>
              </Option>
              <Option value="Not Recommended">
                <Tag color="red">👎 Not Recommended</Tag>
              </Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="overallFeedback"
            label={<span className="font-semibold">Overall Feedback</span>}
          >
            <TextArea
              rows={5}
              placeholder="Summarize the candidate's overall performance, strengths, weaknesses..."
              className="rounded-xl"
              showCount
              maxLength={1000}
            />
          </Form.Item>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100">
            <Button size="large" onClick={() => setCompleteModalVisible(false)}>Cancel</Button>
            <Button
              type="primary" htmlType="submit" size="large"
              className="bg-gradient-to-r from-green-500 to-green-600 border-0 shadow-md px-8"
            >
              ✅ Finalize & Complete
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default InterviewConduct;