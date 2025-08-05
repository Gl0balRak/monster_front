import { Query, QueryFolder, QueryFormData } from "../types/query.ts";

const STORAGE_KEY_FOLDERS = "query_folders";
const STORAGE_KEY_QUERIES = "query_list";

// Папки по умолчанию
const DEFAULT_FOLDERS: QueryFolder[] = [
  {
    id: "trash",
    name: "Корзина",
    queries: [],
    isSystem: true,
  },
  {
    id: "default",
    name: "Мои запросы",
    queries: [],
  },
];

export const queryStorage = {
  // Работа с папками
  getFolders(): QueryFolder[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_FOLDERS);
      if (!stored) {
        localStorage.setItem(
          STORAGE_KEY_FOLDERS,
          JSON.stringify(DEFAULT_FOLDERS),
        );
        return DEFAULT_FOLDERS;
      }

      const folders = JSON.parse(stored);

      // Убеждаемся что папка "Корзина" всегда существует
      const hasTrash = folders.some((f: QueryFolder) => f.id === "trash");
      if (!hasTrash) {
        folders.unshift(DEFAULT_FOLDERS[0]);
      }

      return folders;
    } catch (error) {
      console.error("Error loading folders:", error);
      return DEFAULT_FOLDERS;
    }
  },

  saveFolders(folders: QueryFolder[]): void {
    try {
      localStorage.setItem(STORAGE_KEY_FOLDERS, JSON.stringify(folders));
    } catch (error) {
      console.error("Error saving folders:", error);
    }
  },

  createFolder(name: string): QueryFolder {
    const folders = this.getFolders();
    const newFolder: QueryFolder = {
      id: Date.now().toString(),
      name,
      queries: [],
    };

    folders.push(newFolder);
    this.saveFolders(folders);
    return newFolder;
  },

  deleteFolder(folderId: string): void {
    const folders = this.getFolders();
    const updatedFolders = folders.filter(
      (f) => f.id !== folderId || f.isSystem,
    );
    this.saveFolders(updatedFolders);
  },

  renameFolder(folderId: string, newName: string): void {
    const folders = this.getFolders();
    const folder = folders.find((f) => f.id === folderId);
    if (folder && !folder.isSystem) {
      folder.name = newName;
      this.saveFolders(folders);
    }
  },

  // Работа с запросами
  getQueries(): Query[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_QUERIES);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error("Error loading queries:", error);
      return [];
    }
  },

  saveQueries(queries: Query[]): void {
    try {
      localStorage.setItem(STORAGE_KEY_QUERIES, JSON.stringify(queries));
    } catch (error) {
      console.error("Error saving queries:", error);
    }
  },

  createQuery(data: QueryFormData, folderId: string = "default"): Query {
    const queries = this.getQueries();
    const newQuery: Query = {
      id: Date.now().toString(),
      ...data,
      folderId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    queries.push(newQuery);
    this.saveQueries(queries);
    return newQuery;
  },

  updateQuery(queryId: string, data: Partial<QueryFormData>): void {
    const queries = this.getQueries();
    const query = queries.find((q) => q.id === queryId);
    if (query) {
      Object.assign(query, data, { updatedAt: new Date() });
      this.saveQueries(queries);
    }
  },

  deleteQuery(queryId: string): void {
    const queries = this.getQueries();
    const updatedQueries = queries.filter((q) => q.id !== queryId);
    this.saveQueries(updatedQueries);
  },

  moveQueryToFolder(queryId: string, folderId: string): void {
    const queries = this.getQueries();
    const query = queries.find((q) => q.id === queryId);
    if (query) {
      query.folderId = folderId;
      query.updatedAt = new Date();
      this.saveQueries(queries);
    }
  },

  getQueriesByFolder(folderId: string): Query[] {
    const queries = this.getQueries();
    return queries.filter((q) => q.folderId === folderId);
  },
};
