const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const parser = require('./parser');

const app = express();
const PORT = process.env.PORT || 3000;
const PROJECT_ROOT = process.env.PROJECT_ROOT || process.cwd();

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Normalize graph
function normalizeGraph(graph) {
  return {
    nodes: graph?.nodes || [],
    links: graph?.links || graph?.edges || []
  };
}

// GET endpoint
app.get('/api/graph', async (req, res) => {
  try {
    const root = req.query.root ? path.resolve(req.query.root) : PROJECT_ROOT;
    const graph = await parser.buildDependencyGraph(root);

    const safeGraph = normalizeGraph(graph);
    console.log("Graph sent to client (GET):", safeGraph);

    res.json({ ok: true, root, graph: safeGraph });
  } catch (err) {
    console.error("Error in /api/graph:", err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

// POST endpoint
app.post('/analyze', async (req, res) => {
  try {
    const { projectRoot } = req.body;
    if (!projectRoot) {
      return res.status(400).json({ ok: false, error: "projectRoot is required" });
    }

    const root = path.resolve(projectRoot);
    console.log("Scanning project root:", root);

    const graph = await parser.buildDependencyGraph(root);
    const safeGraph = normalizeGraph(graph);

    console.log("Graph sent to client (POST):", safeGraph);
    res.json({ ok: true, root, graph: safeGraph });
  } catch (err) {
    console.error("POST /analyze error:", err);
    res.status(500).json({ ok: false, error: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Code Dependency Visualizer running on http://localhost:${PORT}`);
  console.log(`Default project root: ${PROJECT_ROOT}`);
});
