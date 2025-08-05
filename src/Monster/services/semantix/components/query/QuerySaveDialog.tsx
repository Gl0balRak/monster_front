import React, { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { QueryFormData } from "../../types/query";
import { useQueryStorage } from "../../hooks/useQueryStorage";
import { SimpleDialog } from "./SimpleDialog.tsx";

interface QuerySaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  queryData: QueryFormData;
  onSaved?: () => void;
}

export function QuerySaveDialog({
  open,
  onOpenChange,
  queryData,
  onSaved,
}: QuerySaveDialogProps) {
  const [queryName, setQueryName] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState("default");
  const [newFolderName, setNewFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const { folders, createQuery, createFolder } = useQueryStorage();

  const handleSave = async () => {
    if (!queryName.trim()) return;

    let folderId = selectedFolderId;

    // Если создаем новую папку
    if (isCreatingFolder && newFolderName.trim()) {
      const newFolder = createFolder(newFolderName.trim());
      folderId = newFolder.id;
    }

    // Создаем запрос
    createQuery(
      {
        ...queryData,
        name: queryName.trim(),
      },
      folderId,
    );

    // Сбрасываем форму
    setQueryName("");
    setNewFolderName("");
    setIsCreatingFolder(false);
    setSelectedFolderId("default");

    onOpenChange(false);
    onSaved?.();
  };

  const handleClose = () => {
    setQueryName("");
    setNewFolderName("");
    setIsCreatingFolder(false);
    setSelectedFolderId("default");
    onOpenChange(false);
  };

  return (
    <SimpleDialog
      open={open}
      onOpenChange={handleClose}
      title="Сохранить запрос"
      footer={
        <>
          <Button variant="outline" onClick={handleClose}>
            Отмена
          </Button>
          <Button
            onClick={handleSave}
            disabled={
              !queryName.trim() || (isCreatingFolder && !newFolderName.trim())
            }
          >
            Сохранить
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="query-name">Название запроса</Label>
          <Input
            id="query-name"
            value={queryName}
            onChange={(e) => setQueryName(e.target.value)}
            placeholder="Введите название запроса"
          />
        </div>

        <div className="grid gap-2">
          <Label>Папка</Label>
          <div className="flex gap-2">
            <Select
              value={isCreatingFolder ? "new" : selectedFolderId}
              onValueChange={(value) => {
                if (value === "new") {
                  setIsCreatingFolder(true);
                } else {
                  setIsCreatingFolder(false);
                  setSelectedFolderId(value);
                }
              }}
            >
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Выберите папку" />
              </SelectTrigger>
              <SelectContent>
                {folders
                  .filter((f) => f.id !== "trash")
                  .map((folder) => (
                    <SelectItem key={folder.id} value={folder.id}>
                      {folder.name}
                    </SelectItem>
                  ))}
                <SelectItem value="new">+ Создать новую папку</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isCreatingFolder && (
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Название новой папки"
              className="mt-2"
            />
          )}
        </div>
      </div>
    </SimpleDialog>
  );
}
