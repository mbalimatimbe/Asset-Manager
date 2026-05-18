import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Brain,
  GraduationCap,
  MessageSquare,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  BookOpen,
  Users,
  Filter,
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  ReferenceLine,
  LabelList,
} from 'recharts';

const positiveWords = [
  'good','great','excellent','amazing','happy','love','enjoy','fantastic',
  'motivated','supportive','successful','confident','interesting','helpful',
  'easy','fun','productive','improved','positive','excited',
];

const negativeWords = [
  'bad','stress','stressed','difficult','hard','confused','sad','anxious',
  'worried','frustrated','depressed','overwhelmed','boring','tired','angry',
  'fail','failing','negative','pressure','exhausted',
];

const sampleData = [
  { id: 1, course: 'Computer Science', feedback: 'The programming lectures are interesting and the tutor is very supportive.' },
  { id: 2, course: 'Business Management', feedback: 'I am stressed about the assignments and deadlines this semester.' },
  { id: 3, course: 'Information Systems', feedback: 'The project work is amazing and I feel confident in my skills.' },
  { id: 4, course: 'Engineering', feedback: 'The workload is overwhelming and difficult to manage.' },
  { id: 5, course: 'Education', feedback: 'The lecturers are helpful and classes are enjoyable.' },
];

const COLORS = ['#10b981', '#facc15', '#ef4444'];

interface FeedbackEntry {
  id: number;
  course: string;
  feedback: string;
  score?: number;
  sentiment?: string;
}

function analyzeSentiment(text: string) {
  const words = text.toLowerCase().split(/\W+/);
  let score = 0;
  words.forEach((word) => {
    if (positiveWords.includes(word)) score += 1;
    if (negativeWords.includes(word)) score -= 1;
  });
  let sentiment = 'Neutral';
  if (score > 0) sentiment = 'Positive';
  if (score < 0) sentiment = 'Negative';
  return { score, sentiment };
}

export default function SentimentAnalysis() {
  const [feedback, setFeedback] = useState('');
  const [course, setCourse] = useState('');
  const [dataset, setDataset] = useState<FeedbackEntry[]>(sampleData);
  const [selectedCourse, setSelectedCourse] = useState('All');

  const handleAnalyze = () => {
    if (!feedback.trim()) return;
    const analysis = analyzeSentiment(feedback);
    const newEntry: FeedbackEntry = {
      id: dataset.length + 1,
      course: course.trim() || 'Student Submission',
      feedback,
      ...analysis,
    };
    setDataset((prev) => [...prev, newEntry]);
    setFeedback('');
    setCourse('');
  };

  const processedData = useMemo(() => {
    return dataset.map((item) => {
      const result = analyzeSentiment(item.feedback);
      return {
        ...item,
        score: item.score !== undefined ? item.score : result.score,
        sentiment: item.sentiment || result.sentiment,
      };
    });
  }, [dataset]);

  const courseOptions = useMemo(() => {
    const courses = Array.from(new Set(processedData.map((i) => i.course))).sort();
    return ['All', ...courses];
  }, [processedData]);

  const filteredData = useMemo(() => {
    if (selectedCourse === 'All') return processedData;
    return processedData.filter((i) => i.course === selectedCourse);
  }, [processedData, selectedCourse]);

  const sentimentCounts = useMemo(() => {
    const counts = { Positive: 0, Neutral: 0, Negative: 0 };
    filteredData.forEach((item) => {
      counts[item.sentiment as keyof typeof counts]++;
    });
    return [
      { name: 'Positive', value: counts.Positive },
      { name: 'Neutral', value: counts.Neutral },
      { name: 'Negative', value: counts.Negative },
    ];
  }, [filteredData]);

  const trendData = filteredData.map((item, index) => ({
    name: `#${index + 1}`,
    score: item.score,
  }));

  const overallScore = filteredData.length > 0
    ? (filteredData.reduce((sum, i) => sum + (i.score ?? 0), 0) / filteredData.length).toFixed(2)
    : '0.00';

  const courseComparisonData = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    processedData.forEach((item) => {
      if (!map[item.course]) map[item.course] = { total: 0, count: 0 };
      map[item.course].total += item.score ?? 0;
      map[item.course].count += 1;
    });
    return Object.entries(map)
      .map(([course, { total, count }]) => ({
        course: course.length > 14 ? course.slice(0, 13) + '…' : course,
        fullCourse: course,
        avg: parseFloat((total / count).toFixed(2)),
      }))
      .sort((a, b) => b.avg - a.avg);
  }, [processedData]);

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="bg-white rounded-3xl shadow-md p-6 md:p-8 border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-100 p-4 rounded-2xl flex-shrink-0">
              <GraduationCap className="w-10 h-10 text-indigo-600" />
            </div>
            <div>
              <h1 className="text-2xl md:text-4xl font-bold text-slate-800">
                University Student Sentiment Analysis Tool
              </h1>
              <p className="text-slate-500 mt-1 text-sm md:text-base">
                Analyze student feedback, identify emotional trends, and generate actionable data insights.
              </p>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Input Panel */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200">
              <div className="flex items-center gap-3 mb-5">
                <Brain className="w-6 h-6 text-purple-600 flex-shrink-0" />
                <h2 className="text-xl font-semibold text-slate-800">Analyze Feedback</h2>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="Course name (optional)"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm"
                />
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Enter student feedback here..."
                  className="w-full h-36 p-4 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none text-sm"
                />
              </div>

              <button
                onClick={handleAnalyze}
                disabled={!feedback.trim()}
                className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-2xl font-semibold transition-colors text-sm"
              >
                Run Sentiment Analysis
              </button>
            </div>

            {/* Indicators */}
            <div className="space-y-3">
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <h3 className="font-semibold text-emerald-700 text-sm">Positive Indicators</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Detects positive learning experiences, motivation, satisfaction, and engagement.
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {['happy', 'great', 'helpful', 'motivated', 'confident', 'amazing'].map((w) => (
                    <span key={w} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">{w}</span>
                  ))}
                </div>
              </div>

              <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <h3 className="font-semibold text-red-700 text-sm">Negative Indicators</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Detects stress, burnout, frustration, anxiety, and workload concerns.
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {['stressed', 'anxious', 'overwhelmed', 'failing', 'tired', 'frustrated'].map((w) => (
                    <span key={w} className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{w}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right panel */}
          <div className="lg:col-span-2 space-y-6">

            {/* Course Filter */}
            <div className="bg-white rounded-3xl shadow-md px-6 py-4 border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-slate-500">
                  <Filter className="w-4 h-4" />
                  <span className="text-sm font-medium">Filter by course:</span>
                </div>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-slate-300 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer"
                >
                  {courseOptions.map((c) => (
                    <option key={c} value={c}>{c === 'All' ? 'All Courses' : c}</option>
                  ))}
                </select>
                {selectedCourse !== 'All' && (
                  <button
                    onClick={() => setSelectedCourse('All')}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
                  >
                    Clear
                  </button>
                )}
                <span className="ml-auto text-xs text-slate-400">
                  {filteredData.length} of {processedData.length} entries
                </span>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm">Total Feedback</p>
                    <h3 className="text-3xl font-bold text-slate-800 mt-1">{filteredData.length}</h3>
                  </div>
                  <div className="bg-indigo-100 p-3 rounded-2xl">
                    <MessageSquare className="w-7 h-7 text-indigo-500" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm">Positive</p>
                    <h3 className="text-3xl font-bold text-emerald-600 mt-1">{sentimentCounts[0].value}</h3>
                  </div>
                  <div className="bg-emerald-100 p-3 rounded-2xl">
                    <TrendingUp className="w-7 h-7 text-emerald-500" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-500 text-sm">Negative</p>
                    <h3 className="text-3xl font-bold text-red-600 mt-1">{sentimentCounts[2].value}</h3>
                  </div>
                  <div className="bg-red-100 p-3 rounded-2xl">
                    <Users className="w-7 h-7 text-red-500" />
                  </div>
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold text-slate-800">Sentiment Distribution</h2>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={sentimentCounts}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      dataKey="value"
                      label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                    >
                      {sentimentCounts.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-2">
                  {sentimentCounts.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                      <span className="text-xs text-slate-600">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold text-slate-800">Sentiment Score Trend</h2>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-sm text-slate-500">Avg Score:</span>
                  <span className={`text-sm font-bold ${Number(overallScore) > 0 ? 'text-emerald-600' : Number(overallScore) < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                    {overallScore}
                  </span>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#4f46e5"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#4f46e5' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Course Comparison Bar Chart */}
            <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200">
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-semibold text-slate-800">Course Comparison</h2>
              </div>
              <p className="text-xs text-slate-400 mb-5">Average sentiment score per course — all submissions</p>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={courseComparisonData} margin={{ top: 20, right: 16, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="course" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(value: number) => [value > 0 ? `+${value}` : value, 'Avg Score']}
                    labelFormatter={(label: string) => {
                      const entry = courseComparisonData.find((d) => d.course === label);
                      return entry?.fullCourse ?? label;
                    }}
                  />
                  <ReferenceLine y={0} stroke="#cbd5e1" strokeWidth={1.5} />
                  <Bar dataKey="avg" radius={[6, 6, 0, 0]}>
                    <LabelList
                      dataKey="avg"
                      position="top"
                      formatter={(v: number) => (v > 0 ? `+${v}` : v)}
                      style={{ fontSize: 11, fontWeight: 600 }}
                    />
                    {courseComparisonData.map((entry, index) => (
                      <Cell
                        key={`bar-${index}`}
                        fill={entry.avg > 0 ? '#10b981' : entry.avg < 0 ? '#ef4444' : '#facc15'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-5 mt-3">
                {[['#10b981', 'Positive avg'], ['#facc15', 'Neutral avg'], ['#ef4444', 'Negative avg']].map(([color, label]) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                    <span className="text-xs text-slate-500">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Data Insights */}
            <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200">
              <div className="flex items-center gap-2 mb-5">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <h2 className="text-xl font-semibold text-slate-800">Data Insights</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <h3 className="font-bold text-base mb-2 text-slate-800">Project Objective</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Help universities understand student emotions, identify academic stress patterns,
                    and improve learning support systems using sentiment analysis and data visualization.
                  </p>
                </div>
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <h3 className="font-bold text-base mb-2 text-slate-800">Key Insights Generated</h3>
                  <ul className="list-disc ml-4 text-sm text-slate-600 space-y-1.5">
                    <li>Tracks positive and negative academic experiences.</li>
                    <li>Identifies stress-related student concerns.</li>
                    <li>Supports early intervention for student wellbeing.</li>
                    <li>Measures student engagement and satisfaction trends.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Feedback Table */}
            <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200 overflow-auto">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold text-slate-800">Student Feedback Dataset</h2>
                <span className="text-sm text-slate-500">{filteredData.length} entries</span>
              </div>
              <table className="w-full border-collapse min-w-[500px]">
                <thead>
                  <tr className="bg-slate-100 text-left">
                    <th className="p-3 text-sm font-semibold text-slate-700 rounded-l-xl">Course</th>
                    <th className="p-3 text-sm font-semibold text-slate-700">Feedback</th>
                    <th className="p-3 text-sm font-semibold text-slate-700">Sentiment</th>
                    <th className="p-3 text-sm font-semibold text-slate-700 rounded-r-xl">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item, index) => (
                    <tr
                      key={item.id}
                      className={`border-b border-slate-100 transition-colors hover:bg-slate-50 ${index >= 5 ? 'animate-fade-in' : ''}`}
                    >
                      <td className="p-3 font-medium text-sm text-slate-800 whitespace-nowrap">{item.course}</td>
                      <td className="p-3 text-sm text-slate-600 max-w-xs">{item.feedback}</td>
                      <td className="p-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.sentiment === 'Positive'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.sentiment === 'Negative'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {item.sentiment}
                        </span>
                      </td>
                      <td className={`p-3 font-bold text-sm ${
                        (item.score ?? 0) > 0 ? 'text-emerald-600' :
                        (item.score ?? 0) < 0 ? 'text-red-600' : 'text-slate-600'
                      }`}>
                        {(item.score ?? 0) > 0 ? '+' : ''}{item.score ?? 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
