from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from fastapi.middleware.cors import CORSMiddleware

import models, schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Categories ---
@app.get("/api/categories", response_model=List[schemas.Category])
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()

@app.post("/api/categories", response_model=schemas.Category)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db)):
    db_category = db.query(models.Category).filter(models.Category.name == category.name).first()
    if db_category:
        raise HTTPException(status_code=400, detail="Category already exists")
    db_category = models.Category(**category.model_dump())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category

@app.delete("/api/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    db_cat = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(db_cat)
    db.commit()
    return {"ok": True}


# --- Tasks ---
@app.get("/api/tasks", response_model=List[schemas.Task])
def get_tasks(db: Session = Depends(get_db)):
    return db.query(models.Task).all()

@app.post("/api/tasks", response_model=schemas.Task)
def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db)):
    db_task = models.Task(**task.model_dump())
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@app.put("/api/tasks/{task_id}", response_model=schemas.Task)
def update_task(task_id: int, task: schemas.TaskCreate, db: Session = Depends(get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Not found")
    for k, v in task.model_dump().items():
        setattr(db_task, k, v)
    db.commit()
    db.refresh(db_task)
    return db_task

@app.put("/api/tasks/{task_id}/toggle", response_model=schemas.Task)
def toggle_task(task_id: int, db: Session = Depends(get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Not found")
    db_task.is_done = not db_task.is_done
    
    # If a task is marked done, mark all subtasks as done as well
    if db_task.is_done:
        for sub in db_task.subtasks:
            sub.is_done = True
            
    db.commit()
    db.refresh(db_task)
    return db_task

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(db_task)
    db.commit()
    return {"ok": True}


# --- Subtasks ---
@app.post("/api/tasks/{task_id}/subtasks", response_model=schemas.Subtask)
def create_subtask(task_id: int, subtask: schemas.SubtaskCreate, db: Session = Depends(get_db)):
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db_sub = models.Subtask(**subtask.model_dump(), task_id=task_id)
    db.add(db_sub)
    db.commit()
    db.refresh(db_sub)
    
    # Auto-uncomplete the parent task if a subtask is added and it's unfinished
    if not db_sub.is_done and db_task.is_done:
        db_task.is_done = False
        db.commit()
        
    return db_sub

@app.put("/api/subtasks/{subtask_id}/toggle", response_model=schemas.Subtask)
def toggle_subtask(subtask_id: int, db: Session = Depends(get_db)):
    db_sub = db.query(models.Subtask).filter(models.Subtask.id == subtask_id).first()
    if not db_sub:
        raise HTTPException(status_code=404, detail="Not found")
    db_sub.is_done = not db_sub.is_done
    db.commit()
    db.refresh(db_sub)
    
    # Auto-complete parent task if all subtasks are done
    db_task = db.query(models.Task).filter(models.Task.id == db_sub.task_id).first()
    if db_task:
        all_done = all(s.is_done for s in db_task.subtasks)
        if all_done and len(db_task.subtasks) > 0:
            db_task.is_done = True
        else:
            db_task.is_done = False
        db.commit()

    return db_sub

@app.delete("/api/subtasks/{subtask_id}")
def delete_subtask(subtask_id: int, db: Session = Depends(get_db)):
    db_sub = db.query(models.Subtask).filter(models.Subtask.id == subtask_id).first()
    if not db_sub:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(db_sub)
    db.commit()
    return {"ok": True}
