"use client";
import { useEffect, useState } from "react";
import styles from "./todo.module.css";
import axios from "axios";
import api from "./api";

interface Task {
  _id: string;
  title: string;
  completed: boolean;
}
interface User {
  user: {
    email: string;
  };
}

export default function Todo() {
  const [task, setTask] = useState<string>("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  useEffect(() => {
    const savedTask = localStorage.getItem("tasks");
    if (savedTask) {
      setTasks(JSON.parse(savedTask));
    }
  }, []);

  console.log("userData", userData);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const savedUserData = localStorage.getItem("userData");

    if (savedUserData) {
      const parsedValue = JSON.parse(savedUserData);

      setUserData(parsedValue);
    }
  }, []);

  const handleAddOrUpdateTask = async () => {
    const title = task.trim();
    if (!title) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      if (editIndex !== null) {
        const t = tasks[editIndex];
        const response = await api.put(
          `/api/tasks/${t._id}`,
          { title, completed: t.completed },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        setTasks((prev) =>
          prev.map((task) => (task._id === t._id ? response.data : task))
        );
        setEditIndex(null);
      } else {
        const response = await api.post(
          "/api/tasks",
          { title, completed: false },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        setTasks((prev) => [...prev, response.data]);
      }
    } catch (error: any) {
      console.log("task error:", error.response?.data || error.message);
    }

    setTask("");
  };

  const toggleTask = (index: number) => {
    const newTasks = tasks.map((t, i) =>
      i === index ? { ...t, completed: !t.completed } : t
    );
    setTasks(newTasks);
  };

  const handleEdit = (index: number) => {
    setTask(tasks[index].title);
    setEditIndex(index);
  };
  const deleteTodo = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
    if (editIndex !== null && editIndex === index) setEditIndex(null);
  };

  const getTodos = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const response = await api.get("/api/tasks", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(response.data);
    } catch (error) {
      console.log("get error", error);
    }
  };

  useEffect(() => {
    getTodos();
  }, []);

  const addTodo = async (title: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    console.log("Adding task:", { title, completed: false });

    try {
      const response = await api.post(
        "/api/tasks",
        { title, completed: false },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setTasks((prev) => [...prev, response.data]);
      setTask("");
    } catch (error: any) {
      console.log("Add task error:", error.response?.data || error.message);
    }
  };

  const updateTodo = async (id: string, title: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await api.put(
        `/api/tasks/${id}`,
        { title },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setTasks((prev) =>
        prev.map((task) => (task._id === id ? response.data : task))
      );
      setTask("");
    } catch (error: any) {
      console.log("update task error:", error.response?.data || error.message);
    }
  };

  const deleteTodos = async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      await api.delete(`/api/tasks/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      setTasks((prev) => prev.filter((task) => task._id !== id));
    } catch (error: any) {
      console.log("delete error", error.response || error.message);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.titlee}>
        Logged in as:
        {userData?.user?.email}
      </div>
      <h1 className={styles.title}>Todo List</h1>

      <input
        className={styles.input}
        type="text"
        placeholder="Enter task"
        value={task ?? ""}
        onChange={(e) => setTask(e.target.value)}
      />
      <button
        className={styles.button}
        onClick={handleAddOrUpdateTask}
        disabled={!task?.trim()}
      >
        {editIndex !== null ? "Update Task" : "Add Task"}
      </button>

      {tasks.length > 0 && (
        <ul className={styles.taskList}>
          {tasks.map((t, index) => (
            <li key={index} className={styles.taskItem}>
              <span
                onClick={() => toggleTask(index)}
                style={{
                  textDecoration: t.completed ? "line-through" : "none",
                  cursor: "pointer",
                }}
              >
                {t.title}
              </span>
              <button
                className={styles.editButton}
                onClick={() => handleEdit(index)}
              >
                Edit
              </button>
              <button
                className={styles.deleteButton}
                onClick={() => deleteTodos(t._id)}
              >
                X
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
