from pydantic import BaseModel
from typing import List

class SubtaskBase(BaseModel):
    title: str
    is_done: bool = False

class SubtaskCreate(SubtaskBase):
    pass

class Subtask(SubtaskBase):
    id: int
    task_id: int

    class Config:
        from_attributes = True

class TaskBase(BaseModel):
    title: str
    priority: str = "med"
    is_done: bool = False
    is_expanded: bool = True
    category_id: int

class TaskCreate(TaskBase):
    pass

class Task(TaskBase):
    id: int
    subtasks: List[Subtask] = []

    class Config:
        from_attributes = True

class CategoryBase(BaseModel):
    name: str
    icon: str

class CategoryCreate(CategoryBase):
    pass

class Category(CategoryBase):
    id: int
    tasks: List[Task] = []

    class Config:
        from_attributes = True
