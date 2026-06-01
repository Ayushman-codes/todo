import { useState, useEffect } from "react";

export default function TodoPage() {
  // Lazy initialization to fix the useEffect linter warning
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [input, setInput] = useState("");
  const [filter, setFilter] = useState("all");

  // New state for handling updates
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;
    setTasks([
      { id: Date.now().toString(), text: input.trim(), done: false },
      ...tasks,
    ]);
    setInput("");
  };

  const toggleDone = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const removeTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  const clearDone = () => setTasks(tasks.filter((t) => !t.done));

  // --- New Update Functions ---

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = (id) => {
    if (!editText.trim()) {
      setEditingId(null); // Cancel edit if input is empty
      return;
    }
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, text: editText.trim() } : t)),
    );
    setEditingId(null);
  };

  const handleEditKeyDown = (e, id) => {
    if (e.key === "Enter") saveEdit(id);
    if (e.key === "Escape") setEditingId(null);
  };

  // ----------------------------

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.done).length;

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={s.header}>
          <h1 style={s.title}>TASKS</h1>
          <div style={s.badge}>
            <span style={s.badgeText}>{activeCount} left</span>
          </div>
        </div>

        <form onSubmit={addTask} style={s.inputRow}>
          <input
            style={s.input}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Add a new task..."
          />
          <button type="submit" style={s.addBtn}>
            ADD
          </button>
        </form>

        <div style={s.filters}>
          {["all", "active", "done"].map((f) => (
            <button
              key={f}
              style={{
                ...s.filterBtn,
                ...(filter === f ? s.filterActive : {}),
              }}
              onClick={() => setFilter(f)}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={s.empty}>
            {filter === "done"
              ? "NOTHING DONE YET."
              : filter === "active"
                ? "ALL DONE!"
                : "ADD YOUR FIRST TASK ABOVE."}
          </div>
        ) : (
          <div style={s.taskList}>
            {filtered.map((task) => (
              <div
                key={task.id}
                style={{ ...s.taskItem, ...(task.done ? s.taskDone : {}) }}
              >
                {/* Check if this specific task is currently being edited */}
                {editingId === task.id ? (
                  <>
                    <input
                      style={s.editInput}
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => handleEditKeyDown(e, task.id)}
                      autoFocus // Automatically places the cursor in the input
                    />
                    <button style={s.saveBtn} onClick={() => saveEdit(task.id)}>
                      SAVE
                    </button>
                    <button
                      style={s.cancelBtn}
                      onClick={() => setEditingId(null)}
                    >
                      ✕
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      style={s.checkBtn}
                      onClick={() => toggleDone(task.id)}
                    >
                      {task.done ? "✓" : ""}
                    </button>
                    <span
                      style={{
                        ...s.taskText,
                        ...(task.done ? s.taskTextDone : {}),
                      }}
                      onDoubleClick={() => startEdit(task)} // Bonus: Double click text to edit!
                    >
                      {task.text}
                    </span>
                    <button style={s.iconBtn} onClick={() => startEdit(task)}>
                      ✎
                    </button>
                    <button
                      style={s.iconBtn}
                      onClick={() => removeTask(task.id)}
                    >
                      ✕
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        <div style={s.footer}>
          <span style={s.muted}>
            {tasks.length} TOTAL · {tasks.filter((t) => t.done).length} DONE
          </span>
          <button style={s.clearBtn} onClick={clearDone}>
            CLEAR DONE
          </button>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#0e0e0e",
    fontFamily: "sans-serif",
    color: "#e8e8e8",
    boxSizing: "border-box",
  },
  container: {
    maxWidth: "600px",
    margin: "0 auto",
    width: "100%",
    padding: "60px 40px 40px 40px",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-end",
    gap: "16px",
    marginBottom: "40px",
  },
  title: {
    fontSize: "80px",
    fontWeight: "900",
    color: "#e8e8e8",
    letterSpacing: "4px",
    lineHeight: "80px",
    margin: 0,
  },
  badge: {
    backgroundColor: "#c8f060",
    padding: "3px 10px",
    marginBottom: "10px",
    display: "inline-block",
  },
  badgeText: {
    color: "#0e0e0e",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1px",
  },
  inputRow: { display: "flex", flexDirection: "row", marginBottom: "24px" },
  input: {
    flex: 1,
    backgroundColor: "#161616",
    border: "1px solid #2a2a2a",
    borderRight: "none",
    color: "#e8e8e8",
    fontSize: "14px",
    padding: "14px",
    outline: "none",
  },
  addBtn: {
    backgroundColor: "#c8f060",
    padding: "0 22px",
    border: "none",
    color: "#0e0e0e",
    fontWeight: "900",
    fontSize: "14px",
    letterSpacing: "2px",
    cursor: "pointer",
  },
  filters: {
    display: "flex",
    flexDirection: "row",
    gap: "4px",
    marginBottom: "20px",
  },
  filterBtn: {
    backgroundColor: "transparent",
    border: "1px solid #2a2a2a",
    padding: "6px 14px",
    color: "#555",
    fontSize: "10px",
    letterSpacing: "1.5px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  filterActive: {
    backgroundColor: "#e8e8e8",
    borderColor: "#e8e8e8",
    color: "#0e0e0e",
  },
  taskList: { display: "flex", flexDirection: "column" },
  taskItem: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: "14px",
    backgroundColor: "#161616",
    border: "1px solid #2a2a2a",
    padding: "16px",
    marginBottom: "2px",
  },
  taskDone: { opacity: 0.45 },
  checkBtn: {
    width: "20px",
    height: "20px",
    backgroundColor: "transparent",
    border: "1.5px solid #2a2a2a",
    color: "#e8e8e8",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    padding: 0,
  },
  taskText: {
    flex: 1,
    fontSize: "13px",
    color: "#e8e8e8",
    textAlign: "left",
    cursor: "text",
  },
  taskTextDone: { textDecoration: "line-through", color: "#555" },

  // New Styles for Editing
  iconBtn: {
    background: "none",
    border: "none",
    color: "#555",
    fontSize: "16px",
    cursor: "pointer",
    padding: "0 4px",
  },
  editInput: {
    flex: 1,
    backgroundColor: "#0e0e0e",
    border: "1px solid #c8f060",
    color: "#e8e8e8",
    fontSize: "13px",
    padding: "6px 10px",
    outline: "none",
  },
  saveBtn: {
    backgroundColor: "#c8f060",
    border: "none",
    color: "#0e0e0e",
    fontSize: "10px",
    fontWeight: "bold",
    letterSpacing: "1px",
    padding: "6px 12px",
    cursor: "pointer",
  },
  cancelBtn: {
    background: "none",
    border: "none",
    color: "#555",
    fontSize: "14px",
    cursor: "pointer",
    padding: "0 4px",
  },

  empty: {
    textAlign: "center",
    color: "#555",
    fontSize: "12px",
    letterSpacing: "2px",
    padding: "60px 0",
  },
  footer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "24px",
  },
  muted: { color: "#555", fontSize: "10px", letterSpacing: "1px" },
  clearBtn: {
    background: "none",
    border: "none",
    color: "#555",
    fontSize: "10px",
    letterSpacing: "1px",
    cursor: "pointer",
    padding: 0,
  },
};
