import React, { useRef } from 'react';
import Header from '../components/Header';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';
import Chat from '../components/Chat';

function Dashboard() {
  const todosRef = useRef();

  const handlAiResponse = response => {
    if (response.data.action) {
      todosRef.current?.reloadTodos()
    }
  }

  return (
    <div>
      <Header />
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-3xl font-bold mb-6">My Todos</h1>
        <TodoForm />
        <TodoList ref={todosRef} />
      </div>
      <Chat onAiResponse={handlAiResponse} />
    </div>
  );
}

export default Dashboard;
