import React, { useState, useEffect } from "react";
import { Query, QueryFormData } from "../../types/query.ts";
import { Button } from "../ui/button.tsx";
import { Input } from "../ui/input.tsx";
import { Label } from "../ui/label.tsx";
import { Textarea } from "../ui/textarea.tsx";
import { Badge } from "../ui/badge.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card.tsx";
import { CustomCheckbox } from "../ui/custom-checkbox.tsx";
import { CustomSelect } from "../ui/custom-select.tsx";
import { useQueryStorage } from "../../hooks/useQueryStorage.ts";
import {
  PlayIcon,
  CalendarIcon,
  SaveIcon,
  XIcon,
  PencilIcon,
  CheckIcon,
} from "lucide-react";

interface EditableQueryDetailsProps {
  query: Query;
  onExecute: (query: Query) => void;
  onClose: () => void;
}

export function EditableQueryDetails({
  query,
  onExecute,
  onClose,
}: EditableQueryDetailsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedQuery, setEditedQuery] = useState<QueryFormData>({
    name: query.name,
    siteAddress: query.siteAddress,
    competitors: query.competitors,
    region: query.region,
    stopWords: query.stopWords,
    services: query.services,
  });

  const { updateQuery } = useQueryStorage();

  const regionOptions = [
    { value: "msk", label: "Москва (msk)" },
    { value: "spb", label: "Санкт-Петербург (spb)" },
    { value: "nsk", label: "Новосибирск (nsk)" },
    { value: "ekb", label: "Екатеринбург (ekb)" },
  ];

  const regionLabels: Record<string, string> = {
    msk: "Москва",
    spb: "Санкт-Петербург",
    nsk: "Новосибирск",
    ekb: "Екатеринбург",
  };

  const enabledServices = Object.entries(query.services)
    .filter(([_, enabled]) => enabled)
    .map(([service]) => {
      const serviceLabels: Record<string, string> = {
        keyso: "key.so",
        bukvarix: "Букварикс",
        yandexMetrika: "Яндекс.Метрика",
      };
      return serviceLabels[service] || service;
    });

  const competitors = query.competitors.filter((comp) => comp.trim() !== "");

  const handleSave = () => {
    updateQuery(query.id, editedQuery);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedQuery({
      name: query.name,
      siteAddress: query.siteAddress,
      competitors: query.competitors,
      region: query.region,
      stopWords: query.stopWords,
      services: query.services,
    });
    setIsEditing(false);
  };

  const addCompetitor = () => {
    if (editedQuery.competitors.length < 10) {
      setEditedQuery({
        ...editedQuery,
        competitors: [...editedQuery.competitors, ""],
      });
    }
  };

  const updateCompetitor = (index: number, value: string) => {
    const newCompetitors = [...editedQuery.competitors];
    newCompetitors[index] = value;
    setEditedQuery({ ...editedQuery, competitors: newCompetitors });
  };

  const removeCompetitor = (index: number) => {
    const newCompetitors = editedQuery.competitors.filter(
      (_, i) => i !== index,
    );
    if (newCompetitors.length === 0) {
      newCompetitors.push("");
    }
    setEditedQuery({ ...editedQuery, competitors: newCompetitors });
  };

  if (isEditing) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            Редактирование запроса
          </h2>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4" />
              Сохранить
            </Button>
            <Button variant="outline" onClick={handleCancel}>
              <XIcon className="h-4 w-4" />
              Отмена
            </Button>
          </div>
        </div>

        {/* Edit Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Основная информация</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Название запроса</Label>
                <Input
                  id="edit-name"
                  value={editedQuery.name}
                  onChange={(e) =>
                    setEditedQuery({ ...editedQuery, name: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="edit-site">Адрес сайта</Label>
                <Input
                  id="edit-site"
                  value={editedQuery.siteAddress}
                  onChange={(e) =>
                    setEditedQuery({
                      ...editedQuery,
                      siteAddress: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="edit-region">Регион</Label>
                <CustomSelect
                  value={editedQuery.region}
                  onValueChange={(value) =>
                    setEditedQuery({ ...editedQuery, region: value })
                  }
                  options={regionOptions}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Конкуренты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {editedQuery.competitors.map((competitor, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={competitor}
                    onChange={(e) => updateCompetitor(index, e.target.value)}
                    placeholder={`https://competitor${index + 1}.com`}
                  />
                  {(editedQuery.competitors.length > 1 ||
                    competitor.trim() !== "") && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeCompetitor(index)}
                    >
                      <XIcon className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              {editedQuery.competitors.length < 10 && (
                <Button variant="outline" onClick={addCompetitor}>
                  + Добавить конкурента
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Сервисы для сбора семантики</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CustomCheckbox
                    checked={editedQuery.services.keyso}
                    onCheckedChange={(checked) =>
                      setEditedQuery({
                        ...editedQuery,
                        services: { ...editedQuery.services, keyso: checked },
                      })
                    }
                  />
                  <Label>key.so</Label>
                </div>
                <div className="flex items-center gap-2">
                  <CustomCheckbox
                    checked={editedQuery.services.bukvarix}
                    onCheckedChange={(checked) =>
                      setEditedQuery({
                        ...editedQuery,
                        services: {
                          ...editedQuery.services,
                          bukvarix: checked,
                        },
                      })
                    }
                  />
                  <Label>Букварикс</Label>
                </div>
                <div className="flex items-center gap-2">
                  <CustomCheckbox
                    checked={editedQuery.services.yandexMetrika}
                    onCheckedChange={(checked) =>
                      setEditedQuery({
                        ...editedQuery,
                        services: {
                          ...editedQuery.services,
                          yandexMetrika: checked,
                        },
                      })
                    }
                  />
                  <Label>Яндекс.Метрика (Необходима авторизация)</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Стоп-слова</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={editedQuery.stopWords}
                onChange={(e) =>
                  setEditedQuery({ ...editedQuery, stopWords: e.target.value })
                }
                placeholder="Введите стоп-слова через запятую или с новой строки"
                className="min-h-[120px]"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{query.name}</h2>
          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <CalendarIcon className="h-4 w-4" />
              Создан: {new Date(query.createdAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <CalendarIcon className="h-4 w-4" />
              Изменен: {new Date(query.updatedAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2"
          >
            <PencilIcon className="h-4 w-4" />
            Редактировать
          </Button>
          <Button
            onClick={() => onExecute(query)}
            className="flex items-center gap-2"
          >
            <PlayIcon className="h-4 w-4" />
            Выполнить запрос
          </Button>
          <Button variant="outline" onClick={onClose}>
            Закрыть
          </Button>
        </div>
      </div>

      {/* Main Info - Read Only */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Основные параметры</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Адрес сайта
              </label>
              <p className="text-sm text-gray-900 break-all">
                {query.siteAddress}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">
                Регион
              </label>
              <p className="text-sm text-gray-900">
                {regionLabels[query.region] || query.region}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Сервисы</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {enabledServices.map((service) => (
                <Badge key={service} variant="secondary">
                  {service}
                </Badge>
              ))}
              {enabledServices.length === 0 && (
                <span className="text-sm text-gray-500">
                  Сервисы не выбраны
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Competitors */}
      <Card>
        <CardHeader>
          <CardTitle>Конкуренты ({competitors.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {competitors.length > 0 ? (
            <div className="space-y-2">
              {competitors.map((competitor, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 w-6">
                    {index + 1}.
                  </span>
                  <span className="text-sm text-gray-900 break-all">
                    {competitor}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-sm text-gray-500">Конкуренты не указаны</span>
          )}
        </CardContent>
      </Card>

      {/* Stop Words */}
      <Card>
        <CardHeader>
          <CardTitle>Стоп-слова</CardTitle>
        </CardHeader>
        <CardContent>
          {query.stopWords.trim() ? (
            <div className="bg-gray-50 rounded p-3">
              <pre className="text-sm text-gray-900 whitespace-pre-wrap break-words">
                {query.stopWords}
              </pre>
            </div>
          ) : (
            <span className="text-sm text-gray-500">Стоп-слова не указаны</span>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
