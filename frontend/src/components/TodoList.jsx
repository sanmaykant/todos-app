import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Check, Trash2 } from 'lucide-react';
import api from '../services/api';

const TodoList = forwardRef((_, ref) => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);

    useImperativeHandle(ref, () => ({
      reloadTodos() {
        fetchTodos()
      },
    }));

  const fetchTodos = async () => {
    try {
      const response = await api.get('/todos');
      setTodos(response.data.data);
    } catch (error) {
      console.error('Error fetching todos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const toggleTodo = async (id) => {
    try {
      const response = await api.patch(`/todos/${id}/toggle`);
      setTodos(todos.map(todo => 
        todo._id === id ? response.data.data : todo
      ));
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await api.delete(`/todos/${id}`);
      setTodos(todos.filter(todo => todo._id !== id));
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  if (loading) return <div className="text-center p-8">Loading...</div>;

  return (
    <div>
      <div className="space-y-2">
        {todos.length === 0 ? (
          <div className="text-center p-8 text-gray-500">
            No todos yet. Create your first todo above!
          </div>
        ) : (
          todos.map(todo => (
            <div key={todo._id} className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => toggleTodo(todo._id)}
                  className={`p-1 rounded ${todo.completed ? 'text-green-600' : 'text-gray-400'}`}
                >
                  <Check size={20} />
                </button>
                
                <div className={todo.completed ? 'line-through text-gray-500' : ''}>
                  <h3 className="font-medium">{todo.title}</h3>
                  {todo.description && (
                    <p className="text-sm text-gray-600">{todo.description}</p>
                  )}
                  <span className={`text-xs px-2 py-1 rounded ${
                    todo.priority === 'high' ? 'bg-red-100 text-red-800' :
                    todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {todo.priority}
                  </span>
                </div>
              </div>
              
              <button
                onClick={() => deleteTodo(todo._id)}
                className="text-red-600 hover:text-red-800 p-1"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
});

export default TodoList;
