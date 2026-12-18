# Call Stack & Recursion Tree Visualizer

A **100% offline, zero-dependency** interactive CS learning tool built with vanilla **HTML, CSS, and JavaScript** that visualizes how recursion and backtracking execute step by step.

---

## Features

- **Step-by-Step Push / Pop Animation:** Play, pause, step forward/backward, and reset through every call frame.
- **Base-Case & Backtrack Highlighting:** Color-coded SVG nodes distinguish **Active Calls**, **Base Cases**, **Returned Frames**, and **Backtracked/Pruned Branches**.
- **Built-in Presets:**
  - **Factorial (`n!`)**
  - **Fibonacci (Tree)**
  - **Binary Search Trace** (with configurable target)
  - **N-Queens Backtracking**
- **Speed Control & SVG Export:** Adjust playback delay (`150ms–1400ms`) and export the rendered recursion tree as `.svg`.
- **Execution Log & Run History:** Live step log plus recent run history saved in `localStorage`.

---

## Project Structure

```text
call-stack-recursion-visualizer/
├── index.html      # Controls, SVG tree viewport, call stack & code panel
├── style.css       # Responsive dark/light theme & node status styles
├── tracer.js       # Deterministic recursion & backtracking snapshot engine
├── app.js          # SVG layout, playback loop, export & localStorage history
└── README.md       # Documentation
```

---

## Deploy on GitHub Pages

1. Extract the ZIP and upload all 5 files directly to the root of a new GitHub repository.
2. Go to **Settings → Pages → Build and deployment**, set **Source** to **Deploy from a branch** → `main` → `/ (root)`, and click **Save**.
