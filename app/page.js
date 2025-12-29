"use client";
import { useState, useEffect, useContext } from "react";
import Head from "next/head";
import styles from "../app/css/Login.module.css";
import dashboardStyles from "../app/css/Dashboard.module.css";
import AuthContext from "./context/AuthContext";
import axios from "axios";
const HomePage = () => {
  const [newTitle, setNewTitle] = useState("");
  const [newTask, setNewTask] = useState("");

  const [todos, setTodos] = useState([
    {
      id: 1,
      title: "Project Setup",
      text: "Design the Home Page (Completed)",
      is_completed: true,
    },
    {
      id: 2,
      title: "Backend",
      text: "Implement Sign Up logic",
      is_completed: false,
    },
    {
      id: 3,
      title: "Database",
      text: "Set up database connection",
      is_completed: false,
    },
  ]);
  const { authTokens } = useContext(AuthContext);
  useEffect(() => {
    if (!authTokens?.access) {
      console.log("No access token");
    } else {
      async function fetchTodos() {
        const response = await axios.get(
          "http://192.168.1.127:8000/api/todos",
          {
            headers: {
              Authorization: `Bearer ${authTokens.access}`,
            },
          }
        );
        setTodos(response.data);
      }
      fetchTodos();
    }
  }, [authTokens]);

  async function createTodo() {
    const response = await axios.post(
      "http://192.168.1.127:8000/api/todo",
      {
        title: newTitle,
        description: newTask,
        is_completed: false,
      },
      {
        headers: {
          Authorization: `Bearer ${authTokens.access}`,
          Accept: "application/json",
        },
      }
    );

    setTodos([...todos, response.data]);
  }

  async function toggleTodoIsCompleted(id) {
    const response = await axios.put(
      `http://192.168.1.127:8000/api/todo/${id}/toggle`,
      { is_completed: !todos.find((todo) => todo.id === id).is_completed },
      {
        headers: {
          Authorization: `Bearer ${authTokens.access}`,
        },
      }
    );
    setTodos(response.data);
  }

  async function deleteTodofun(id) {
    const response = await axios.delete(
      `http://192.168.1.127:8000/api/delete-todo/${id}`,
      {
        headers: {
          Authorization: `Bearer ${authTokens.access}`,
        },
      }
    );
    setTodos(response.data);
    setTodos(todos.filter((todo) => todo.id !== id));
  }

  // 3. دالة لتبديل حالة الإكمال للمهمة
  const toggleTodo = (id) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, is_completed: !todo.is_completed } : todo
      )
    );
    toggleTodoIsCompleted(id);
  };

  // 4. دالة لحذف مهمة
  const deleteTodo = (id) => {
    setTodos(todos.filter((todo) => todo.id !== id));
    deleteTodofun(id);
  };
  // 2. تحديث دالة إضافة المهمة (addTodo)
  const addTodo = (e) => {
    e.preventDefault();
    if (newTitle.trim() === "" || newTask.trim() === "") return;

    const newTodo = {
      id: Date.now(),
      title: newTitle.trim(), // استخدام العنوان الجديد
      description: newTask.trim(),
      is_completed: false,
    };
    createTodo();

    setTodos([newTodo, ...todos]);
    setNewTitle(""); // تفريغ حقل العنوان
    setNewTask(""); // تفريغ حقل المهمة
  };

  // ... (دالة toggleTodo ودالة deleteTodo تبقى كما هي)

  // 3. تحديث مكون TodoItem لعرض العنوان والمهمة
  const TodoItem = ({ todo, onToggle, onDelete }) => (
    <div
      className={dashboardStyles.todoItem}
      data-completed={todo.is_completed}
    >
      <input
        type="checkbox"
        checked={todo.is_completed}
        onChange={() => onToggle(todo.id)}
        className={dashboardStyles.checkbox}
      />

      <div className={dashboardStyles.todoContent}>
        <h4 className={dashboardStyles.todoTitle}>{todo.title}</h4>{" "}
        {/* العنوان */}
        <span className={dashboardStyles.todoText}>{todo.text}</span>{" "}
        {/* المهمة/الوصف */}
      </div>

      <button
        onClick={() => onDelete(todo.id)}
        className={dashboardStyles.deleteButton}
      >
        🗑️
      </button>
    </div>
  );

  return (
    <div className={styles.container}>
      <Head>
        <title>My Modern Todo List</title>
      </Head>

      <main className={styles.main}>
        <div className={dashboardStyles.dashboardCard}>
          {/* ... (Header remains the same) */}

          {/* 4. تحديث نموذج إضافة مهمة جديدة (newTaskForm) */}
          <form onSubmit={addTodo} className={dashboardStyles.newTaskForm}>
            <input
              type="text"
              placeholder="Title (e.g., Project Meeting)" // حقل العنوان الجديد
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className={dashboardStyles.newTaskInput}
              required
            />

            <input
              type="text"
              placeholder="Description (e.g., Prepare slides and notes)"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              className={dashboardStyles.newTaskInput}
              required
            />

            <button type="submit" className={dashboardStyles.addButton}>
              + Add Task
            </button>
          </form>

          {/* ... (Todo List display remains the same) */}
          {/* قائمة المهام */}
          <div className={dashboardStyles.todoList}>
            {todos.length === 0 ? (
              <p className={dashboardStyles.emptyMessage}>
                🎉 You're all caught up! Add a new task.
              </p>
            ) : (
              todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                />
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default HomePage;
