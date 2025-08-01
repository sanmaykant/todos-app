# Todo App with AI Assistant

A full-stack todo application featuring an intelligent AI assistant that can manage your tasks through natural language commands.

## Features

- User authentication (register/login)
- Create, read, delete todos
- Todo priorities (low, medium, high)
- Mark todos as complete/incomplete
- AI chat assistant powered by Google Gemini
- Natural language todo management
- Real-time chat interface
- Responsive design

## Tech Stack

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JWT authentication
- Google Gemini AI integration
- LangChain for AI processing

### Frontend
- React 18
- Vite build tool
- Axios for API calls
- Tailwind CSS for styling
- React Router for navigation

## Prerequisites

Before running this application, make sure you have:

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Google Gemini API key

## Installation

### 1. Clone the repository

```bash
git clone git@github.com:sanmaykant/todos-app.git
cd todos-app
```


### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
MONGODB_URI=mongodb://localhost:27017/simple-todos
PORT=5000
JWT_SECRET=your-secret-key-here
GEMINI_API_KEY=your-gemini-api-key-here
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

## Getting API Keys

### Google Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Create a new API key
3. Copy the key to your backend `.env` file

## Running the Application

### Start the Backend Server

```bash
cd backend
npm run dev
```

### Start the Frontend Development Server

```bash
cd frontend
npm run dev
```

## Usage

### Basic Todo Operations

1. Register a new account or login
2. Create todos using the form
3. Mark todos as complete by clicking the check button
4. Delete todos using the trash button

### AI Assistant Commands

The AI assistant can understand natural language commands:

- **Create todos**: "Create todo: Buy groceries"
- **Delete todos**: "Delete the first todo" or "Remove buy groceries"
- **Mark complete**: "Complete first todo" or "Mark buy groceries as done"
- **List todos**: "Show my todos" or "What do I need to do?"
- **General help**: "How can I be more productive?"

### Quick Actions

Use the quick action buttons in the chat interface:

- Add Todo
- List Todos
- Delete Todo
- Get Tips
