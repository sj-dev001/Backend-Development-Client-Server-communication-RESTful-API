# Todo List API

A RESTful To-Do List backend built with only Node.js core modules (no Express, no database). Data is stored in-memory.

## Features

- Create a todo task
- Read all tasks or a single task
- Update a task's title or completion status
- Delete a task
- Input validation and proper HTTP status codes

## Tech Stack

- **Runtime:** Node.js (core modules only: `http`, `url`)
- **Data:** In-memory array

## Installation

```bash
node server.js
```

The server starts on `http://localhost:3000` by default. Set the `PORT` environment variable to change it.

## API Endpoints

### List all todos

```
GET /todos
```

### Get a single todo

```
GET /todos/:id
```

### Create a todo

```
POST /todos
Content-Type: application/json

{
  "title": "Buy groceries",
  "completed": false
}
```

- `title` (required): non-empty string
- `completed` (optional): boolean, defaults to `false`

### Update a todo

```
PUT /todos/:id
Content-Type: application/json

{
  "title": "Buy vegetables",
  "completed": true
}
```

Both `title` and `completed` are optional on update.

### Delete a todo

```
DELETE /todos/:id
```

## Status Codes

| Code | Meaning            |
|------|--------------------|
| 200  | Success            |
| 201  | Created            |
| 204  | No Content         |
| 400  | Bad Request        |
| 404  | Not Found          |

## Folder Structure

```
.
├── server.js
├── README.md
```
