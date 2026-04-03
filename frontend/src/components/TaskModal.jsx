import { useState, useEffect } from 'react';
import api from '../api';

const CAT_ICONS = ['🧠', '🔍', '⚙️', '📊', '📋', '🤖', '🛠', '💼', '🏠', '🛒', '📚', '📌'];

export default function TaskModal({ isOpen, onClose, categories, onUpdate }) {
  const [mode, setMode] = useState('task'); // 'task' or 'category'
  
  // Task state
  const [title, setTitle] = useState('');
  const [catId, setCatId] = useState('');
  const [priority, setPriority] = useState('med');

  // Category state
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState(CAT_ICONS[0]);

  useEffect(() => {
    if (categories.length > 0 && !catId) {
      setCatId(categories[0].id);
    }
  }, [categories, catId]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    try {
      if (mode === 'task') {
        if (!title.trim() || !catId) return alert('Fill required fields');
        await api.post('/tasks', { title, category_id: parseInt(catId), priority, is_expanded: true });
      } else {
        if (!catName.trim()) return alert('Category name needed');
        await api.post('/categories', { name: catName, icon: catIcon });
      }
      onUpdate();
      handleClose();
    } catch (err) {
      alert(err.response?.data?.detail || 'Error saving');
    }
  };

  const handleClose = () => {
    setTitle('');
    setCatName('');
    onClose();
  };

  return (
    <div className="overlay open" onClick={(e) => e.target.className.includes('overlay') && handleClose()}>
      <div className="modal">
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem' }}>
          <div 
            className={`modal-title ${mode==='task'?'':'text-muted'}`} 
            style={{cursor:'pointer', opacity: mode==='task'?1:0.5}}
            onClick={()=>setMode('task')}
          >New Task</div>
          <div 
            className={`modal-title ${mode==='category'?'':'text-muted'}`}
            style={{cursor:'pointer', opacity: mode==='category'?1:0.5}} 
            onClick={()=>setMode('category')}
          >New Category</div>
        </div>

        <div id="modal-body">
          {mode === 'task' ? (
            <>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input className="form-input" placeholder="e.g. Study SHAP" value={title} onChange={e=>setTitle(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={catId} onChange={e=>setCatId(e.target.value)}>
                    {categories.length === 0 && <option value="" disabled>No Categories</option>}
                    {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={priority} onChange={e=>setPriority(e.target.value)}>
                    <option value="high">High</option>
                    <option value="med">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">Category Name</label>
                <input className="form-input" placeholder="e.g. Personal Project" value={catName} onChange={e=>setCatName(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Icon</label>
                <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap', marginTop:'0.5rem'}}>
                  {CAT_ICONS.map(ic => (
                    <div 
                      key={ic} 
                      onClick={() => setCatIcon(ic)}
                      style={{
                        cursor:'pointer', padding:'0.5rem', fontSize:'1.2rem', 
                        background: catIcon===ic?'rgba(124, 106, 247, 0.2)':'transparent',
                        borderRadius: '8px'
                      }}
                    >{ic}</div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={handleClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit}>Save</button>
        </div>
      </div>
    </div>
  );
}
