const http = require("http");

const PORT = process.env.PORT || 3000;

const todos = [];
let nextId = 1;

function getBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function parseId(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 2 && parts[0] === "todos") {
    const id = parseInt(parts[1], 10);
    if (!isNaN(id)) return id;
  }
  return null;
}

const routes = {
  "GET /todos": (req, res) => {
    sendJSON(res, 200, todos);
  },

  "GET /todos/:id": (req, res, id) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) {
      sendJSON(res, 404, { error: "Todo not found" });
      return;
    }
    sendJSON(res, 200, todo);
  },

  "POST /todos": async (req, res) => {
    let body;
    try {
      body = await getBody(req);
    } catch {
      sendJSON(res, 400, { error: "Invalid JSON" });
      return;
    }

    if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
      sendJSON(res, 400, { error: "Title is required" });
      return;
    }

    const todo = {
      id: nextId++,
      title: body.title.trim(),
      completed: body.completed === true,
    };

    todos.push(todo);
    sendJSON(res, 201, todo);
  },

  "PUT /todos/:id": async (req, res, id) => {
    const todo = todos.find((t) => t.id === id);
    if (!todo) {
      sendJSON(res, 404, { error: "Todo not found" });
      return;
    }

    let body;
    try {
      body = await getBody(req);
    } catch {
      sendJSON(res, 400, { error: "Invalid JSON" });
      return;
    }

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        sendJSON(res, 400, { error: "Title must be a non-empty string" });
        return;
      }
      todo.title = body.title.trim();
    }

    if (body.completed !== undefined) {
      if (typeof body.completed !== "boolean") {
        sendJSON(res, 400, { error: "Completed must be a boolean" });
        return;
      }
      todo.completed = body.completed;
    }

    sendJSON(res, 200, todo);
  },

  "DELETE /todos/:id": (req, res, id) => {
    const index = todos.findIndex((t) => t.id === id);
    if (index === -1) {
      sendJSON(res, 404, { error: "Todo not found" });
      return;
    }
    todos.splice(index, 1);
    res.writeHead(204);
    res.end();
  },
};

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  const id = parseId(pathname);

  let routeKey;
  if (id !== null) {
    routeKey = `${method} /todos/:id`;
  } else if (pathname === "/todos") {
    routeKey = `${method} /todos`;
  } else {
    routeKey = null;
  }

  const handler = routes[routeKey];

  if (handler) {
    if (handler.constructor.name === "AsyncFunction") {
      await handler(req, res, id);
    } else {
      handler(req, res, id);
    }
  } else {
    sendJSON(res, 404, { error: "Route not found" });
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
