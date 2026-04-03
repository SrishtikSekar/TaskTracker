import { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import TaskCard from './components/TaskCard';
import TaskModal from './components/TaskModal';
import api from './api';

export default function App() {
  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [currentView, setCurrentView] = useState('all');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [isModalOpen, setModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      const cats = await api.get('/categories');
      setCategories(cats.data);
      const tsks = await api.get('/tasks');
      setTasks(tsks.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getFilteredTasks = () => {
    let t = [...tasks];
    
    const isFullyCompleted = x => x.is_done && (!x.subtasks || x.subtasks.length === 0 || x.subtasks.every(s => s.is_done));
    
    if (currentView === 'done') t = t.filter(x => isFullyCompleted(x));
    else if (currentView === 'inprogress') t = t.filter(x => !isFullyCompleted(x));
    else if (currentView.startsWith('cat-')) {
      const catId = parseInt(currentView.replace('cat-', ''));
      t = t.filter(x => x.category_id === catId);
    } else if (currentView === 'p-high') t = t.filter(x => x.priority === 'high');
    else if (currentView === 'p-med') t = t.filter(x => x.priority === 'med');
    else if (currentView === 'p-low') t = t.filter(x => x.priority === 'low');
    
    if (currentFilter === 'todo') t = t.filter(x => !x.is_done);
    else if (currentFilter === 'done') t = t.filter(x => x.is_done);
    
    return t;
  };

  const filteredTasks = getFilteredTasks();

  const getPageTitle = () => {
    if (currentView === 'all') return ['All', 'Tasks'];
    if (currentView === 'done') return ['Completed', 'Tasks'];
    if (currentView === 'inprogress') return ['In', 'Progress'];
    if (currentView.startsWith('cat-')) {
      const c = categories.find(c => c.id === parseInt(currentView.replace('cat-', '')));
      if (c) {
        const words = c.name.split(' ');
        const last = words.pop();
        return [words.join(' '), last];
      }
    }
    if (currentView === 'p-high') return ['High', 'Priority'];
    if (currentView === 'p-med') return ['Medium', 'Priority'];
    if (currentView === 'p-low') return ['Low', 'Priority'];
    return ['All', 'Tasks'];
  };

  const [t1, t2] = getPageTitle();

  return (
    <>
      <Header tasks={tasks} />
      <div className="app">
        <Sidebar 
          categories={categories} 
          tasks={tasks} 
          currentView={currentView} 
          setCurrentView={setCurrentView} 
        />
        <main>
          <div className="main-header">
            <div>
              <div className="page-title">{t1} {t2 && <span>{t2}</span>}</div>
            </div>
            <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap'}}>
              {currentView !== 'inprogress' && currentView !== 'done' && (
                <button className="btn btn-primary" onClick={() => setModalOpen(true)}>+ New Item</button>
              )}
            </div>
          </div>

          <div className="progress-block">
            <div className="progress-row">
              <span className="progress-label">Overall Completion</span>
              <span className="progress-pct">
                {tasks.length ? Math.round(tasks.reduce((acc, t) => acc + (t.subtasks||[]).filter(s=>s.is_done).length, 0) / (tasks.reduce((acc, t) => acc + (t.subtasks||[]).length, 0) || 1) * 100 || 0) : 0}%
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${tasks.length ? Math.round(tasks.reduce((acc, t) => acc + (t.subtasks||[]).filter(s=>s.is_done).length, 0) / (tasks.reduce((acc, t) => acc + (t.subtasks||[]).length, 0) || 1) * 100 || 0) : 0}%` }}></div>
            </div>
          </div>

          <div className="filter-bar">
            <button className={`filter-btn ${currentFilter === 'all' ? 'active' : ''}`} onClick={() => setCurrentFilter('all')}>All</button>
            <button className={`filter-btn ${currentFilter === 'todo' ? 'active' : ''}`} onClick={() => setCurrentFilter('todo')}>To Do</button>
            <button className={`filter-btn ${currentFilter === 'done' ? 'active' : ''}`} onClick={() => setCurrentFilter('done')}>Done</button>
          </div>

          <div className="tasks-grid">
            {filteredTasks.length === 0 ? (
              <div className="empty">
                <div className="empty-icon">🎯</div>
                <div className="empty-title">No tasks here</div>
                <div className="empty-sub">Add a new task or change the filter</div>
              </div>
            ) : (
              filteredTasks.map(task => (
                <TaskCard 
                  key={task.id} 
                  task={task} 
                  categories={categories} 
                  onUpdate={fetchData} 
                />
              ))
            )}
          </div>
        </main>
      </div>

      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        categories={categories} 
        onUpdate={fetchData} 
      />
    </>
  );
}
