import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { HistoryItem } from '../types/history';
import { HistoryService } from '../services/historyService';

interface HistoryContextType {
  history: HistoryItem[];
  isLoading: boolean;
  reloadHistory: () => Promise<void>;
  getTaskHistory: (taskId: string) => Promise<HistoryItem[]>;
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

export const HistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reloadHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await HistoryService.getHistory();
      setHistory(items);
    } catch (error) {
      console.warn('[HistoryContext] Error loading history:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getTaskHistory = useCallback(async (taskId: string) => {
    return await HistoryService.getTaskHistory(taskId);
  }, []);

  useEffect(() => {
    reloadHistory();
  }, [reloadHistory]);

  return (
    <HistoryContext.Provider
      value={{
        history,
        isLoading,
        reloadHistory,
        getTaskHistory,
      }}
    >
      {children}
    </HistoryContext.Provider>
  );
};

export const useHistory = (): HistoryContextType => {
  const context = useContext(HistoryContext);
  if (!context) {
    throw new Error('useHistory must be used within a HistoryProvider');
  }
  return context;
};
