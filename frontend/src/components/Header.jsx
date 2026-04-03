export default function Header({ tasks }) {
  let totalSubs = 0;
  let doneSubs = 0;
  
  tasks.forEach(t => {
    const subs = t.subtasks || [];
    totalSubs += subs.length;
    doneSubs += subs.filter(s => s.is_done).length;
  });
  
  const pct = totalSubs ? Math.round((doneSubs / totalSubs) * 100) : 0;

  return (
    <header>
      <div className="logo">
        <span className="logo-dot"></span>
        Task<span>Tracker</span>
      </div>
      <div className="header-stats">
        <div className="stat">
          <div className="stat-val">{totalSubs}</div>
          <div className="stat-label">Total</div>
        </div>
        <div className="stat">
          <div className="stat-val">{doneSubs}</div>
          <div className="stat-label">Done</div>
        </div>
        <div className="stat">
          <div className="stat-val">{pct}%</div>
          <div className="stat-label">Progress</div>
        </div>
      </div>
    </header>
  );
}
