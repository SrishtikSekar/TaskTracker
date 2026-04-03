import { useState } from 'react';
import api from '../api';

const PRI_MAP = { 
  high: { label: 'High', cls: 'tag-red' }, 
  med: { label: 'Medium', cls: 'tag-amber' }, 
  low: { label: 'Low', cls: 'tag-green' } 
};

export default function TaskCard({ task, categories, onUpdate }) {
  const [newSubTask, setNewSubTask] = useState('');

  const handleToggleTask = async (e) => {
    e.stopPropagation();
    await api.put(`/tasks/${task.id}/toggle`);
    onUpdate();
  };

  const handleToggleSub = async (subId) => {
    await api.put(`/subtasks/${subId}/toggle`);
    onUpdate();
  };

  const handleAddSub = async () => {
    if (!newSubTask.trim()) return;
    await api.post(`/tasks/${task.id}/subtasks`, { title: newSubTask.trim() });
    setNewSubTask('');
    onUpdate();
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${task.id}`);
    onUpdate();
  };

  const handleDeleteSub = async (subId) => {
    await api.delete(`/subtasks/${subId}`);
    onUpdate();
  };

  const handleToggleExpand = async () => {
    await api.put(`/tasks/${task.id}`, { ...task, is_expanded: !task.is_expanded });
    onUpdate();
  };

  const subs = task.subtasks || [];
  const doneSubs = subs.filter(s => s.is_done).length;
  const pri = PRI_MAP[task.priority] || PRI_MAP.med;
  const cat = categories.find(c => c.id === task.category_id) || { name: 'Unknown', icon: '📌' };

  return (
    <div className={`major-task ${task.is_done ? 'done' : ''}`}>
      <div className="major-task-header" onClick={handleToggleExpand}>
        <div className={`toggle-btn ${task.is_expanded ? 'open' : ''}`}>▶</div>
        <div className={`task-check ${task.is_done ? 'checked' : ''}`} onClick={handleToggleTask}></div>
        <div className="major-task-title">{task.title}</div>
        <div className="mini-progress">
          {subs.slice(0, 8).map(s => (
            <div key={s.id} className={`mini-dot ${s.is_done ? 'done' : ''}`}></div>
          ))}
        </div>
        <span className="subtask-count">{doneSubs}/{subs.length}</span>
        <span className={`tag ${pri.cls}`}>{pri.label}</span>
        <span className="tag tag-blue">{cat.icon} {cat.name}</span>
        <div className="task-actions" onClick={e => e.stopPropagation()}>
          <button className="btn btn-danger btn-sm" onClick={handleDeleteTask}>✕</button>
        </div>
      </div>

      <div className={`subtask-list ${task.is_expanded ? 'open' : ''}`}>
        {subs.map(s => (
          <div key={s.id} className={`subtask-item ${s.is_done ? 'done' : ''}`}>
            <div className={`subtask-check ${s.is_done ? 'checked' : ''}`} onClick={() => handleToggleSub(s.id)}></div>
            <div className="subtask-body">
              <div className="subtask-title">{s.title}</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteSub(s.id)} style={{ flexShrink: 0 }}>✕</button>
          </div>
        ))}
        <div className="subtask-add">
          <div className="inline-add">
            <input 
              className="inline-input" 
              placeholder="Add a subtask…" 
              value={newSubTask} 
              onChange={e => setNewSubTask(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddSub()}
            />
            <button className="btn btn-ghost btn-sm" onClick={handleAddSub}>Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}
