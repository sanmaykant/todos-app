import React, { useState } from 'react';
import api from '../services/api';

function TodoForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/todos', formData);
      setFormData({ title: '', description: '', priority: 'medium' });
      window.location.reload();
    } catch (error) {
      console.error('Error creating todo:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg shadow mb-6">
      <div className="space-y-4">
        <input
          type="text"
          placeholder="What needs to be done?"
          className="w-full p-3 border rounded-lg"
          value={formData.title}
          onChange={(e) => setFormData({...formData, title: e.target.value})}
          required
        />

        <textarea
          placeholder="Description (optional)"
          className="w-full p-3 border rounded-lg"
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          rows={2}
        />

        <div className="flex space-x-4">
          <select
            className="p-2 border rounded"
            value={formData.priority}
            onChange={(e) => setFormData({...formData, priority: e.target.value})}
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>

          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Add Todo
          </button>
        </div>
      </div>
    </form>
  );
}

export default TodoForm;
