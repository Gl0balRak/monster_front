import React from "react";
import { Query } from "../../types/query";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  PlayIcon,
  CalendarIcon,
  GlobeIcon,
  UsersIcon,
  FilterIcon,
  SettingsIcon,
} from "lucide-react";

interface QueryDetailsProps {
  query: Query | null;
  onExecute: (query: Query) => void;
  onClose: () => void;
}

export function QueryDetails({ query, onExecute, onClose }: QueryDetailsProps) {
  if (!query) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Выберите запрос для просмотра деталей
      </div>
    );
  }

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

      {/* Main Info */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GlobeIcon className="h-4 w-4" />
              Основные параметры
            </CardTitle>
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
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-4 w-4" />
              Сервисы
            </CardTitle>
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
          <CardTitle className="flex items-center gap-2">
            <UsersIcon className="h-4 w-4" />
            Конкуренты ({competitors.length})
          </CardTitle>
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
          <CardTitle className="flex items-center gap-2">
            <FilterIcon className="h-4 w-4" />
            Стоп-слова
          </CardTitle>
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
