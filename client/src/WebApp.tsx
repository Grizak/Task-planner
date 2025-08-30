/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useRef } from "react";
import {
  Plus,
  Clock,
  Calendar,
  ChevronRight,
  Trash2,
  Edit3,
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  date: string;
  time: string;
  completed: boolean;
  createdAt: Date;
}

export default function TimePlanner() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [showCurrentTask, setShowCurrentTask] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);

  // Load tasks from memory on component mount
  useEffect(() => {
    const savedTasks = localStorage.getItem("timePlannerTasks");
    if (savedTasks) {
      const parsedTasks = JSON.parse(savedTasks).map((task: Task) => ({
        ...task,
        createdAt: new Date(task.createdAt),
      }));
      setTasks(parsedTasks);
    }
  }, []);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem("timePlannerTasks", JSON.stringify(tasks));
    updateCurrentTask();
  }, [tasks]);

  // Hotkey handling
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Ctrl/Cmd + Space to show next task
      if ((e.ctrlKey || e.metaKey) && e.code === "Space") {
        e.preventDefault();
        showNextTask();
      }
      // Escape to hide current task overlay
      if (e.code === "Escape" && showCurrentTask) {
        setShowCurrentTask(false);
      }
      // Ctrl/Cmd + N to add new task
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault();
        setShowAddForm(true);
        setTimeout(() => titleRef.current?.focus(), 100);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [showCurrentTask, tasks]);

  const updateCurrentTask = () => {
    const upcomingTasks = tasks
      .filter((task) => !task.completed)
      .sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA.getTime() - dateB.getTime();
      });

    setCurrentTask(upcomingTasks[0] || null);
  };

  const showNextTask = () => {
    if (currentTask) {
      setShowCurrentTask(true);
    }
  };

  const addTask = () => {
    const title = titleRef.current?.value;
    const date = dateRef.current?.value;
    const time = timeRef.current?.value;

    if (!title || !date || !time) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title,
      date,
      time,
      completed: false,
      createdAt: new Date(),
    };

    setTasks((prev) => [...prev, newTask]);
    setShowAddForm(false);

    // Reset form
    if (titleRef.current) titleRef.current.value = "";
    if (dateRef.current) dateRef.current.value = "";
    if (timeRef.current) timeRef.current.value = "";
  };

  const updateTask = () => {
    if (!editingTask) return;

    const title = titleRef.current?.value;
    const date = dateRef.current?.value;
    const time = timeRef.current?.value;

    if (!title || !date || !time) return;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === editingTask.id ? { ...task, title, date, time } : task
      )
    );

    setEditingTask(null);
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const toggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const startEdit = (task: Task) => {
    setEditingTask(task);
    setTimeout(() => {
      if (titleRef.current) titleRef.current.value = task.title;
      if (dateRef.current) dateRef.current.value = task.date;
      if (timeRef.current) timeRef.current.value = task.time;
      titleRef.current?.focus();
    }, 100);
  };

  const sortedTasks = tasks.sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const dateA = new Date(`${a.date}T${a.time}`);
    const dateB = new Date(`${b.date}T${b.time}`);
    return dateA.getTime() - dateB.getTime();
  });

  const formatDateTime = (date: string, time: string) => {
    const taskDate = new Date(`${date}T${time}`);
    const now = new Date();
    const isToday = taskDate.toDateString() === now.toDateString();
    const isTomorrow =
      taskDate.toDateString() ===
      new Date(now.getTime() + 86400000).toDateString();

    let dateStr = "";
    if (isToday) dateStr = "Today";
    else if (isTomorrow) dateStr = "Tomorrow";
    else dateStr = taskDate.toLocaleDateString();

    const timeStr = taskDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${dateStr} at ${timeStr}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Time Planner
          </h1>
          <p className="text-gray-600">
            Press{" "}
            <kbd className="px-2 py-1 bg-gray-200 rounded text-sm">
              Ctrl/Cmd + Space
            </kbd>{" "}
            to show next task •
            <kbd className="px-2 py-1 bg-gray-200 rounded text-sm ml-1">
              Ctrl/Cmd + N
            </kbd>{" "}
            to add task
          </p>
        </div>

        {/* Current Task Overlay */}
        {showCurrentTask && currentTask && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4">
              <div className="text-center">
                <Clock className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Next Task
                </h2>
                <h3 className="text-xl text-gray-700 mb-4">
                  {currentTask.title}
                </h3>
                <p className="text-gray-600 mb-6">
                  {formatDateTime(currentTask.date, currentTask.time)}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => toggleComplete(currentTask.id)}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Mark Complete
                  </button>
                  <button
                    onClick={() => setShowCurrentTask(false)}
                    className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Close (Esc)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Task Form */}
        {(showAddForm || editingTask) && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingTask ? "Edit Task" : "Add New Task"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Task Title
                </label>
                <input
                  ref={titleRef}
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="What do you need to do?"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    ref={dateRef}
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time
                  </label>
                  <input
                    ref={timeRef}
                    type="time"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={editingTask ? updateTask : addTask}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingTask ? "Update Task" : "Add Task"}
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingTask(null);
                  }}
                  className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Task Button */}
        {!showAddForm && !editingTask && (
          <div className="text-center mb-6">
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Add New Task
            </button>
          </div>
        )}

        {/* Current Task Preview */}
        {currentTask && !showCurrentTask && (
          <div className="bg-blue-600 text-white rounded-xl p-4 mb-6 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Next up:</h3>
                <p className="text-blue-100">{currentTask.title}</p>
                <p className="text-blue-200 text-sm">
                  {formatDateTime(currentTask.date, currentTask.time)}
                </p>
              </div>
              <button
                onClick={showNextTask}
                className="bg-blue-500 hover:bg-blue-400 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
              >
                Show <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Task List */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">
              All Tasks ({tasks.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {sortedTasks.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No tasks yet. Add your first task to get started!</p>
              </div>
            ) : (
              sortedTasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-4 flex items-center gap-4 hover:bg-gray-50 transition-colors ${
                    task.completed ? "opacity-60" : ""
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task.id)}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <h3
                      className={`font-medium ${
                        task.completed
                          ? "line-through text-gray-500"
                          : "text-gray-800"
                      }`}
                    >
                      {task.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {formatDateTime(task.date, task.time)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(task)}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
