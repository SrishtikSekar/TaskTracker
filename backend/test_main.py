import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from database import get_db, Base
from sqlalchemy.pool import StaticPool

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def test_create_category():
    response = client.post(
        "/api/categories",
        json={"name": "Work", "icon": "💼"}
    )
    assert response.status_code == 200, response.text
    data = response.json()
    assert data["name"] == "Work"
    assert "id" in data

def test_create_task():
    # 1. Create a category
    cat_res = client.post("/api/categories", json={"name": "Personal", "icon": "🏠"})
    cat_id = cat_res.json()["id"]

    # 2. Create task
    task_res = client.post(
        "/api/tasks",
        json={"title": "Buy Groceries", "priority": "high", "is_done": False, "category_id": cat_id, "is_expanded": True}
    )
    assert task_res.status_code == 200, task_res.text
    assert task_res.json()["title"] == "Buy Groceries"
    assert task_res.json()["category_id"] == cat_id
    
def test_create_subtask_and_toggle_task():
    cat_res = client.post("/api/categories", json={"name": "Errands", "icon": "🛒"})
    cat_id = cat_res.json()["id"]
    
    task_res = client.post("/api/tasks", json={"title": "Weekend", "priority": "med", "category_id": cat_id, "is_done": False, "is_expanded": True})
    task_id = task_res.json()["id"]
    
    sub_res = client.post(f"/api/tasks/{task_id}/subtasks", json={"title": "Go to bank", "is_done": False})
    assert sub_res.status_code == 200, sub_res.text
    sub_id = sub_res.json()["id"]
    
    # Toggle subtask
    tg_sub = client.put(f"/api/subtasks/{sub_id}/toggle")
    assert tg_sub.status_code == 200
    assert tg_sub.json()["is_done"] == True
    
    # Verify task auto completed
    get_task = client.get("/api/tasks")
    task_state = next(t for t in get_task.json() if t["id"] == task_id)
    assert task_state["is_done"] == True
