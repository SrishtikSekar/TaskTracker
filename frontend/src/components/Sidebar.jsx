export default function Sidebar({ categories, tasks, currentView, setCurrentView }) {
  return (
    <aside>
      <div className="sidebar-title">Views</div>
      <div 
        className={`sidebar-item ${currentView === 'all' ? 'active' : ''}`}
        onClick={() => setCurrentView('all')}
      >
        <span className="icon">🗂</span> All Tasks
        <span className="sidebar-badge accent">{tasks.length}</span>
      </div>
      <div 
        className={`sidebar-item ${currentView === 'inprogress' ? 'active' : ''}`}
        onClick={() => setCurrentView('inprogress')}
      >
        <span className="icon">⚡</span> In Progress
        <span className="sidebar-badge">
          {tasks.filter(t => !(t.is_done && (!t.subtasks || t.subtasks.length === 0 || t.subtasks.every(s => s.is_done)))).length}
        </span>
      </div>
      <div 
        className={`sidebar-item ${currentView === 'done' ? 'active' : ''}`}
        onClick={() => setCurrentView('done')}
      >
        <span className="icon">✅</span> Completed
        <span className="sidebar-badge">{tasks.filter(t => t.is_done && (!t.subtasks || t.subtasks.length === 0 || t.subtasks.every(s => s.is_done))).length}</span>
      </div>
      
      <div className="sidebar-divider"></div>
      
      <div className="sidebar-title">Categories</div>
      {categories.map(c => (
        <div 
          key={c.id}
          className={`sidebar-item ${currentView === `cat-${c.id}` ? 'active' : ''}`}
          onClick={() => setCurrentView(`cat-${c.id}`)}
        >
          <span className="icon">{c.icon}</span> {c.name}
          <span className="sidebar-badge">
            {tasks.filter(t => t.category_id === c.id).length}
          </span>
        </div>
      ))}
      
      <div className="sidebar-divider"></div>
      
      <div className="sidebar-title">Priority</div>
      <div 
        className={`sidebar-item ${currentView === 'p-high' ? 'active' : ''}`}
        onClick={() => setCurrentView('p-high')}
      >
        <span className="icon">🔴</span> High Priority
      </div>
      <div 
        className={`sidebar-item ${currentView === 'p-med' ? 'active' : ''}`}
        onClick={() => setCurrentView('p-med')}
      >
        <span className="icon">🟡</span> Medium
      </div>
      <div 
        className={`sidebar-item ${currentView === 'p-low' ? 'active' : ''}`}
        onClick={() => setCurrentView('p-low')}
      >
        <span className="icon">🟢</span> Low
      </div>
    </aside>
  );
}
