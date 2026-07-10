import { createContext, useContext, useState, useCallback } from 'react';
import api from '../assets/api';

const TaskContext = createContext();

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within TaskProvider');
  }
  return context;
};

export const TaskProvider = ({ children }) => {
  const [taskCount, setTaskCount] = useState(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refreshData = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  const updateTaskCount = useCallback((count) => {
    setTaskCount(count);
  }, []);

  return (
    <TaskContext.Provider value={{
      taskCount,
      updateTaskCount,
      refreshData,
      refreshTrigger,
    }}>
      {children}
    </TaskContext.Provider>
  );
};
