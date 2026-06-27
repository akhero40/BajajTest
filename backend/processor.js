/**
 * BFHL Challenge — Core Processor
 * Handles: validation, deduplication, tree construction, cycle detection, depth calculation
 */

const VALID_EDGE_REGEX = /^[A-Z]->[A-Z]$/;

// ─── 1. Validate & Categorise Entries ────────────────────────────────────────
function parseEntries(data) {
  const invalidEntries = [];
  const seenEdges = new Set();
  const duplicateEdges = [];
  const validEdges = []; // [parent, child]

  for (let raw of data) {
    const entry = typeof raw === "string" ? raw.trim() : String(raw).trim();

    // Self-loop check first (A->A)
    if (/^[A-Z]->[A-Z]$/.test(entry) && entry[0] === entry[3]) {
      invalidEntries.push(raw.trim !== undefined ? raw.trim() : raw);
      continue;
    }

    if (!VALID_EDGE_REGEX.test(entry)) {
      // Push original trimmed string, but if it was already trimmed, push as-is
      invalidEntries.push(typeof raw === "string" ? raw.trim() : raw);
      continue;
    }

    // Valid edge
    if (seenEdges.has(entry)) {
      // Only add to duplicates once (first duplicate occurrence per unique edge)
      if (!duplicateEdges.includes(entry)) {
        duplicateEdges.push(entry);
      }
    } else {
      seenEdges.add(entry);
      const [parent, child] = entry.split("->"); // e.g. ["A", "B"]
      validEdges.push([parent, child]);
    }
  }

  return { validEdges, invalidEntries, duplicateEdges };
}

// ─── 2. Build Adjacency & Detect Groups ──────────────────────────────────────
function buildGraph(validEdges) {
  const children = {}; // node -> [child, ...]  (only first-encounter parent wins for each child)
  const parentOf = {};  // child -> parent (first encountered)
  const allNodes = new Set();

  for (const [parent, child] of validEdges) {
    allNodes.add(parent);
    allNodes.add(child);

    if (!children[parent]) children[parent] = [];

    // Diamond / multi-parent: only first-encountered parent edge wins
    if (parentOf[child] !== undefined) {
      // Subsequent parent edges silently discarded
      continue;
    }
    parentOf[child] = parent;
    children[parent].push(child);
  }

  return { children, parentOf, allNodes };
}

// ─── 3. Find Connected Components (undirected) ───────────────────────────────
function findComponents(allNodes, validEdges) {
  const unionFind = {};

  function find(x) {
    if (unionFind[x] === undefined) unionFind[x] = x;
    if (unionFind[x] !== x) unionFind[x] = find(unionFind[x]);
    return unionFind[x];
  }
  function union(a, b) {
    const ra = find(a), rb = find(b);
    if (ra !== rb) unionFind[ra] = rb;
  }

  for (const node of allNodes) find(node);
  for (const [p, c] of validEdges) union(p, c);

  const groups = {};
  for (const node of allNodes) {
    const root = find(node);
    if (!groups[root]) groups[root] = new Set();
    groups[root].add(node);
  }

  return Object.values(groups).map((s) => [...s]);
}

// ─── 4. Cycle Detection (DFS) ────────────────────────────────────────────────
function hasCycle(root, children) {
  const visited = new Set();
  const stack = new Set();

  function dfs(node) {
    visited.add(node);
    stack.add(node);
    for (const child of children[node] || []) {
      if (!visited.has(child)) {
        if (dfs(child)) return true;
      } else if (stack.has(child)) {
        return true;
      }
    }
    stack.delete(node);
    return false;
  }

  return dfs(root);
}

// ─── 5. Build Nested Tree Object ─────────────────────────────────────────────
function buildTree(node, children, visited = new Set()) {
  if (visited.has(node)) return {}; // safety guard
  visited.add(node);
  const subtree = {};
  for (const child of children[node] || []) {
    subtree[child] = buildTree(child, children, visited);
  }
  return subtree;
}

// ─── 6. Calculate Depth ──────────────────────────────────────────────────────
function calcDepth(node, children, memo = {}) {
  if (memo[node] !== undefined) return memo[node];
  const kids = children[node] || [];
  if (kids.length === 0) {
    memo[node] = 1;
    return 1;
  }
  const d = 1 + Math.max(...kids.map((c) => calcDepth(c, children, memo)));
  memo[node] = d;
  return d;
}

// ─── 7. Main Process Function ─────────────────────────────────────────────────
function process(data) {
  const { validEdges, invalidEntries, duplicateEdges } = parseEntries(data);

  const { children, parentOf, allNodes } = buildGraph(validEdges);

  const components = findComponents(allNodes, validEdges);

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;

  for (const group of components) {
    // Find roots: nodes that never appear as a child within this group
    const groupSet = new Set(group);
    const roots = group.filter((n) => parentOf[n] === undefined);

    let root;
    if (roots.length === 0) {
      // Pure cycle — lexicographically smallest node
      root = [...group].sort()[0];
    } else {
      // Lexicographically smallest root (consistent ordering)
      root = roots.sort()[0];
    }

    const cycleDetected = hasCycle(root, children);

    if (cycleDetected) {
      totalCycles++;
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      const treeObj = { [root]: buildTree(root, children) };
      const depth = calcDepth(root, children);
      totalTrees++;
      hierarchies.push({ root, tree: treeObj, depth });
    }
  }

  // Sort hierarchies: roots alphabetically for consistent output
  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  // Determine largest_tree_root
  let largestRoot = null;
  let largestDepth = -1;
  for (const h of hierarchies) {
    if (h.has_cycle) continue;
    if (
      h.depth > largestDepth ||
      (h.depth === largestDepth && h.root < largestRoot)
    ) {
      largestDepth = h.depth;
      largestRoot = h.root;
    }
  }

  const summary = {
    total_trees: totalTrees,
    total_cycles: totalCycles,
    largest_tree_root: largestRoot,
  };

  return { hierarchies, invalidEntries, duplicateEdges, summary };
}

module.exports = { process };
