import express from 'express';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { JsonOutputParser } from "@langchain/core/output_parsers";
import Todo from '../models/Todo.js';
import { protect } from '../middleware/auth.js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.0-flash-thinking-exp-1219",
  temperature: 0.1,
  maxTokens: 1000,
  apiKey: process.env.GEMINI_API_KEY,
});
const jsonParser = new JsonOutputParser();

const parseUserIntent = async (message, todos) => {
  const actionPrompt = `Analyze this user message and determine if they want to perform a specific todo action.

User message: "${message}"

Current todos:
${todos.slice(0, 5).map((t, i) => `${i + 1}. ${t.title} (${t.completed ? 'done' : 'pending'})`).join('\n')}

Respond with JSON in this format:
{
  "action": "create|delete|toggle|list|none",
  "todoTitle": "title if creating",
  "todoDescription": "description if provided",
  "priority": "low|medium|high",
  "todoIndex": number (if deleting/toggling by position),
  "todoId": "id if specific todo mentioned"
}

Examples:
- "Create a todo: Buy groceries" → {"action": "create", "todoTitle": "Buy groceries", "priority": "medium"}
- "Delete the first todo" → {"action": "delete", "todoIndex": 0}
- "Remove buy groceries task" → {"action": "delete", "todoTitle": "buy groceries"}
- "Mark first todo as done" → {"action": "toggle", "todoIndex": 0}
- "Show my tasks" → {"action": "list"}
- General questions → {"action": "none"}`;

  try {
    const response = await llm.invoke(actionPrompt);
    return jsonParser.parse(response.content)
  } catch (error) {
    console.error('Error parsing user intent:', error);
    return { action: "none" };
  }
};

const findTodoByReference = (todos, todoTitle, todoIndex) => {
  if (typeof todoIndex === 'number' && todoIndex >= 0 && todoIndex < todos.length) {
    return todos[todoIndex];
  }

  if (todoTitle) {
    return todos.find(todo => 
      todo.title.toLowerCase().includes(todoTitle.toLowerCase())
    );
  }

  return null;
};

router.post('/message', protect, async (req, res) => {
  try {
    const { message } = req.body;
    const todos = await Todo.find({ userId: req.user.userId }).sort({ createdAt: -1 });

    const intent = await parseUserIntent(message, todos);

    let responseMessage = '';
    let actionPerformed = null;
    let todoData = null;

    switch (intent.action) {
      case 'create':
        if (intent.todoTitle) {
          const newTodo = new Todo({
            title: intent.todoTitle,
            description: intent.todoDescription || '',
            priority: intent.priority || 'medium',
            userId: req.user.userId
          });

          await newTodo.save();
          todoData = newTodo;
          actionPerformed = 'created';
          responseMessage = `✅ Great! I've created a new todo: "${intent.todoTitle}" with ${intent.priority || 'medium'} priority.`;
        } else {
          responseMessage = "I'd be happy to create a todo for you! Please specify what task you'd like to add.";
        }
        break;

      case 'delete':
        const todoToDelete = findTodoByReference(todos, intent.todoTitle, intent.todoIndex);

        if (todoToDelete) {
          await Todo.findByIdAndDelete(todoToDelete._id);
          todoData = todoToDelete;
          actionPerformed = 'deleted';
          responseMessage = `🗑️ I've deleted the todo: "${todoToDelete.title}" for you.`;
        } else if (typeof intent.todoIndex === 'number') {
          responseMessage = `I couldn't find a todo at position ${intent.todoIndex + 1}. You have ${todos.length} todos total.`;
        } else {
          responseMessage = `I couldn't find a todo matching "${intent.todoTitle}". Could you be more specific?`;
        }
        break;

      case 'toggle':
        const todoToToggle = findTodoByReference(todos, intent.todoTitle, intent.todoIndex);

        if (todoToToggle) {
          todoToToggle.completed = !todoToToggle.completed;
          await todoToToggle.save();
          todoData = todoToToggle;
          actionPerformed = 'toggled';
          responseMessage = `✨ I've marked "${todoToToggle.title}" as ${todoToToggle.completed ? 'completed' : 'pending'}.`;
        } else {
          responseMessage = `I couldn't find the todo you want to update. Could you be more specific?`;
        }
        break;

      case 'list':
        if (todos.length === 0) {
          responseMessage = "You don't have any todos yet. Would you like me to help you create your first one?";
        } else {
          const todoList = todos.slice(0, 10).map((todo, i) => 
            `${i + 1}. ${todo.title} ${todo.completed ? '✅' : '⏳'} (${todo.priority})`
          ).join('\n');

          responseMessage = `📋 Here are your todos:\n\n${todoList}`;

          if (todos.length > 10) {
            responseMessage += `\n\n... and ${todos.length - 10} more todos.`;
          }
        }
        break;

      default:
        const conversationPrompt = `You are a helpful todo assistant. The user has ${todos.length} todos, ${todos.filter(t => t.completed).length} completed.

User message: ${message}

Recent todos:
${todos.slice(0, 5).map(t => `- ${t.title} (${t.completed ? 'done' : 'pending'})`).join('\n')}

Provide a helpful, encouraging response about task management. You can:
- Create todos by saying "create todo: [title]"  
- Delete todos by saying "delete todo [title]" or "delete first todo"
- Mark todos complete by saying "complete [todo]"
- List todos by saying "show my todos"

Keep your response concise and friendly.`;

        const response = await llm.invoke(conversationPrompt);
        responseMessage = response.content;
        break;
    }

    res.json({
      success: true,
      data: {
        message: responseMessage,
        timestamp: new Date().toISOString(),
        action: actionPerformed,
        todoData: todoData,
        intent: intent.action !== 'none' ? intent : null
      }
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Chat service unavailable. Please try again.' 
    });
  }
});

router.post('/quick-create', protect, async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    const newTodo = new Todo({
      title,
      description: description || '',
      priority: priority || 'medium',
      userId: req.user.userId
    });

    await newTodo.save();

    res.json({
      success: true,
      data: {
        message: `✅ Created todo: "${title}"`,
        todoData: newTodo,
        action: 'created'
      }
    });
  } catch (error) {
    console.error('Quick create error:', error);
    res.status(500).json({ success: false, message: 'Failed to create todo' });
  }
});

router.delete('/quick-delete/:id', protect, async (req, res) => {
  try {
    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!todo) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }

    res.json({
      success: true,
      data: {
        message: `🗑️ Deleted todo: "${todo.title}"`,
        todoData: todo,
        action: 'deleted'
      }
    });
  } catch (error) {
    console.error('Quick delete error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete todo' });
  }
});

export default router;
