import { useState, useEffect, useCallback } from "react";
import { Query, QueryFolder, QueryFormData } from "../types/query.ts";
import { queryStorage } from "../lib/queryStorage.ts";

export function useQueryStorage() {
  const [folders, setFolders] = useState<QueryFolder[]>([]);
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(() => {
    setLoading(true);
    try {
      const loadedFolders = queryStorage.getFolders();
      const loadedQueries = queryStorage.getQueries();
      setFolders(loadedFolders);
      setQueries(loadedQueries);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const createFolder = useCallback((name: string) => {
    const newFolder = queryStorage.createFolder(name);
    setFolders((prev) => [...prev, newFolder]);
    return newFolder;
  }, []);

  const deleteFolder = useCallback((folderId: string) => {
    queryStorage.deleteFolder(folderId);
    setFolders((prev) => prev.filter((f) => f.id !== folderId || f.isSystem));
  }, []);

  const renameFolder = useCallback((folderId: string, newName: string) => {
    queryStorage.renameFolder(folderId, newName);
    setFolders((prev) =>
      prev.map((f) => (f.id === folderId ? { ...f, name: newName } : f)),
    );
  }, []);

  const createQuery = useCallback(
    (data: QueryFormData, folderId: string = "default") => {
      const newQuery = queryStorage.createQuery(data, folderId);
      setQueries((prev) => [...prev, newQuery]);
      return newQuery;
    },
    [],
  );

  const updateQuery = useCallback(
    (queryId: string, data: Partial<QueryFormData>) => {
      queryStorage.updateQuery(queryId, data);
      setQueries((prev) =>
        prev.map((q) =>
          q.id === queryId ? { ...q, ...data, updatedAt: new Date() } : q,
        ),
      );
    },
    [],
  );

  const deleteQuery = useCallback((queryId: string) => {
    queryStorage.deleteQuery(queryId);
    setQueries((prev) => prev.filter((q) => q.id !== queryId));
  }, []);

  const moveQueryToFolder = useCallback((queryId: string, folderId: string) => {
    queryStorage.moveQueryToFolder(queryId, folderId);
    setQueries((prev) =>
      prev.map((q) =>
        q.id === queryId ? { ...q, folderId, updatedAt: new Date() } : q,
      ),
    );
  }, []);

  const getQueriesByFolder = useCallback(
    (folderId: string) => {
      return queries.filter((q) => q.folderId === folderId);
    },
    [queries],
  );

  return {
    folders,
    queries,
    loading,
    createFolder,
    deleteFolder,
    renameFolder,
    createQuery,
    updateQuery,
    deleteQuery,
    moveQueryToFolder,
    getQueriesByFolder,
    refresh: loadData,
  };
}
