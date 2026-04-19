import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// 生酮绿主题组件
const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl shadow-lg border border-emerald-100 ${className}`}>
    {children}
  </div>
);

const Button = ({ onClick, children, variant = 'primary', className = '' }) => {
  const baseStyle = 'rounded-xl font-bold text-lg shadow-md active:shadow-sm active:translate-y-0.5 transition-all px-6 py-4';
  const variants = {
    primary: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-emerald-200',
    secondary: 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-cyan-200',
    success: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-green-200',
    danger: 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-orange-200',
    ghost: 'bg-gray-100 text-gray-700 shadow-gray-200 hover:bg-gray-200'
  };
  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const IconBadge = ({ icon }) => (
  <span className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center text-xl shadow-lg">
    {icon}
  </span>
);

const ProgressBar = ({ progress }) => (
  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
    <div 
      className="h-full bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 transition-all duration-1000"
      style={{ width: `${Math.min(progress, 100)}%` }}
    />
  </div>
);

function App() {
  const [fastingState, setFastingState] = useState(() => {
    const saved = localStorage.getItem('fastingState');
    return saved ? JSON.parse(saved) : { isFasting: false, startTime: null, targetHours: 168 };
  });
  const [records, setRecords] = useState(() => {
    const saved = localStorage.getItem('ketoRecords');
    return saved ? JSON.parse(saved) : [];
  });
  const [now, setNow] = useState(Date.now());
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [newRecord, setNewRecord] = useState({ weight: '', ketone: '', bloodSugar: '', note: '' });

  useEffect(() => {
    localStorage.setItem('fastingState', JSON.stringify(fastingState));
    localStorage.setItem('ketoRecords', JSON.stringify(records));
  }, [fastingState, records]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const startFasting = () => setFastingState({ isFasting: true, startTime: Date.now(), targetHours: 168 });
  const stopFasting = () => setFastingState({ isFasting: false, startTime: null, targetHours: 168 });

  const addRecord = () => {
    if (!newRecord.weight) return;
    setRecords([{ id: Date.now(), date: new Date().toISOString(), weight: parseFloat(newRecord.weight), ketone: newRecord.ketone ? parseFloat(newRecord.ketone) : null, bloodSugar: newRecord.bloodSugar ? parseFloat(newRecord.bloodSugar) : null, note: newRecord.note }, ...records]);
    setNewRecord({ weight: '', ketone: '', bloodSugar: '', note: '' });
    setShowAddRecord(false);
  };

  const getElapsedTime = () => fastingState.isFasting && fastingState.startTime ? now - fastingState.startTime : 0;
  const elapsedHours = Math.floor(getElapsedTime() / (1000 * 60 * 60));
  const elapsedMinutes = Math.floor((getElapsedTime() % (1000 * 60 * 60)) / (1000 * 60));
  const elapsedSeconds = Math.floor((getElapsedTime() % (1000 * 60)) / 1000);
  const progress = Math.min((elapsedHours / fastingState.targetHours) * 100, 100);
  const formatDate = (isoString) => {
    const date = new Date(isoString);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };
  const chartData = [...records].reverse().slice(-7).map(r => ({ date: formatDate(r.date), weight: r.weight }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 pb-24">
      {/* 顶部 */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white px-6 pt-12 pb-8">
        <div className="flex items-center gap-3">
          <IconBadge icon="⚡" />
          <div>
            <h1 className="text-2xl font-bold">Keto Tracker</h1>
            <p className="text-emerald-100">7-Day Fasting Challenge</p>
          </div>
        </div>
      </div>

      {/* 计时器卡片 */}
      <div className="px-4 -mt-4">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">⏱️</span>
              <span className="font-bold text-gray-800">
                {fastingState.isFasting ? 'FASTING IN PROGRESS' : 'READY TO START'}
              </span>
            </div>
            {fastingState.isFasting && (
              <span className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1 rounded-full text-sm">
                DAY {Math.floor(elapsedHours/24) + 1}/7
              </span>
            )}
          </div>

          {fastingState.isFasting ? (
            <>
              <div className="text-center mb-6">
                <div className="text-5xl font-black text-emerald-600 font-mono tracking-wider">
                  {String(elapsedHours).padStart(2, '0')}:{String(elapsedMinutes).padStart(2, '0')}:{String(elapsedSeconds).padStart(2, '0')}
                </div>
                <p className="text-gray-500 mt-2 font-medium">Time Elapsed</p>
              </div>

              <div className="mb-6">
                <div className="flex justify-between text-sm font-bold text-gray-600 mb-2">
                  <span>Progress {progress.toFixed(1)}%</span>
                  <span>Target: 7 Days</span>
                </div>
                <ProgressBar progress={progress} />
              </div>

              <Button onClick={stopFasting} variant="ghost" className="w-full">
                Stop Fasting
              </Button>
            </>
          ) : (
            <>
              <div className="text-center mb-6 py-4">
                <span className="text-5xl">🥗</span>
                <p className="text-gray-500 mt-3 font-medium">Begin your 7-day ketosis journey</p>
              </div>
              <Button onClick={startFasting} variant="primary" className="w-full">
                START 7-DAY FAST
              </Button>
            </>
          )}
        </Card>
      </div>

      {/* 记录按钮 */}
      <div className="px-4 mt-4">
        <Button onClick={() => setShowAddRecord(true)} variant="secondary" className="w-full">
          <span className="mr-2">+</span> Log Today's Data
        </Button>
      </div>

      {/* 体重趋势 */}
      {records.length > 1 && (
        <div className="px-4 mt-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">📈</span>
              <span className="font-bold text-gray-800 text-lg">Weight Trend</span>
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" fontSize={12} tick={{fill: '#6b7280'}} />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} fontSize={12} tick={{fill: '#6b7280'}} />
                  <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                  <Line type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {/* 历史记录 */}
      <div className="px-4 mt-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">📋</span>
            <span className="font-bold text-gray-800 text-lg">History</span>
          </div>
          {records.length === 0 ? (
            <div className="text-center py-8">
              <span className="text-4xl">📝</span>
              <p className="text-gray-400 mt-2">No records yet. Start your journey!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {records.slice(0, 8).map((record, idx) => (
                <div key={record.id} className={`p-4 rounded-xl flex items-center justify-between ${idx === 0 ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200' : 'bg-gray-50'}`}>
                  <div>
                    <p className="font-bold text-gray-800">{formatDate(record.date)} {idx === 0 && <span className="text-emerald-600 text-sm">LATEST</span>}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {record.ketone && <span className="mr-2">Ketone: {record.ketone}</span>}
                      {record.bloodSugar && <span>Glucose: {record.bloodSugar}</span>}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-emerald-600">{record.weight}<span className="text-sm font-normal text-gray-400">kg</span></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* 生酮指南 */}
      <div className="px-4 mt-4">
        <Card className="p-5 bg-gradient-to-br from-emerald-50 to-green-50">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">💡</span>
            <span className="font-bold text-gray-800 text-lg">Keto Guide</span>
          </div>
          <div className="space-y-3 text-gray-600">
            <div className="flex items-start gap-3">
              <span className="bg-emerald-500 text-white rounded-lg w-6 h-6 flex items-center justify-center text-sm font-bold shrink-0">1</span>
              <p><span className="font-bold text-emerald-600">0.5-3.0 mmol/L</span> = Optimal ketosis</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-teal-500 text-white rounded-lg w-6 h-6 flex items-center justify-center text-sm font-bold shrink-0">2</span>
              <p><span className="font-bold text-teal-600">24h</span> = Glycogen depleted, fat burning starts</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="bg-cyan-500 text-white rounded-lg w-6 h-6 flex items-center justify-center text-sm font-bold shrink-0">3</span>
              <p><span className="font-bold text-cyan-600">2-3L</span> water daily + electrolytes</p>
            </div>
          </div>
        </Card>
      </div>

      {/* 添加记录弹窗 */}
      {showAddRecord && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-2 mb-5">
              <IconBadge icon="+" />
              <h3 className="text-xl font-bold text-gray-800">Log Data</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-gray-700 mb-2">Weight (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={newRecord.weight}
                  onChange={(e) => setNewRecord({...newRecord, weight: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all text-lg font-bold"
                  placeholder="e.g. 75.5"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-2">Ketone</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newRecord.ketone}
                    onChange={(e) => setNewRecord({...newRecord, ketone: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-teal-500 focus:ring-4 focus:ring-teal-100 transition-all"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-2">Glucose</label>
                  <input
                    type="number"
                    step="0.1"
                    value={newRecord.bloodSugar}
                    onChange={(e) => setNewRecord({...newRecord, bloodSugar: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100 transition-all"
                    placeholder="Optional"
                  />
                </div>
              </div>
              
              <div>
                <label className="block font-bold text-gray-700 mb-2">Notes</label>
                <input
                  type="text"
                  value={newRecord.note}
                  onChange={(e) => setNewRecord({...newRecord, note: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all"
                  placeholder="Energy level, hunger, etc."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button onClick={() => setShowAddRecord(false)} variant="ghost" className="flex-1">
                Cancel
              </Button>
              <Button onClick={addRecord} variant="success" className="flex-1">
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 安装提示 */}
      <div className="px-4 mt-6 p-4 bg-emerald-100 rounded-xl text-sm text-emerald-800">
        <p className="font-bold mb-1">📱 Add to Home Screen</p>
        <p>iPhone: Safari → Share → Add to Home Screen</p>
        <p>Android: Chrome → Menu → Add to Home Screen</p>
      </div>
    </div>
  );
}

export default App;