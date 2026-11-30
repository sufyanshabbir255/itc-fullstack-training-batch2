import { useState, useEffect } from "react"; //used to create hooks
import { useNavigate, Navigate } from "react-router-dom";
import TaskItem from "./TaskItem.tsx";

// describe what a task looks like
type Task = {
  id: number;
  text: string;
  priority: string;
  done: boolean;
};

function TaskManager() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]); //list of tasks, default is empty
  const [text, setText] = useState<string>("");
  const [priority, setPriority] = useState<string>("Low");
  const today: string = new Date()
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .replace(",", "");
  const completedCount: number = tasks.filter((task) => task.done).length;
  const remaining: number = tasks.length - completedCount;

  function addTask() {
    if (text === "") return;
    const newTask: Task = {
      id: Date.now(),
      text: text,
      priority: priority,
      done: false,
    };
    setTasks([...tasks, newTask]);
    setText("");
    setPriority("Low");
  }

  function toggleTask(id: number) {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    );
  }

  function deleteTask(id: number) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  function logout() {
    localStorage.removeItem("token");
    navigate("/");
  }

  const [username, setUsername] = useState<string>("");

  // once, when the page opens: ask FastAPI "who is logged in?"
  useEffect(() => {
    async function loadUser() {
      const response = await fetch("/api/auth/me", {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      });
      if (response.ok) {
        const data = await response.json();
        setUsername(data.full_name || data.username);
      }
    }
    loadUser();
  }, []);

  // not logged in? go back to the login page
  if (!localStorage.getItem("token")) {
    return <Navigate to="/" />;
  }

  return (
    <div className="page">
      <div className="header banner">
        <div className="sun"></div>
        <div>
          <p className="date">{today}</p>
          <h1>My Tasks</h1>
          <p>Welcome, {username}</p>
          <button className="logout" onClick={logout}>
            Log out
          </button>
        </div>
        <p>
          <b>
            {completedCount} of {tasks.length}
          </b>{" "}
          completed
        </p>
      </div>
      <div className="card">
        <div className="form">
          <input
            type="text"
            placeholder="What needs to be done?"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <button onClick={addTask}>+ Add task</button>
        </div>
        <ul>
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              text={task.text}
              priority={task.priority}
              done={task.done}
              onToggle={() => toggleTask(task.id)}
              onDelete={() => deleteTask(task.id)}
            />
          ))}
        </ul>
        <p className="footer">{remaining} tasks left</p>
      </div>
    </div>
  );
}

export default TaskManager;
