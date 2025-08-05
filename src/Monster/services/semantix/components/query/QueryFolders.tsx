import React, { useState } from "react";
import { Button } from "../ui/button.tsx";
import { Input } from "../ui/input.tsx";
import { QueryFolder, Query } from "../..//types/query.ts";
import { useQueryStorage } from "../../hooks/useQueryStorage.ts";
import {
  FolderIcon,
  TrashIcon,
  PlusIcon,
  PencilIcon,
  CheckIcon,
  XIcon,
  PlayIcon,
  EyeIcon,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "../../lib/utils.ts";

interface QueryFoldersProps {
  selectedFolderId?: string;
  onFolderSelect: (folderId: string) => void;
  onQuerySelect: (query: Query) => void;
  onQueryExecute: (query: Query) => void;
  onHideQueries?: () => void;
  className?: string;
}

export function QueryFolders({
  selectedFolderId,
  onFolderSelect,
  onQuerySelect,
  onQueryExecute,
  onHideQueries,
  className,
}: QueryFoldersProps) {
  const {
    folders,
    queries,
    createFolder,
    deleteFolder,
    renameFolder,
    moveQueryToFolder,
    deleteQuery,
    getQueriesByFolder,
  } = useQueryStorage();

  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["default"]),
  );

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      createFolder(newFolderName.trim());
      setNewFolderName("");
      setIsCreatingFolder(false);
    }
  };

  const handleRenameFolder = (folderId: string) => {
    if (editingName.trim()) {
      renameFolder(folderId, editingName.trim());
    }
    setEditingFolderId(null);
    setEditingName("");
  };

  const startEditing = (folder: QueryFolder) => {
    if (!folder.isSystem) {
      setEditingFolderId(folder.id);
      setEditingName(folder.name);
    }
  };

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const handleMoveToTrash = (queryId: string) => {
    moveQueryToFolder(queryId, "trash");
  };

  const handleDeletePermanently = (queryId: string) => {
    deleteQuery(queryId);
  };

  return (
    <div
      className={cn(
        "w-80 bg-white border-l border-gray-200 flex flex-col",
        className,
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900">Сохраненные запросы</h3>
          <div className="flex items-center gap-2 h-12">
            <Button
              onClick={() => setIsCreatingFolder(true)}
              className="flex items-center justify-center gap-2 rounded bg-blue-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-blue-700 focus:bg-blue-700"
            >
              <PlusIcon className="h-5 w-5" />
              Создать папку
            </Button>
            {onHideQueries && (
              <Button
                onClick={onHideQueries}
                className="flex items-center justify-center gap-2 rounded border border-gray-300 bg-white px-4 py-3 text-base font-semibold leading-6 text-gray-700 transition-colors hover:bg-gray-50 focus:bg-gray-50 min-w-[220px]"
              >
                <FolderIcon className="h-5 w-5" />
                Скрыть запросы
              </Button>
            )}
          </div>
        </div>

        {isCreatingFolder && (
          <div className="flex gap-2 mt-3">
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Название папки"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateFolder();
                if (e.key === "Escape") {
                  setIsCreatingFolder(false);
                  setNewFolderName("");
                }
              }}
              autoFocus
            />
            <Button size="sm" onClick={handleCreateFolder}>
              <CheckIcon className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsCreatingFolder(false);
                setNewFolderName("");
              }}
            >
              <XIcon className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Folders List */}
      <div className="flex-1 overflow-y-auto">
        {folders.map((folder) => {
          const folderQueries = getQueriesByFolder(folder.id);
          const isExpanded = expandedFolders.has(folder.id);
          const isSelected = selectedFolderId === folder.id;

          return (
            <div key={folder.id} className="border-b border-gray-100">
              <div
                className={cn(
                  "flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer",
                  isSelected && "bg-blue-50 border-r-2 border-blue-500",
                )}
                onClick={() => {
                  onFolderSelect(folder.id);
                  toggleFolder(folder.id);
                }}
              >
                <div className="flex items-center gap-2 flex-1">
                  {folder.id === "trash" ? (
                    <TrashIcon className="h-4 w-4 text-gray-500" />
                  ) : (
                    <FolderIcon className="h-4 w-4 text-gray-500" />
                  )}

                  {editingFolderId === folder.id ? (
                    <Input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="h-6"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameFolder(folder.id);
                        if (e.key === "Escape") setEditingFolderId(null);
                      }}
                      onBlur={() => handleRenameFolder(folder.id)}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span className="text-sm font-medium text-gray-900">
                      {folder.name}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-xs text-gray-500">
                    {folderQueries.length}
                  </span>

                  {!folder.isSystem && (
                    <DropdownMenu.Root>
                      <DropdownMenu.Trigger asChild>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <PencilIcon className="h-3 w-3" />
                        </Button>
                      </DropdownMenu.Trigger>
                      <DropdownMenu.Portal>
                        <DropdownMenu.Content className="min-w-[8rem] overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md">
                          <DropdownMenu.Item
                            className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                            onClick={() => startEditing(folder)}
                          >
                            Переименовать
                          </DropdownMenu.Item>
                          <DropdownMenu.Item
                            className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 text-red-600"
                            onClick={() => deleteFolder(folder.id)}
                          >
                            Удалить
                          </DropdownMenu.Item>
                        </DropdownMenu.Content>
                      </DropdownMenu.Portal>
                    </DropdownMenu.Root>
                  )}
                </div>
              </div>

              {/* Queries in folder */}
              {isExpanded && folderQueries.length > 0 && (
                <div className="bg-gray-50">
                  {folderQueries.map((query) => (
                    <div
                      key={query.id}
                      className="flex items-center justify-between px-6 py-2 hover:bg-gray-100 border-b border-gray-200 last:border-b-0"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {query.name}
                        </div>
                        <div className="text-xs text-gray-500 truncate">
                          {query.siteAddress}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 ml-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => onQuerySelect(query)}
                          title="Просмотреть"
                        >
                          <EyeIcon className="h-3 w-3" />
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => onQueryExecute(query)}
                          title="Выполнить"
                        >
                          <PlayIcon className="h-3 w-3" />
                        </Button>

                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                            >
                              •••
                            </Button>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Portal>
                            <DropdownMenu.Content className="min-w-[8rem] overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md">
                              {folder.id !== "trash" ? (
                                <DropdownMenu.Item
                                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 text-orange-600"
                                  onClick={() => handleMoveToTrash(query.id)}
                                >
                                  В корзину
                                </DropdownMenu.Item>
                              ) : (
                                <DropdownMenu.Item
                                  className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 text-red-600"
                                  onClick={() =>
                                    handleDeletePermanently(query.id)
                                  }
                                >
                                  Удалить навсегда
                                </DropdownMenu.Item>
                              )}
                            </DropdownMenu.Content>
                          </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
