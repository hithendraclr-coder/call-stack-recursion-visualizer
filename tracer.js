// Generates deterministic step-by-step snapshots (nodes, edges, stack, narrative)
window.RecursionTracer = (function () {
  const CODE_SNIPPETS = {
    factorial: `function fact(n) {
  if (n <= 1) return 1;        // Base case
  return n * fact(n - 1);      // Recursive call
}`,
    fibonacci: `function fib(n) {
  if (n <= 1) return n;        // Base case
  return fib(n - 1) + fib(n - 2);
}`,
    binarySearch: `function binSearch(arr, lo, hi, target) {
  if (lo > hi) return -1;      // Base case (not found)
  const mid = Math.floor((lo + hi) / 2);
  if (arr[mid] === target) return mid;
  return arr[mid] < target
    ? binSearch(arr, mid + 1, hi, target)
    : binSearch(arr, lo, mid - 1, target);
}`,
    nQueens: `function solve(row, n) {
  if (row === n) return true;  // Base case (placed all)
  for (let col = 0; col < n; col++) {
    if (isSafe(row, col)) {
      place(row, col);
      if (solve(row + 1, n)) return true;
      remove(row, col);        // Backtrack
    }
  }
  return false;
}`
  };

  function buildTrace(preset, nVal, targetVal) {
    const n = Math.max(1, Math.min(6, Number(nVal) || 4));
    const steps = [];
    const nodes = [];
    const edges = [];
    const stack = [];
    let nextId = 1;

    function snapshot(narrative, logMsg) {
      steps.push({
        nodes: nodes.map((x) => ({ ...x })),
        edges: edges.map((e) => ({ ...e })),
        stack: stack.map((s) => ({ ...s })),
        narrative,
        logMsg
      });
    }

    if (preset === "factorial") {
      function fact(k, parentId, depth) {
        const id = nextId++;
        const node = { id, parentId, depth, label: `f(${k})`, sub: "", status: "active" };
        nodes.push(node);
        if (parentId !== null) edges.push({ from: parentId, to: id });
        stack.push({ id, label: `fact(${k})`, status: k <= 1 ? "base" : "active" });
        snapshot(`PUSH fact(${k}) onto call stack`, `PUSH fact(${k})`);

        if (k <= 1) {
          node.status = "base";
          node.sub = "= 1";
          snapshot(`BASE CASE: fact(${k}) returns 1`, `BASE fact(${k}) -> 1`);
          stack.pop();
          node.status = "returned";
          snapshot(`POP fact(${k}) -> returned 1`, `POP fact(${k}) = 1`);
          return 1;
        }

        const childRes = fact(k - 1, id, depth + 1);
        const res = k * childRes;
        node.sub = `= ${res}`;
        node.status = "returned";
        snapshot(`COMPUTE ${k} * ${childRes} = ${res}`, `CALC fact(${k}) = ${res}`);
        stack.pop();
        snapshot(`POP fact(${k}) -> returned ${res}`, `POP fact(${k}) = ${res}`);
        return res;
      }
      const total = fact(n, null, 0);
      snapshot(`DONE: factorial(${n}) = ${total}`, `DONE -> ${total}`);
    } else if (preset === "fibonacci") {
      const capN = Math.min(n, 5);
      function fib(k, parentId, depth) {
        const id = nextId++;
        const node = { id, parentId, depth, label: `fib(${k})`, sub: "", status: "active" };
        nodes.push(node);
        if (parentId !== null) edges.push({ from: parentId, to: id });
        stack.push({ id, label: `fib(${k})`, status: k <= 1 ? "base" : "active" });
        snapshot(`PUSH fib(${k})`, `PUSH fib(${k})`);

        if (k <= 1) {
          node.status = "base";
          node.sub = `= ${k}`;
          snapshot(`BASE CASE: fib(${k}) = ${k}`, `BASE fib(${k}) -> ${k}`);
          stack.pop();
          node.status = "returned";
          snapshot(`POP fib(${k}) -> ${k}`, `POP fib(${k}) = ${k}`);
          return k;
        }

        const a = fib(k - 1, id, depth + 1);
        const b = fib(k - 2, id, depth + 1);
        const sum = a + b;
        node.sub = `= ${sum}`;
        node.status = "returned";
        snapshot(`fib(${k}) = ${a} + ${b} = ${sum}`, `CALC fib(${k}) = ${sum}`);
        stack.pop();
        snapshot(`POP fib(${k}) -> ${sum}`, `POP fib(${k}) = ${sum}`);
        return sum;
      }
      const total = fib(capN, null, 0);
      snapshot(`DONE: fib(${capN}) = ${total}`, `DONE -> ${total}`);
    } else if (preset === "binarySearch") {
      const arr = [4, 9, 15, 23, 38, 47, 62, 75];
      const target = Number(targetVal);
      function bs(lo, hi, parentId, depth) {
        const id = nextId++;
        const node = { id, parentId, depth, label: `[${lo}..${hi}]`, sub: "", status: "active" };
        nodes.push(node);
        if (parentId !== null) edges.push({ from: parentId, to: id });
        stack.push({ id, label: `bs(${lo},${hi})`, status: lo > hi ? "base" : "active" });
        snapshot(`PUSH binarySearch(${lo}, ${hi}, target=${target})`, `PUSH bs(${lo},${hi})`);

        if (lo > hi) {
          node.status = "base";
          node.sub = "-1";
          snapshot(`BASE CASE: lo > hi, target ${target} not found`, `BASE -> -1`);
          stack.pop();
          node.status = "returned";
          return -1;
        }

        const mid = Math.floor((lo + hi) / 2);
        if (arr[mid] === target) {
          node.status = "base";
          node.sub = `idx ${mid}`;
          snapshot(`FOUND target ${target} at index ${mid}!`, `FOUND idx ${mid}`);
          stack.pop();
          node.status = "returned";
          return mid;
        }

        const res = arr[mid] < target
          ? bs(mid + 1, hi, id, depth + 1)
          : bs(lo, mid - 1, id, depth + 1);
        node.sub = `${res}`;
        node.status = "returned";
        stack.pop();
        snapshot(`POP bs(${lo},${hi}) -> ${res}`, `POP bs(${lo},${hi}) = ${res}`);
        return res;
      }
      const idx = bs(0, arr.length - 1, null, 0);
      snapshot(`DONE: Binary Search result = ${idx} (array: [${arr.join(", ")}])`, `DONE -> ${idx}`);
    } else {
      // N-Queens compact trace (n clamped to 4 for clean tree layout)
      const qn = Math.min(4, Math.max(3, n));
      const cols = new Array(qn).fill(-1);
      function isSafe(r, c) {
        for (let i = 0; i < r; i++) {
          if (cols[i] === c || Math.abs(cols[i] - c) === Math.abs(i - r)) return false;
        }
        return true;
      }
      function traceQueens(row, parentId, depth, label) {
        const id = nextId++;
        const node = { id, parentId, depth, label, sub: "", status: "active" };
        nodes.push(node);
        if (parentId !== null) edges.push({ from: parentId, to: id });
        stack.push({ id, label, status: row === qn ? "base" : "active" });
        snapshot(`PUSH ${label}`, `PUSH ${label}`);

        if (row === qn) {
          node.status = "base";
          node.sub = "SOLVED";
          snapshot(`BASE CASE: All ${qn} queens placed!`, `SOLVED N=${qn}`);
          stack.pop();
          node.status = "returned";
          return true;
        }

        for (let col = 0; col < qn; col++) {
          if (!isSafe(row, col)) continue;
          cols[row] = col;
          const found = traceQueens(row + 1, id, depth + 1, `r${row}c${col}`);
          if (found) {
            node.status = "returned";
            node.sub = "OK";
            stack.pop();
            return true;
          }
          cols[row] = -1;
        }

        node.status = "pruned";
        node.sub = "BACK";
        snapshot(`BACKTRACK from ${label} (no valid next column)`, `BACKTRACK ${label}`);
        stack.pop();
        return false;
      }
      traceQueens(0, null, 0, "root");
      snapshot(`DONE: N-Queens (N=${qn}) trace complete`, `DONE N-Queens`);
    }

    return steps;
  }

  return {
    CODE_SNIPPETS,
    buildTrace
  };
})();
