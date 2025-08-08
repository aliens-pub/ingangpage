interface StatsPanelProps {
  totalGroups: number;
}

export default function StatsPanel({ totalGroups }: StatsPanelProps) {
  // Mock data for demonstration
  const activeUsers = Math.max(1, totalGroups);
  const completedLectures = totalGroups * 3 + Math.floor(Math.random() * 10);

  return (
    <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6" data-testid="stats-panel">
      
      <div className="glass-morphism rounded-xl p-6 text-center">
        <div className="text-3xl font-bold text-cyan-400 mb-2" data-testid="stat-total-groups">
          {totalGroups}
        </div>
        <div className="text-gray-300 text-sm">총 강의 그룹</div>
      </div>
      
      <div className="glass-morphism rounded-xl p-6 text-center">
        <div className="text-3xl font-bold text-green-400 mb-2" data-testid="stat-active-users">
          {activeUsers}
        </div>
        <div className="text-gray-300 text-sm">현재 접속자</div>
      </div>
      
      <div className="glass-morphism rounded-xl p-6 text-center">
        <div className="text-3xl font-bold text-purple-400 mb-2" data-testid="stat-completed-lectures">
          {completedLectures}
        </div>
        <div className="text-gray-300 text-sm">완료된 강의</div>
      </div>
      
    </div>
  );
}
