import React, { useState, useMemo, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table.tsx";
import { Input } from "./ui/input.tsx";
import { Button } from "./ui/button.tsx";
import { Label } from "./ui/label.tsx";
import {
  ChevronUp,
  ChevronDown,
  Filter,
  RotateCcw,
  Trash2,
  HelpCircle,
} from "lucide-react";
import { useToast } from "../hooks/use-toast.ts";
import { cn } from "../lib/utils.ts";
import { buildUrl, API_CONFIG } from "../config/api.ts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog.tsx";
import { CustomSelect } from "./ui/custom-select.tsx";
import { CustomCheckbox } from "./ui/custom-checkbox.tsx";
import { WhiteCheckbox } from "./ui/white-checkbox.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip.tsx";

interface QueryData {
  id: number;
  query: string;
  relevantPage: string;
  group: string;
  position: number;
  w: number;
  wQuoted: number;
  notW: number;
  demand: number;
  clicks: number;
  competition: "Высокая" | "Умеренная" | "Низкая";
  commerce: number;
}

// ��ример д��нных для таблицы
const mockData: QueryData[] = [];

type SortField =
  | "w"
  | "wQuoted"
  | "notW"
  | "demand"
  | "clicks"
  | "commerce"
  | "competition"
  | "group"
  | "position"
  | "relevantPage";
type SortDirection = "asc" | "desc" | null;

interface ColumnFilter {
  w: { min: string; max: string };
  wQuoted: { min: string; max: string };
  notW: { min: string; max: string };
  demand: { min: string; max: string };
  clicks: { min: string; max: string };
  commerce: { min: string; max: string };
  group: { min: string; max: string };
  competition: { min: string; max: string };
  position: { min: string; max: string };
  relevantPage: { min: string; max: string };
}

interface CleaningSettings {
  duplicates: boolean;
  stopWords: boolean;
  latin: boolean;
  numbers: boolean;
  singleWords: boolean;
  specialChars: boolean;
  adult: boolean;
  cities: boolean;
  wordRepeats: boolean;
}

interface ClusteringSettings {
  groupingMethod: string;
  groupingLevel: number;
  checkDepth: string;
  excludeMain: boolean;
  searchEngine: string;
}

interface SearchSuggestionsSettings {
  method: string;
  searchEngine: string;
  depth: number;
  excludePorn: boolean;
  excludeNews: boolean;
}

interface QueryTableProps {
  region?: string;
  domain?: string;
  competitors?: string[];
  services?: {
    keyso: boolean;
    bukvarix: boolean;
    yandexMetrika: boolean;
    yandexWebmaster: boolean;
    ahrefs: boolean;
    gsc: boolean;
  };
  stopWords?: string;
  excludeCities?: string;
  cleaningSettings?: CleaningSettings;
  clusteringSettings?: ClusteringSettings;
  searchSuggestionsSettings?: SearchSuggestionsSettings;
  onDataRefresh?: () => void;
}

// Выносим FilterInput за пределы основного компонента, чтобы избежать потери фокуса
const FilterInput = React.memo(
  ({
    field,
    type,
    placeholder,
    filters,
    onFilterChange,
  }: {
    field: string;
    type: "min" | "max";
    placeholder: string;
    filters: ColumnFilter;
    onFilterChange: (field: string, type: "min" | "max", value: string) => void;
  }) => (
    <Input
      type="number"
      placeholder={placeholder}
      value={filters[field as keyof ColumnFilter]?.[type] || ""}
      onChange={(e) => onFilterChange(field, type, e.target.value)}
      className="h-8 w-20 text-xs"
    />
  ),
);

// Компонент для отображения конкурентности с цветным ин���икатором
const CompetitionIndicator = ({
  level,
}: {
  level: "Высокая" | "Умеренная" | "Низкая" | string;
}) => {
  const getColorClass = () => {
    switch (level) {
      case "Высокая":
        return "bg-red-500";
      case "Умеренная":
        return "bg-yellow-500";
      case "Низкая":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="flex items-center justify-center gap-2 w-full">
      <div
        className={cn("w-3 h-3 rounded-full flex-shrink-0", getColorClass())}
      />
      <span className="text-sm">{level}</span>
    </div>
  );
};

// Компонент для информационного tooltip
const InfoTooltip = ({ content }: { content: string }) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <HelpCircle
          className="text-gray-400 hover:text-gray-600 cursor-help ml-1 flex-shrink-0"
          style={{
            width: "16px",
            height: "16px",
            minWidth: "16px",
            minHeight: "16px",
          }}
        />
      </TooltipTrigger>
      <TooltipContent>
        <p className="max-w-xs text-sm text-left">{content}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

export function QueryTable({
  region = "msk",
  domain = "wildberries.ru",
  competitors = [],
  services = {
    keyso: true,
    bukvarix: true,
    yandexMetrika: true,
    yandexWebmaster: false,
    ahrefs: false,
    gsc: false,
  },
  stopWords = "",
  excludeCities = "",
  cleaningSettings = {
    duplicates: false,
    stopWords: false,
    latin: false,
    numbers: false,
    singleWords: false,
    specialChars: false,
    adult: false,
    cities: false,
    wordRepeats: false,
  },
  clusteringSettings = {
    groupingMethod: "soft",
    groupingLevel: 3,
    checkDepth: "10",
    excludeMain: false,
    searchEngine: "yandex",
  },
  searchSuggestionsSettings = {
    method: "nrm",
    searchEngine: "yandex",
    depth: 1,
    excludePorn: false,
    excludeNews: false,
  },
  onDataRefresh,
}: QueryTableProps) {
  const { toast } = useToast();
  const [data, setData] = useState<QueryData[]>(mockData);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDownloadingShort, setIsDownloadingShort] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isParsingFreq, setIsParsingFreq] = useState(false);
  const [isLoadingDemand, setIsLoadingDemand] = useState(false);
  const [isCheckingCompetition, setIsCheckingCompetition] = useState(false);
  const [isCheckingCommerce, setIsCheckingCommerce] = useState(false);
  const [isClustering, setIsClustering] = useState(false);

  // Новые состояния
  const [hideTrash, setHideTrash] = useState(true);
  const [editingGroupId, setEditingGroupId] = useState<number | null>(null);
  const [editingGroupValue, setEditingGroupValue] = useState("");
  const [activeTasks, setActiveTasks] = useState<any[]>([]);
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupModalValue, setGroupModalValue] = useState("");
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(50);

  // Group suggestions
  const [groupSuggestions, setGroupSuggestions] = useState<string[]>([]);
  const [showGroupSuggestions, setShowGroupSuggestions] = useState(false);
  const [showGroupModalSuggestions, setShowGroupModalSuggestions] =
    useState(false);
  const [isParsingSearchSuggestions, setIsParsingSearchSuggestions] =
    useState(false);
  const [showOperationDialog, setShowOperationDialog] = useState(false);
  const [operationType, setOperationType] = useState("");
  const [operationTarget, setOperationTarget] = useState("Не корзина");
  const [availableGroups, setAvailableGroups] = useState<string[]>([]);
  const [showSearchSuggestionsConfirm, setShowSearchSuggestionsConfirm] =
    useState(false);
  const [searchSuggestionsWordCount, setSearchSuggestionsWordCount] =
    useState(0);
  const [
    showSearchSuggestionsGroupSelect,
    setShowSearchSuggestionsGroupSelect,
  ] = useState(false);
  const [selectedSearchSuggestionsGroup, setSelectedSearchSuggestionsGroup] =
    useState("Не корзина");

  // Frequency parsing settings
  const [frequencyOptions, setFrequencyOptions] = useState({
    w: false,
    wQuoted: false,
    notW: false,
  });

  const [filters, setFilters] = useState<ColumnFilter>({
    w: { min: "", max: "" },
    wQuoted: { min: "", max: "" },
    notW: { min: "", max: "" },
    demand: { min: "", max: "" },
    clicks: { min: "", max: "" },
    commerce: { min: "", max: "" },
    group: { min: "", max: "" },
    competition: { min: "", max: "" },
    position: { min: "", max: "" },
    relevantPage: { min: "", max: "" },
  });

  const handleSort = (field: SortField | "group") => {
    if (sortField === field) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortDirection(null);
        setSortField(null);
      } else {
        setSortDirection("asc");
      }
    } else {
      setSortField(field as SortField);
      setSortDirection("asc");
    }
  };

  const handleFilterChange = (
    field: string,
    type: "min" | "max",
    value: string,
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: {
        ...prev[field as keyof ColumnFilter],
        [type]: value,
      },
    }));
  };

  const resetFiltersAndSort = () => {
    setFilters({
      w: { min: "", max: "" },
      wQuoted: { min: "", max: "" },
      notW: { min: "", max: "" },
      demand: { min: "", max: "" },
      clicks: { min: "", max: "" },
      commerce: { min: "", max: "" },
      group: { min: "", max: "" },
      competition: { min: "", max: "" },
      position: { min: "", max: "" },
      relevantPage: { min: "", max: "" },
    });

    setSearchQuery(""); // Сбрасываем поиск по за��росу
    setSortField(null);
    setSortDirection(null);
    setShowFilters(false);
  };

  // Функц��я для обновления группы строки
  const updateRowGroup = async (rowId: number, newGroup: string) => {
    try {
      const url = new URL(buildUrl("/semantix/service/keywords/update-group"));
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);
      url.searchParams.append("row_id", rowId.toString());
      url.searchParams.append("new_group", newGroup);

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Обновляем данные локально
        setData((prevData) =>
          prevData.map((item) =>
            item.id === rowId ? { ...item, group: newGroup } : item,
          ),
        );
      }
    } catch (error) {
      console.error("Ошибка при обновлении группы:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при обновлении группы.",
        variant: "destructive",
      });
    }
  };

  // Функция для массового обно��лен����я группы нес��ольких стр��к
  const updateMultipleRowsGroup = async (
    rowIds: number[],
    newGroup: string,
  ) => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(
        buildUrl("/semantix/service/keywords/bulk-update-group-v2"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            region: region,
            domain: domain,
            row_ids: rowIds,
            new_group: newGroup,
          }),
        },
      );

      if (!response.ok) {
        throw new Error(`Ошибка при запросе к серверу.`);
      }

      const result = await response.json();

      if (result.success) {
        // Обн��вляем локаль��ые данные для всех успешно обновленных строк
        setData((prevData) =>
          prevData.map((item) =>
            result.valid_ids.includes(item.id)
              ? { ...item, group: newGroup }
              : item,
          ),
        );

        return result;
      } else {
        throw new Error(
          result.message || "Ошибка при массовом обновлении группы",
        );
      }
    } catch (error) {
      console.error("Ошибка при массовом обновлении группы:", error);
      throw error;
    }
  };

  // Функция для перемещения в корзину
  const moveToTrash = async (rowId: number) => {
    await updateRowGroup(rowId, "Корзина");
  };

  // Ф��нкция для назначени�� группы "Без группы"
  const moveToNoGroup = async (rowId: number) => {
    await updateRowGroup(rowId, "");
  };

  // Функци�� для работы с выделенн��ми строк��ми
  const handleSelectRow = (rowId: number, checked: boolean) => {
    const newSelectedRows = new Set(selectedRows);
    if (checked) {
      newSelectedRows.add(rowId);
    } else {
      newSelectedRows.delete(rowId);
    }
    setSelectedRows(newSelectedRows);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Выделяем ВСЕ записи из filteredAndSortedData
      const allIds = new Set(filteredAndSortedData.map((row) => row.id));
      setSelectedRows(allIds);
    } else {
      // Убираем в���деление со всех записей
      setSelectedRows(new Set());
    }
  };

  const moveSelectedToTrash = async () => {
    if (selectedRows.size === 0) {
      toast({
        title: "Ошибка",
        description: "Выберите строки для перемещения в корзину",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsBulkUpdating(true);
      const rowIds = Array.from(selectedRows);
      const result = await updateMultipleRowsGroup(rowIds, "Корзина");

      if (result.invalid_count && result.invalid_count > 0) {
        toast({
          title: "Результат",
          description: `Перемещено в корзину: ${result.updated_count} из ${rowIds.length} запросов`,
        });
      } else {
        toast({
          title: "Успех",
          description: `Перемещено в корзину: ${result.updated_count} запросов`,
        });
      }
      setSelectedRows(new Set());
    } catch (error) {
      console.error("Ошибка при перемещении в корзину:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при перемещении в корзину",
        variant: "destructive",
      });
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const moveSelectedToGroup = () => {
    if (selectedRows.size === 0) {
      toast({
        title: "Ошибка",
        description: "Выберите строку для перемещения в группу",
        variant: "destructive",
      });
      return;
    }

    setShowGroupModal(true);
    setGroupModalValue("");
  };

  // Функция для очистки всех данных
  const clearAllData = async () => {
    try {
      setIsClearing(true);

      // Получаем токен из localStorage
      const token = localStorage.getItem("access_token");

      const response = await fetch(
        buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.CLEAR),
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // Передаем токен в заголовке
          },
        },
      );

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setData([]);
          setSelectedRows(new Set());
          toast({
            title: "Успех",
            description: "Все данные успешно очищены.",
          });
        }
        else {
          toast({
            title: "Ошибка",
            description: result.message,
            variant: "destructive",
          });
        }
      } else {
        throw new Error("Ошибка при очистке данных.");
      }
    } catch (error) {
      console.error("Ошибка при очистке данных:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при очистке данных.",
        variant: "destructive",
      });
    } finally {
      setIsClearing(false);
      setShowClearModal(false);
    }
  };

  const handleGroupModalConfirm = async () => {
    if (!groupModalValue.trim()) {
      toast({
        title: "Ошибка",
        description: "Введите название группы.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsBulkUpdating(true);
      const rowIds = Array.from(selectedRows);
      const result = await updateMultipleRowsGroup(
        rowIds,
        groupModalValue.trim(),
      );

      if (result.invalid_count && result.invalid_count > 0) {
        toast({
          title: "Результат",
          description: `Перемещено в группу "${groupModalValue.trim()}": ${result.updated_count} из ${rowIds.length} запросов.`,
        });
      } else {
        toast({
          title: "Успех",
          description: `Перемещено в группу "${groupModalValue.trim()}": ${result.updated_count} запросов.`,
        });
      }
      setSelectedRows(new Set());
      setShowGroupModal(false);
      setGroupModalValue("");
    } catch (error) {
      console.error("Ошибка при перемещении в группу:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при перемещении в группу.",
        variant: "destructive",
      });
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const handleGroupModalCancel = () => {
    setShowGroupModal(false);
    setGroupModalValue("");
  };

  // Функция для начала редактирования групп���
  const startEditingGroup = (rowId: number, currentGroup: string) => {
    setEditingGroupId(rowId);
    setEditingGroupValue(currentGroup);
  };

  // Функция для сохранения от��ед��ктированной группы
  const saveEditedGroup = async () => {
    if (editingGroupId !== null) {
      await updateRowGroup(editingGroupId, editingGroupValue);
      setEditingGroupId(null);
      setEditingGroupValue("");
    }
  };

  // Функц��я для отмены р���дактиро��ания
  const cancelEditingGroup = () => {
    setEditingGroupId(null);
    setEditingGroupValue("");
  };

  // Ф��нкция для получения статус�� задач
  const fetchTasksStatus = async () => {
    try {
      console.log("Fetching task status");
      const token = localStorage.getItem("access_token");
      const response = await fetch(buildUrl("/semantix/service/tasks/status"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setActiveTasks(result.tasks || []);
      }
    } catch (error) {
      console.error("Ошибка при получении статуса задач:", error);
    }
  };

  // useEffect дл�� ��ериодического ������бновления статуса задач
  useEffect(() => {
    const interval = setInterval(fetchTasksStatus, 2000); // Обновля��м каждые 2 секунды

    return () => clearInterval(interval);
  }, []);

  // Exposing refreshTableData function to parent component
  useEffect(() => {
    if (onDataRefresh) {
      window.refreshTableData = refreshTableData;
    }
    window.executePendingOperation = executePendingOperation;
    return () => {
      if (window.refreshTableData === refreshTableData) {
        delete window.refreshTableData;
      }
      delete window.executePendingOperation;
    };
  }, [onDataRefresh]);

  // Вызываем fetchTasksStatus при запуске любой задачи
  useEffect(() => {
    if (
      isParsing ||
      isCleaning ||
      isParsingFreq ||
      isLoadingDemand ||
      isCheckingCompetition ||
      isCheckingCommerce ||
      isClustering
    ) {
      fetchTasksStatus();
    }
  }, [
    isParsing,
    isCleaning,
    isParsingFreq,
    isLoadingDemand,
    isCheckingCompetition,
    isCheckingCommerce,
    isClustering,
  ]);

  // Функция для обновления данных таблицы (используется после добавления ключ��вых слов)
  const refreshTableData = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(
        buildUrl("/semantix/service/keywords/refresh"),
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error(`Ошибка при запросе к серверу.`);
      }

      const result = await response.json();

      if (result.success) {
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
      }
      else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при обновлении данных таблицы:", error);
    }
  };

  // Функция для выполнения отложенных операций
  const executePendingOperation = async () => {
    const pendingOperation = localStorage.getItem("execute_operation");
    localStorage.removeItem("execute_operation");
    console.log("Pending operation:", pendingOperation);
    if (!pendingOperation) return;

    try {
      const operationData = JSON.parse(pendingOperation);
      const { type, params } = operationData;

      if (type === "parseData") {
        toast({
          title: "Продолжение операции",
          description: "Продолжается парсинг после авторизации...",
        });

        // Небольшая задержка для уведомления по��ьзователя
        setTimeout(() => {
          parseData();
        }, 1000);
      }
    } catch (error) {
      console.error("Ошибка при выполнении отложенной операции:", error);
    }
  };

  const parseData = async () => {
    try {
      setIsParsing(true);

      // Получаем токе�� из localStorage
      const token = localStorage.getItem("access_token");

      const validCompetitors = competitors.filter((comp) => comp.trim() !== "");

      const activeServices = Object.entries(services)
        .filter(([_, active]) => active)
        .map(([service, _]) => service);

      const url = new URL(buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.PARSE));
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);

      if (validCompetitors.length > 0) {
        url.searchParams.append("competitors", validCompetitors.join(","));
      }

      if (activeServices.length > 0) {
        url.searchParams.append("services", activeServices.join(","));
      }

      if (stopWords.trim()) {
        url.searchParams.append("stop_words", stopWords.trim());
      }

      const activeCleaningSettings = Object.entries(cleaningSettings)
        .filter(([_, active]) => active)
        .map(([setting, _]) => setting);

      if (activeCleaningSettings.length > 0) {
        url.searchParams.append(
          "cleaning_settings",
          activeCleaningSettings.join(","),
        );
      }

      // Добавляем настройки поисковых подсказок если сервис ак��ивен
      if (searchSuggestionsSettings) {
        url.searchParams.append(
          "search_suggestions_method",
          searchSuggestionsSettings.method,
        );
        url.searchParams.append(
          "search_suggestions_engine",
          searchSuggestionsSettings.searchEngine,
        );
        url.searchParams.append(
          "search_suggestions_depth",
          searchSuggestionsSettings.depth.toString(),
        );
        url.searchParams.append(
          "search_suggestions_exclude_porn",
          searchSuggestionsSettings.excludePorn.toString(),
        );
        url.searchParams.append(
          "search_suggestions_exclude_news",
          searchSuggestionsSettings.excludeNews.toString(),
        );
      }

      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 400 || response.status === 404) {
          toast({
            title: "Введены неправильные данные.",
            description:
              result.message || "Проверьте введенные данные и настройки.",
            variant: "destructive",
          });
          return;
        } else {
          throw new Error(
            result.message || `Ошибка при запросе к серверу.`,
          );
        }
      }

      // Обработка случая не��бходимости авторизации
      if (result.requires_auth) {
        const operationData = {
          type: "parseData",
        };
        localStorage.setItem(
          "execute_operation",
          JSON.stringify(operationData),
        );

        // Перенаправляем пользователя на ст��а��ицу авто��изации Яндекс
        window.location.href = result.auth_url;

        return;
      }

      if (result.success) {
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
        // О��новляем статус ��ад���ч перед показом с��общения об успехе
        await fetchTasksStatus();
        toast({
          title: "Успех",
          description: result.message,
        });
      } else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при парсинге:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при парсинге данных. Проверьте подключение к серверу и настройки.",
        variant: "destructive",
      });
    } finally {
      setIsParsing(false);
    }
  };

  const cleanData = async () => {
    try {
      setIsCleaning(true);

      // Получаем токен из localStorage
      const token = localStorage.getItem("access_token");

      const url = new URL(buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.CLEAN));
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);

      const activeCleaningSettings = Object.entries(cleaningSettings)
        .filter(([_, active]) => active)
        .map(([setting, _]) => setting);

      if (activeCleaningSettings.length > 0) {
        url.searchParams.append(
          "cleaning_settings",
          activeCleaningSettings.join(","),
        );
      }

      if (excludeCities.trim()) {
        url.searchParams.append("exclude_cities", excludeCities.trim());
      }

      if (stopWords.trim()) {
        url.searchParams.append("stop_words", stopWords.trim());
      }

      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 400 || response.status === 404) {
          toast({
            title: "Введены неправильные данные.",
            description:
              result.message || "Проверьте введенные данные и настройки",
            variant: "destructive",
          });
          return;
        } else {
          throw new Error(
            result.message || `Ошибка при запросе к серверу.`,
          );
        }
      }

      if (result.success) {
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
        await fetchTasksStatus();
        toast({
          title: "Успех",
          description: result.message,
        });
      } else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при чистке:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при очистке данных. Проверьте подключение к серверу и настройки.",
        variant: "destructive",
      });
    } finally {
      setIsCleaning(false);
    }
  };

  const parseFrequencies = async () => {
    setOperationType("frequencies");
    setShowOperationDialog(true);
  };

  const executeFrequencies = async () => {
    try {
      setIsParsingFreq(true);

      const url = new URL(
        buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.PARSE_FREQUENCIES),
      );
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);
      url.searchParams.append("target", operationTarget);

      // Add frequency options
      if (frequencyOptions.w) url.searchParams.append("parse_w", "true");
      if (frequencyOptions.wQuoted)
        url.searchParams.append("parse_w_quoted", "true");
      if (frequencyOptions.notW) url.searchParams.append("parse_not_w", "true");

      const validCompetitors = competitors.filter((comp) => comp.trim() !== "");
      if (validCompetitors.length > 0) {
        url.searchParams.append("competitors", validCompetitors.join(","));
      }

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 400 || response.status === 404) {
          toast({
            title: "Введены неправильные данные.",
            description: result.message || "Проверьте введенные данные.",
            variant: "destructive",
          });
          return;
        } else {
          throw new Error(
            result.message || `Ошибка при запросе к серверу.`,
          );
        }
      }

      if (result.success) {
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
        await fetchTasksStatus();
        toast({
          title: "Успех",
          description: result.message,
        });
      } else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при парсинге частот:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при парсинге частот. Проверьте подключение к серверу и настройки.",
        variant: "destructive",
      });
    } finally {
      setIsParsingFreq(false);
    }
  };

  const parseSearchSuggestions = async () => {
    setShowSearchSuggestionsGroupSelect(true);
  };

  const confirmSearchSuggestionsGroup = () => {
    // Calculate the number of words that will be sent based on selected group
    const filteredData = data.filter((item) => {
      if (hideTrash && item.group === "Корзина") {
        return false;
      }

      // If "Не корзина" is selected, include all non-trash items
      if (selectedSearchSuggestionsGroup === "Не корзина") {
        return item.group !== "Корзина";
      }

      // Otherwise, only include items from the selected group
      return item.group === selectedSearchSuggestionsGroup;
    });

    const wordCount = filteredData.length;

    setSearchSuggestionsWordCount(wordCount);
    setShowSearchSuggestionsGroupSelect(false);
    setOperationType("search-suggestions");
    setOperationTarget(selectedSearchSuggestionsGroup);

    setShowSearchSuggestionsConfirm(true);
  };

  const confirmSearchSuggestions = async () => {
    setShowSearchSuggestionsConfirm(false);
    handleOperationExecute();
  };

  const executeSearchSuggestions = async () => {
    console.log("Parsing search suggestions");

    try {
      setIsParsingSearchSuggestions(true);

      const url = new URL(
        buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.SEARCH_SUGGESTIONS),
      );
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);
      url.searchParams.append("target", operationTarget);

      // Добавляем настройки поисковых подсказок
      url.searchParams.append(
        "search_suggestions_method",
        searchSuggestionsSettings.method,
      );
      url.searchParams.append(
        "search_suggestions_engine",
        searchSuggestionsSettings.searchEngine,
      );
      url.searchParams.append(
        "search_suggestions_depth",
        searchSuggestionsSettings.depth.toString(),
      );
      url.searchParams.append(
        "search_suggestions_exclude_porn",
        searchSuggestionsSettings.excludePorn.toString(),
      );
      url.searchParams.append(
        "search_suggestions_exclude_news",
        searchSuggestionsSettings.excludeNews.toString(),
      );

      const validCompetitors = competitors.filter((comp) => comp.trim() !== "");
      if (validCompetitors.length > 0) {
        url.searchParams.append("competitors", validCompetitors.join(","));
      }

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });
      console.log("Parsing search suggestions fetched");

      const result = await response.json();

      console.log("Parsing search suggestions json");

      if (!response.ok) {
        console.log("Parsing search suggestions response not ok");
        if (response.status === 400 || response.status === 404) {
          toast({
            title: "Введены неправильные данные.",
            description: result.message || "Проверьте введенные данные.",
            variant: "destructive",
          });
          return;
        } else {
          throw new Error(
            result.message || `Ошибка при запросе к серверу.`,
          );
        }
      }

      if (result.success) {
        console.log("Parsed search suggestions", result.data);
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
        await fetchTasksStatus();
        toast({
          title: "Успех",
          description: result.message,
        });
      } else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при выгрузке поисковых подсказок:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при выгрузке поисковых подсказок. Проверьте подключение к серверу и настройки.",
        variant: "destructive",
      });
    } finally {
      setIsParsingSearchSuggestions(false);
      setShowOperationDialog(false);
    }
  };

  const loadDemandAndClicks = async () => {
    setOperationType("demand-clicks");
    setShowOperationDialog(true);
  };

  const executeDemandAndClicks = async () => {
    try {
      setIsLoadingDemand(true);

      const url = new URL(
        buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.LOAD_DEMAND_CLICKS),
      );
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);
      url.searchParams.append("target", operationTarget);

      const activeServices = Object.entries(services)
        .filter(([_, active]) => active)
        .map(([service, _]) => service);

      if (activeServices.length > 0) {
        url.searchParams.append("services", activeServices.join(","));
      }

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 400 || response.status === 404) {
          toast({
            title: "Введены неправильные данные.",
            description: result.message || "Проверьте введенные данные.",
            variant: "destructive",
          });
          return;
        } else {
          throw new Error(
            result.message || `Ошибка при запросе к серверу.`,
          );
        }
      }

      if (result.success) {
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
        await fetchTasksStatus();
        toast({
          title: "Успех",
          description: result.message,
        });
      } else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при загрузке спроса и кликов:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при загрузке спроса и кликов. Проверьте подключение к серверу и настройки.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDemand(false);
    }
  };

  const checkCompetition = async () => {
    setOperationType("competition");
    setShowOperationDialog(true);
  };

  const executeCompetition = async () => {
    try {
      setIsCheckingCompetition(true);

      const url = new URL(
        buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.CHECK_COMPETITION),
      );
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);
      url.searchParams.append("target", operationTarget);

      const validCompetitors = competitors.filter((comp) => comp.trim() !== "");
      if (validCompetitors.length > 0) {
        url.searchParams.append("competitors", validCompetitors.join(","));
      }

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 400 || response.status === 404) {
          toast({
            title: "Введены неправильные данные.",
            description: result.message || "Проверьте введенные данные.",
            variant: "destructive",
          });
          return;
        } else {
          throw new Error(
            result.message || `Ошибка при запросе к серверу.`,
          );
        }
      }

      if (result.success) {
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
        await fetchTasksStatus();
        toast({
          title: "Успех",
          description: result.message,
        });
      } else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при проверке конкурентности:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при проверке конкурентности. Проверьте подключение к серверу и настройки.",
        variant: "destructive",
      });
    } finally {
      setIsCheckingCompetition(false);
    }
  };

  const checkCommerce = async () => {
    setOperationType("commerce");
    setShowOperationDialog(true);
  };

  const executeCommerce = async () => {
    try {
      setIsCheckingCommerce(true);

      const url = new URL(
        buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.CHECK_COMMERCE),
      );
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);
      url.searchParams.append("target", operationTarget);

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 400 || response.status === 404) {
          toast({
            title: "Введены неправильные данные.",
            description: result.message || "Проверьте введенные данные.",
            variant: "destructive",
          });
          return;
        } else {
          throw new Error(
            result.message || `Ошибка при запросе к серверу.`,
          );
        }
      }

      if (result.success) {
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
        await fetchTasksStatus();
        toast({
          title: "Успех",
          description: result.message,
        });
      } else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при проверке коммерциализации:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при проверке коммерциализации. Проверьте подключение к серверу и настройки.",
        variant: "destructive",
      });
    } finally {
      setIsCheckingCommerce(false);
    }
  };

  const handleOperationExecute = async () => {
    console.log("Executing operation: " + operationType);

    switch (operationType) {
      case "search-suggestions":
        console.log("Executing search suggestions");
        await executeSearchSuggestions();
        break;
      case "frequencies":
        await executeFrequencies();
        break;
      case "demand-clicks":
        await executeDemandAndClicks();
        break;
      case "competition":
        await executeCompetition();
        break;
      case "commerce":
        await executeCommerce();
        break;
      default:
        setShowOperationDialog(false);
    }
  };

  const clusterData = async () => {
    try {
      setIsClustering(true);

      const url = new URL(buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.CLUSTER));
      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);

      // ������редаем настройк�� класт��ризации
      url.searchParams.append(
        "grouping_method",
        clusteringSettings.groupingMethod,
      );
      url.searchParams.append(
        "grouping_level",
        clusteringSettings.groupingLevel.toString(),
      );
      url.searchParams.append("check_depth", clusteringSettings.checkDepth);
      url.searchParams.append(
        "exclude_main",
        clusteringSettings.excludeMain.toString(),
      );
      url.searchParams.append("search_engine", clusteringSettings.searchEngine);

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 400 || response.status === 404) {
          toast({
            title: "Введены неправильные данные.",
            description: result.message || "Проверьте введенные данные.",
            variant: "destructive",
          });
          return;
        } else {
          throw new Error(
            result.message || `Ошибка при запросе к серверу.`,
          );
        }
      }

      if (result.success) {
        const formattedData: QueryData[] = result.data.map((item: any) => ({
          id: item.id,
          query: item.query,
          relevantPage: item.relevant_page || "/",
          group: item.group || "",
          position: item.position || 0,
          w: item.w || 0,
          wQuoted: item.w_quoted || 0,
          notW: item.not_w || 0,
          demand: item.demand || 0,
          clicks: item.clicks || 0,
          competition: item.competition || "Низкая",
          commerce: item.commerce || 0,
        }));

        setData(formattedData);
        await fetchTasksStatus();
        toast({
          title: "Успех",
          description: result.message,
        });
      } else {
        toast({
          title: "Ошибка",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Ошибка при кластеризации:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при кластеризации. Проверьте подключение к серверу и настройки.",
        variant: "destructive",
      });
    } finally {
      setIsClustering(false);
    }
  };

  // Функция д��я выгрузки сокращенной таблицы
  const downloadShortExcel = async () => {
    try {
      setIsDownloadingShort(true);

      const url = new URL(buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.EXCEL_SHORT));

      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);

      const validCompetitors = competitors.filter((comp) => comp.trim() !== "");
      if (validCompetitors.length > 0) {
        url.searchParams.append("competitors", validCompetitors.join(","));
      }

      const activeServices = Object.entries(services)
        .filter(([_, active]) => active)
        .map(([service, _]) => service);
      if (activeServices.length > 0) {
        url.searchParams.append("services", activeServices.join(","));
      }

      if (stopWords.trim()) {
        url.searchParams.append("stop_words", stopWords.trim());
      }

      // Add filter information
      url.searchParams.append("hide_trash", hideTrash.toString());
      if (searchQuery.trim()) {
        url.searchParams.append("search_query", searchQuery.trim());
      }

      // Add filters as JSON
      const activeFilters = Object.entries(filters).reduce(
        (acc, [key, value]) => {
          if (value.min || value.max) {
            acc[key] = value;
          }
          return acc;
        },
        {} as any,
      );

      if (Object.keys(activeFilters).length > 0) {
        url.searchParams.append("filters", JSON.stringify(activeFilters));
      }

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Accept:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Ошибка при запросе к серверу.`);
      }

      const blob = await response.blob();
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "keywords_short.xlsx";
      if (contentDisposition) {
        const matches = contentDisposition.match(
          /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/,
        );
        if (matches && matches[1]) {
          filename = matches[1].replace(/['"]/g, "");
        }
      }

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast({
        title: "Успех",
        description: `Сокращенная таблица успешно выгружена в файл ${filename}`,
      });
    } catch (error) {
      console.error("Ошибка при скачивании сокращенного файла:", error);
      toast({
        title: "Ошибка",
        description:
          "Ошибка при скачивании файла. Проверьте подключение к серверу.",
        variant: "destructive",
      });
    } finally {
      setIsDownloadingShort(false);
    }
  };

  const downloadExcel = async () => {
    try {
      setIsDownloading(true);

      const url = new URL(buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.EXCEL_FULL));

      url.searchParams.append("region", region);
      url.searchParams.append("domain", domain);

      const validCompetitors = competitors.filter((comp) => comp.trim() !== "");
      if (validCompetitors.length > 0) {
        url.searchParams.append("competitors", validCompetitors.join(","));
      }

      const activeServices = Object.entries(services)
        .filter(([_, active]) => active)
        .map(([service, _]) => service);
      if (activeServices.length > 0) {
        url.searchParams.append("services", activeServices.join(","));
      }

      if (stopWords.trim()) {
        url.searchParams.append("stop_words", stopWords.trim());
      }

      const token = localStorage.getItem("access_token");
      const response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Accept:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Ошибка при запросе к серверу.`);
      }

      const blob = await response.blob();
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = "keywords.xlsx";
      if (contentDisposition) {
        const matches = contentDisposition.match(
          /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/,
        );
        if (matches && matches[1]) {
          filename = matches[1].replace(/['"]/g, "");
        }
      }

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast({
        title: "Успех",
        description: `Полная таблица успешно выгружена в файл ${filename}`,
      });
    } catch (error) {
      console.error("Ошибка при скачивании файла:", error);
      toast({
        title: "Ошибка",
        description:
          "Ошибка при скачивании файла. Проверьте подключение к серверу.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const filteredAndSortedData = useMemo(() => {
    let result = [...data];

    // Применяем фильт�� ск��ытия ко��зины
    if (hideTrash) {
      result = result.filter((item) => item.group !== "Корзина");
    }

    // Применяем поиск по з��просу
    if (searchQuery.trim()) {
      result = result.filter((item) =>
        item.query.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      );
    }

    // Приме����ем ��и���ьтры
    result = result.filter((item) => {
      const checkFilter = (
        value: number,
        filter: { min: string; max: string },
      ) => {
        const min = filter.min ? parseInt(filter.min) : -Infinity;
        const max = filter.max ? parseInt(filter.max) : Infinity;
        return value >= min && value <= max;
      };

      // Фильтр по релевантной страниц��
      if (
        filters.relevantPage.min &&
        !item.relevantPage
          .toLowerCase()
          .includes(filters.relevantPage.min.toLowerCase())
      ) {
        return false;
      }

      // Фильтр п�� группе
      if (
        filters.group.min &&
        !item.group.toLowerCase().includes(filters.group.min.toLowerCase())
      ) {
        return false;
      }

      // Фильтр по конкурентности
      if (
        filters.competition.min &&
        !item.competition
          .toLowerCase()
          .includes(filters.competition.min.toLowerCase())
      ) {
        return false;
      }

      return (
        checkFilter(item.position, filters.position) &&
        checkFilter(item.w, filters.w) &&
        checkFilter(item.wQuoted, filters.wQuoted) &&
        checkFilter(item.notW, filters.notW) &&
        checkFilter(item.demand, filters.demand) &&
        checkFilter(item.clicks, filters.clicks) &&
        checkFilter(item.commerce, filters.commerce)
      );
    });

    // При��еняем сортировку
    if (sortField && sortDirection) {
      result.sort((a, b) => {
        let aValue: any = a[sortField];
        let bValue: any = b[sortField];

        if (sortField === "competition") {
          const competitionOrder = {
            Низкая: 1,
            Умеренная: 2,
            Высокая: 3,
          };
          aValue =
            competitionOrder[aValue as keyof typeof competitionOrder] || 0;
          bValue =
            competitionOrder[bValue as keyof typeof competitionOrder] || 0;
        }

        if (typeof aValue === "string") {
          return sortDirection === "asc"
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      });
    }

    return result;
  }, [data, filters, sortField, sortDirection, hideTrash, searchQuery]);

  // Pagination logic
  const totalPages = Math.ceil(filteredAndSortedData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredAndSortedData.slice(startIndex, endIndex);
  }, [filteredAndSortedData, currentPage, itemsPerPage]);

  // Generate group suggestions
  useEffect(() => {
    const uniqueGroups = Array.from(
      new Set(data.map((item) => item.group).filter(Boolean)),
    ).sort();
    setGroupSuggestions(uniqueGroups);
    setAvailableGroups(uniqueGroups);
  }, [data]);

  const SortButton = ({
    field,
    children,
  }: {
    field: SortField | "group";
    children: React.ReactNode;
  }) => (
    <Button
      variant="ghost"
      className="h-auto p-0 text-[#222] hover:bg-transparent"
      onClick={() => handleSort(field)}
    >
      <span className="flex items-center gap-1">
        {children}
        {sortField === field && sortDirection === "asc" && (
          <ChevronUp className="h-4 w-4" />
        )}
        {sortField === field && sortDirection === "desc" && (
          <ChevronDown className="h-4 w-4" />
        )}
      </span>
    </Button>
  );

  return (
    <div className="w-full space-y-4">
      {/* Кно��ки действий */}
      <div className="flex flex-col gap-4">
        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 min-h-[3rem]">
          {/* Парсинг */}
          <Button
            onClick={parseData}
            disabled={isParsing}
            className="flex items-center justify-center gap-2 rounded bg-[#b50102] px-6 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-[#a50000] focus:bg-[#a50000] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M21 16V8C20.9996 7.64927 20.9071 7.30481 20.7315 7.00116C20.556 6.69751 20.3037 6.44536 20 6.27L13 2.27C12.696 2.09446 12.3511 2.00205 12 2.00205C11.6489 2.00205 11.304 2.09446 11 2.27L4 6.27C3.69626 6.44536 3.44398 6.69751 3.26846 7.00116C3.09294 7.30481 3.00036 7.64927 3 8V16C3.00036 16.3507 3.09294 16.6952 3.26846 16.9988C3.44398 17.3025 3.69626 17.5546 4 17.73L11 21.73C11.304 21.9055 11.6489 21.9979 12 21.9979C12.3511 21.9979 12.696 21.9055 13 21.73L20 17.73C20.3037 17.5546 20.556 17.3025 20.7315 16.9988C20.9071 16.6952 20.9996 16.3507 21 16Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <polyline
                points="7.5,4.21 12,6.81 16.5,4.21"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="7.5,19.79 7.5,14.6 3,12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="21,12 16.5,14.6 16.5,19.79"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="12,22.08 12,17"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isParsing ? "Парсинг..." : "Парсинг"}
          </Button>

          {/* Чистка */}
          <Button
            onClick={cleanData}
            disabled={isCleaning}
            className="flex items-center justify-center gap-2 rounded bg-purple-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-purple-700 focus:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14zM10 11v6M14 11v6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isCleaning ? "Чистка..." : "Чистка"}
          </Button>

          {/* Выгру��и��ь поисковые подсказки */}
          <Button
            onClick={parseSearchSuggestions}
            disabled={isParsingSearchSuggestions}
            className="flex items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-emerald-700 focus:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M21 21l-6-6M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 8v4M10 10h4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isParsingSearchSuggestions
              ? "Выгрузка..."
              : "Выгрузить поисковые подсказки"}
          </Button>

          {/* Парсинг частот */}
          <Button
            onClick={parseFrequencies}
            disabled={isParsingFreq}
            className="flex items-center justify-center gap-2 rounded bg-indigo-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-indigo-700 focus:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M3 3v18h18M9 9l1.5-1.5L14 12l5-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9" cy="9" r="1" fill="currentColor" />
              <circle cx="10.5" cy="7.5" r="1" fill="currentColor" />
              <circle cx="14" cy="12" r="1" fill="currentColor" />
              <circle cx="19" cy="7" r="1" fill="currentColor" />
            </svg>
            {isParsingFreq ? "Парсинг..." : "Парсинг частот"}
          </Button>

          {/* Выгрузка спроса и кли��ов */}
          <Button
            onClick={loadDemandAndClicks}
            disabled={isLoadingDemand}
            className="flex items-center justify-center gap-2 rounded bg-cyan-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-cyan-700 focus:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isLoadingDemand ? "Загрузка..." : "Загрузка спроса и кликов"}
          </Button>

          {/* Проверка конкурентно��ти */}
          <Button
            onClick={checkCompetition}
            disabled={isCheckingCompetition}
            className="flex items-center justify-center gap-2 rounded bg-orange-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-orange-700 focus:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M16 7h4a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-4M4 7h4a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM12 9h0M12 15h0"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="6" cy="12" r="1" fill="currentColor" />
              <circle cx="18" cy="12" r="1" fill="currentColor" />
            </svg>
            {isCheckingCompetition ? "Проверка..." : "Проверка конкурентности"}
          </Button>

          {/* П��оверка коммерциализа��ии */}
          <Button
            onClick={checkCommerce}
            disabled={isCheckingCommerce}
            className="flex items-center justify-center gap-2 rounded bg-pink-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-pink-700 focus:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isCheckingCommerce ? "Проверка..." : "Проверка коммерциализации"}
          </Button>

          {/* Кластеризация */}
          <Button
            onClick={clusterData}
            disabled={isClustering}
            className="flex items-center justify-center gap-2 rounded bg-teal-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-teal-700 focus:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <circle cx="12" cy="12" r="3" fill="currentColor" />
              <circle cx="12" cy="5" r="2" fill="currentColor" />
              <circle cx="12" cy="19" r="2" fill="currentColor" />
              <circle cx="5" cy="12" r="2" fill="currentColor" />
              <circle cx="19" cy="12" r="2" fill="currentColor" />
              <path
                d="M12 9v3M12 12v3M9 12H12M12 12h3"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
              />
            </svg>
            {isClustering ? "Кластеризация..." : "Кластеризация"}
          </Button>

          {/* Очистить все дан��ые */}
          <Button
            onClick={() => setShowClearModal(true)}
            disabled={isClearing}
            className="flex items-center justify-center gap-2 rounded bg-red-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-red-700 focus:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 className="h-5 w-5 flex-shrink-0" />
            {isClearing ? "Очистка..." : "Очистить все данные"}
          </Button>

          {/* Выгруз��ть сокращенную табл��цу в MS Excel */}
          <Button
            onClick={downloadShortExcel}
            disabled={isDownloadingShort}
            className="flex items-center justify-center gap-2 rounded bg-blue-600 px-4 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-blue-700 focus:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <polyline
                points="14,2 14,8 20,8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <rect x="8" y="11" width="8" height="2" fill="currentColor" />
              <rect x="8" y="15" width="6" height="2" fill="currentColor" />
            </svg>
            {isDownloadingShort
              ? "Скачивание..."
              : "Выгрузить сокращенную таблицу в MS Excel"}
          </Button>

          {/* Выгрузить все данные в MS Excel */}
          <Button
            onClick={downloadExcel}
            disabled={isDownloading}
            className="flex items-center justify-center gap-2 rounded bg-green-600 px-6 py-3 text-base font-semibold leading-6 text-white transition-colors hover:bg-green-700 focus:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="flex-shrink-0"
            >
              <path
                d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <polyline
                points="14,2 14,8 20,8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <line
                x1="16"
                y1="13"
                x2="8"
                y2="13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <line
                x1="16"
                y1="17"
                x2="8"
                y2="17"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <polyline
                points="10,9 9,9 8,9"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isDownloading
              ? "Скачивание..."
              : "Выгрузить все данные в MS Excel"}
          </Button>
        </div>

        {/* Filter Controls - visually separated */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-200">
          <span className="text-sm text-gray-600 mr-2">
            Управление таблицей:
          </span>

          {/* Поле п��иска */}
          <Input
            placeholder="Поиск по запросу..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-64 h-9"
          />

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-base"
          >
            <Filter className="h-4 w-4" />
            Фильтры
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={resetFiltersAndSort}
            className="flex items-center gap-2 text-base"
            title="Сбросить фильтры и сортировку"
          >
            <RotateCcw className="h-4 w-4" />
            Сбросить
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setHideTrash(!hideTrash)}
            className="flex items-center gap-2 text-base"
            title={hideTrash ? "Показать корзину" : "Скрыть корзину"}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
            >
              <path
                d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14zM10 11v6M14 11v6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {hideTrash ? "Показать корзину" : "Скрыть корзину"}
          </Button>

          {/* Кно��ки для груп��овых операций */}
          <Button
            variant="outline"
            size="sm"
            onClick={moveSelectedToTrash}
            disabled={selectedRows.size === 0 || isBulkUpdating}
            className="flex items-center gap-2 text-base"
            title="Переместить выделенное в корзину"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
            >
              <path
                d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14zM10 11v6M14 11v6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isBulkUpdating
              ? "Перемещение..."
              : `В корзину (${selectedRows.size})`}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={moveSelectedToGroup}
            disabled={selectedRows.size === 0 || isBulkUpdating}
            className="flex items-center gap-2 text-base"
            title="Переместить выделенное в группу"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
            >
              <path
                d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {isBulkUpdating
              ? "Перемещение..."
              : `В группу (${selectedRows.size})`}
          </Button>
        </div>
      </div>

      {/* Фильт����ы */}
      {showFilters && (
        <div className="rounded-lg border bg-gray-50 p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">Позиция</label>
              <div className="flex items-center gap-2">
                <FilterInput
                  field="position"
                  type="min"
                  placeholder="от"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
                <span className="text-sm text-gray-500">—</span>
                <FilterInput
                  field="position"
                  type="max"
                  placeholder="до"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">W</label>
              <div className="flex items-center gap-2">
                <FilterInput
                  field="w"
                  type="min"
                  placeholder="от"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
                <span className="text-sm text-gray-500">—</span>
                <FilterInput
                  field="w"
                  type="max"
                  placeholder="до"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">"W"</label>
              <div className="flex items-center gap-2">
                <FilterInput
                  field="wQuoted"
                  type="min"
                  placeholder="от"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
                <span className="text-sm text-gray-500">—</span>
                <FilterInput
                  field="wQuoted"
                  type="max"
                  placeholder="до"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">!W</label>
              <div className="flex items-center gap-2">
                <FilterInput
                  field="notW"
                  type="min"
                  placeholder="от"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
                <span className="text-sm text-gray-500">—</span>
                <FilterInput
                  field="notW"
                  type="max"
                  placeholder="до"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">Спрос</label>
              <div className="flex items-center gap-2">
                <FilterInput
                  field="demand"
                  type="min"
                  placeholder="от"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
                <span className="text-sm text-gray-500">—</span>
                <FilterInput
                  field="demand"
                  type="max"
                  placeholder="до"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">Клики</label>
              <div className="flex items-center gap-2">
                <FilterInput
                  field="clicks"
                  type="min"
                  placeholder="от"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
                <span className="text-sm text-gray-500">—</span>
                <FilterInput
                  field="clicks"
                  type="max"
                  placeholder="до"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">
                Коммерция
              </label>
              <div className="flex items-center gap-2">
                <FilterInput
                  field="commerce"
                  type="min"
                  placeholder="от"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
                <span className="text-sm text-gray-500">—</span>
                <FilterInput
                  field="commerce"
                  type="max"
                  placeholder="до"
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">
                Релевантная страница
              </label>
              <Input
                type="text"
                placeholder="Страница"
                value={filters.relevantPage?.min || ""}
                onChange={(e) => {
                  handleFilterChange("relevantPage", "min", e.target.value);
                }}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-2 relative">
              <label className="text-sm font-medium text-[#222]">Группа</label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Название группы"
                  value={filters.group?.min || ""}
                  onChange={(e) => {
                    handleFilterChange("group", "min", e.target.value);
                    setShowGroupSuggestions(e.target.value.length > 0);
                  }}
                  onFocus={() =>
                    setShowGroupSuggestions(
                      (filters.group?.min || "").length > 0,
                    )
                  }
                  onBlur={() =>
                    setTimeout(() => setShowGroupSuggestions(false), 200)
                  }
                  className="h-8 text-xs"
                />
                {showGroupSuggestions && groupSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 z-10 bg-white border border-gray-300 rounded-md shadow-lg max-h-32 overflow-y-auto">
                    {groupSuggestions
                      .filter((group) =>
                        group
                          .toLowerCase()
                          .includes((filters.group?.min || "").toLowerCase()),
                      )
                      .slice(0, 10)
                      .map((group, index) => (
                        <button
                          key={index}
                          className="w-full text-left px-3 py-1 text-xs hover:bg-gray-100 focus:bg-gray-100"
                          onClick={() => {
                            handleFilterChange("group", "min", group);
                            setShowGroupSuggestions(false);
                          }}
                        >
                          {group}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-[#222]">
                Конкурентность
              </label>
              <select
                value={filters.competition?.min || ""}
                onChange={(e) =>
                  handleFilterChange("competition", "min", e.target.value)
                }
                className="h-8 text-xs w-full border border-gray-300 rounded px-2"
              >
                <option value="">Все</option>
                <option value="низкая">Низкая</option>
                <option value="умеренная">Умеренная</option>
                <option value="высокая">Высокая</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* ��аблица */}
      <div className="rounded-lg border bg-white overflow-x-auto">
        <Table className="min-w-[1200px] table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px] min-w-[50px]">
                <div className="flex justify-center items-center h-full">
                  <WhiteCheckbox
                    checked={
                      paginatedData.length > 0 &&
                      paginatedData.every((row) => selectedRows.has(row.id))
                    }
                    onCheckedChange={(checked) => handleSelectAll(checked)}
                  />
                </div>
              </TableHead>
              <TableHead className="text-[#222] w-[250px] min-w-[200px]">
                <div className="flex items-center">
                  Запрос
                  <InfoTooltip content="Поисковый запрос. Данные получены из различных источников: Яндекс.Вебмастер, Keys.so, Bukvarix, Ahrefs, GSC" />
                </div>
              </TableHead>
              <TableHead className="text-[#222] w-[180px] min-w-[150px]">
                <div className="flex items-center">
                  <SortButton field="relevantPage">
                    Релевантная страница
                  </SortButton>
                  <InfoTooltip content="Релевантная страница сайта для запроса. Заполнена только для запросов из Яндекс.Вебмастер" />
                </div>
              </TableHead>
              <TableHead className="text-[#222] w-[150px] min-w-[120px]">
                <div className="flex items-center">
                  <SortButton field="group">Группа</SortButton>
                  <InfoTooltip content="Группа запросов. Может быть назначена вручную или автоматически при кластеризации" />
                </div>
              </TableHead>
              <TableHead className="text-center w-[80px] min-w-[70px]">
                <div className="flex items-center justify-center">
                  <SortButton field="position">Позиция</SortButton>
                  <InfoTooltip content="Позиция сайта в поисковой выдаче. Заполнена только для запросов из Яндекс.Вебмастер" />
                </div>
              </TableHead>
              <TableHead className="text-center w-[80px] min-w-[60px]">
                <div className="flex items-center justify-center">
                  <SortButton field="w">W</SortButton>
                  <InfoTooltip content="Частота поискового запроса в Wordstat. Данные получены из Яндекс.Директ" />
                </div>
              </TableHead>
              <TableHead className="text-center w-[80px] min-w-[60px]">
                <div className="flex items-center justify-center">
                  <SortButton field="wQuoted">"W"</SortButton>
                  <InfoTooltip content="Частота запроса в кавычках (точное вхождение). Данные получены из Яндекс.Директ" />
                </div>
              </TableHead>
              <TableHead className="text-center w-[80px] min-w-[60px]">
                <div className="flex items-center justify-center">
                  <SortButton field="notW">!W</SortButton>
                  <InfoTooltip content="Частота запроса с восклицательным знаком (точная форма). Данные получены из Яндекс.Директ" />
                </div>
              </TableHead>
              <TableHead className="text-center w-[90px] min-w-[70px]">
                <div className="flex items-center justify-center">
                  <SortButton field="demand">Спрос</SortButton>
                  <InfoTooltip content="Количество поисковых запросов (спрос). Данные получены из Яндекс.Вебмастер (Подбор запросов и анализ рынка β)" />
                </div>
              </TableHead>
              <TableHead className="text-center w-[90px] min-w-[70px]">
                <div className="flex items-center justify-center">
                  <SortButton field="clicks">Клики</SortButton>
                  <InfoTooltip content="Количество кликов по запросу. Данные получены из Яндекс.Вебмастер (Подбор запросов и анализ рынка β)" />
                </div>
              </TableHead>
              <TableHead className="text-center w-[140px] min-w-[120px]">
                <div className="flex items-center justify-center">
                  <SortButton field="competition">Конкурентность</SortButton>
                  <InfoTooltip content="Уровень конкуренции по запросу. Данные получены из Яндекс.Вебмастер (Подбор запросов и анализ рынка β)" />
                </div>
              </TableHead>
              <TableHead className="text-center w-[90px] min-w-[80px]">
                <div className="flex items-center justify-center">
                  <SortButton field="commerce">Коммерция</SortButton>
                  <InfoTooltip content="Показатель коммерческой направленности запроса. Данные получены из Arsenkin API" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length > 0 ? (
              paginatedData.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-center">
                    <div className="flex justify-center items-center h-full">
                      <WhiteCheckbox
                        checked={selectedRows.has(row.id)}
                        onCheckedChange={(checked) =>
                          handleSelectRow(row.id, checked)
                        }
                      />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-[#222] relative group">
                    <div className="flex items-center justify-between">
                      <span className="flex-1 break-words word-wrap">
                        {row.query}
                      </span>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => moveToNoGroup(row.id)}
                          title="Назначить группу 'Без группы'"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3"
                          >
                            <path
                              d="M18 6L6 18M6 6l12 12"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => moveToTrash(row.id)}
                          title="Переместить в корзину"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3"
                          >
                            <path
                              d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14zM10 11v6M14 11v6"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </Button>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-[#222]">
                    <span className="break-all word-wrap">
                      {row.relevantPage || "/"}
                    </span>
                  </TableCell>
                  <TableCell className="text-[#222] relative group">
                    {editingGroupId === row.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editingGroupValue}
                          onChange={(e) => setEditingGroupValue(e.target.value)}
                          className="h-8 text-sm"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEditedGroup();
                            if (e.key === "Escape") cancelEditingGroup();
                          }}
                          onBlur={saveEditedGroup}
                          autoFocus
                        />
                      </div>
                    ) : (
                      <span
                        className="cursor-pointer hover:bg-gray-100 px-1 py-1 rounded break-words word-wrap"
                        onClick={() => startEditingGroup(row.id, row.group)}
                        title="Нажмите для редактирования"
                      >
                        {row.group || "Без группы"}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-center text-[#222]">
                    {row.position}
                  </TableCell>
                  <TableCell className="text-center text-[#222]">
                    {row.w.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-[#222]">
                    {row.wQuoted.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-[#222]">
                    {row.notW.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-[#222]">
                    {row.demand.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-[#222]">
                    {row.clicks.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-[#222] p-2">
                    <CompetitionIndicator level={row.competition} />
                  </TableCell>
                  <TableCell className="text-center text-[#222]">
                    {row.commerce}%
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={12} className="text-center text-gray-500">
                  Нет данных для отображения
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {filteredAndSortedData.length > 0 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500">
              Показано {(currentPage - 1) * itemsPerPage + 1}-
              {Math.min(
                currentPage * itemsPerPage,
                filteredAndSortedData.length,
              )}{" "}
              из {filteredAndSortedData.length} записей (всего {data.length})
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Строк на странице:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={250}>250</option>
                <option value={500}>500</option>
              </select>
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
              >
                ««
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                «
              </Button>

              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className="w-8 h-8 p-0"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                »
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
              >
                »»
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Progress Bar в левом нижнем углу */}
      {activeTasks.length > 0 && (
        <div className="fixed bottom-4 left-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 min-w-[300px] max-w-[400px]">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">
            Активные задачи
          </h4>
          <div className="space-y-3">
            {activeTasks.map((task, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">{task.name}</span>
                  <span className="text-xs text-gray-500">
                    {task.progress}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-[#b50102] h-2 rounded-full transition-all duration-300"
                    style={{ width: `${task.progress}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500">{task.status}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Модальное окно для выбора группы */}
      <Dialog open={showGroupModal} onOpenChange={setShowGroupModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Переместить в группу</DialogTitle>
            <DialogDescription>
              Введите название группы для {selectedRows.size} выделенных
              запросов.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="relative">
              <Input
                value={groupModalValue}
                onChange={(e) => {
                  setGroupModalValue(e.target.value);
                  setShowGroupModalSuggestions(e.target.value.length > 0);
                }}
                onFocus={() =>
                  setShowGroupModalSuggestions(groupModalValue.length > 0)
                }
                onBlur={() =>
                  setTimeout(() => setShowGroupModalSuggestions(false), 200)
                }
                placeholder="Название группы"
                className="w-full"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleGroupModalConfirm();
                  if (e.key === "Escape") handleGroupModalCancel();
                }}
                autoFocus
              />
              {showGroupModalSuggestions && groupSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-10 bg-white border border-gray-300 rounded-md shadow-lg max-h-32 overflow-y-auto">
                  {groupSuggestions
                    .filter((group) =>
                      group
                        .toLowerCase()
                        .includes(groupModalValue.toLowerCase()),
                    )
                    .slice(0, 10)
                    .map((group, index) => (
                      <button
                        key={index}
                        className="w-full text-left px-3 py-1 text-sm hover:bg-gray-100 focus:bg-gray-100"
                        onClick={() => {
                          setGroupModalValue(group);
                          setShowGroupModalSuggestions(false);
                        }}
                      >
                        {group}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleGroupModalCancel}
            >
              Отмена
            </Button>
            <Button
              onClick={handleGroupModalConfirm}
              disabled={!groupModalValue.trim()}
              className="bg-[#b50102] text-white hover:bg-[#a50000] disabled:opacity-50"
            >
              Переместить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Модальное окно по��т��ерждения очистки данных */}
      <Dialog open={showClearModal} onOpenChange={setShowClearModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Подтверждение очистки</DialogTitle>
            <DialogDescription>
              Вы уверены, что хотите очистить все данные? Это действие нельзя
              отменить.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowClearModal(false)}
            >
              Отмена
            </Button>
            <Button
              onClick={clearAllData}
              disabled={isClearing}
              className="bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
            >
              {isClearing ? "Очистка..." : "Очистить"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Search Suggestions Group Selection Dialog */}
      <Dialog
        open={showSearchSuggestionsGroupSelect}
        onOpenChange={setShowSearchSuggestionsGroupSelect}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Выбор группы для поисковых подсказок</DialogTitle>
            <DialogDescription>
              Выберите группу для записи результатов выгрузки поисковых
              подсказок.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="search-suggestions-group" className="text-right">
                Группа
              </Label>
              <div className="col-span-3">
                <CustomSelect
                  value={selectedSearchSuggestionsGroup}
                  onValueChange={setSelectedSearchSuggestionsGroup}
                  options={[
                    { value: "Не корзина", label: "Не корзина" },
                    ...availableGroups.map((group) => ({
                      value: group,
                      label: group,
                    })),
                  ]}
                  className="w-full"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowSearchSuggestionsGroupSelect(false)}
            >
              Отмена
            </Button>
            <Button
              onClick={confirmSearchSuggestionsGroup}
              className="bg-[#b50102] hover:bg-[#a50000] text-white"
            >
              Продолжить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Search Suggestions Confirmation Dialog */}
      <Dialog
        open={showSearchSuggestionsConfirm}
        onOpenChange={setShowSearchSuggestionsConfirm}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Выгрузить поисковые подсказки</DialogTitle>
            <DialogDescription>
              Вы собираетесь отправить {searchSuggestionsWordCount} слов на
              выгрузку поисковых подсказок в группу "
              {selectedSearchSuggestionsGroup}". Продолжить?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowSearchSuggestionsConfirm(false);
                setShowSearchSuggestionsGroupSelect(true);
              }}
            >
              Назад
            </Button>
            <Button
              onClick={confirmSearchSuggestions}
              className="bg-[#b50102] hover:bg-[#a50000] text-white"
            >
              Подтвердить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Operation Dialog */}
      <Dialog open={showOperationDialog} onOpenChange={setShowOperationDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {operationType === "search-suggestions" &&
                "Выгрузить поисковые подсказки"}
              {operationType === "frequencies" && "Парсинг частот"}
              {operationType === "demand-clicks" && "Загрузка спроса и кликов"}
              {operationType === "competition" && "Проверка конкурентности"}
              {operationType === "commerce" && "Проверка коммерциализации"}
            </DialogTitle>
            <DialogDescription>
              Выберите группу для записи результатов операции.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {operationType !== "frequencies" && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="operation-target" className="text-right">
                  Группа
                </Label>
                <div className="col-span-3">
                  <CustomSelect
                    value={operationTarget}
                    onValueChange={setOperationTarget}
                    options={[
                      { value: "Не корзина", label: "Не корзина" },
                      ...availableGroups.map((group) => ({
                        value: group,
                        label: group,
                      })),
                    ]}
                    className="w-full"
                  />
                </div>
              </div>
            )}

            {/* Frequency parsing options - only show for frequencies operation */}
            {operationType === "frequencies" && (
              <div className="col-span-4 space-y-3">
                <div className="flex flex-col items-center w-full">
                  <div className="w-full">
                    <div className="flex items-center justify-center gap-8 w-full mb-6">
                      <div className="flex items-center gap-2">
                        <CustomCheckbox
                          checked={frequencyOptions.w}
                          onCheckedChange={(checked) =>
                            setFrequencyOptions((prev) => ({
                              ...prev,
                              w: checked,
                            }))
                          }
                        />
                        <Label className="text-sm font-medium">W</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <CustomCheckbox
                          checked={frequencyOptions.wQuoted}
                          onCheckedChange={(checked) =>
                            setFrequencyOptions((prev) => ({
                              ...prev,
                              wQuoted: checked,
                            }))
                          }
                        />
                        <Label className="text-sm font-medium">"W"</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <CustomCheckbox
                          checked={frequencyOptions.notW}
                          onCheckedChange={(checked) =>
                            setFrequencyOptions((prev) => ({
                              ...prev,
                              notW: checked,
                            }))
                          }
                        />
                        <Label className="text-sm font-medium">!W</Label>
                      </div>
                    </div>
                  </div>
                  <div className="w-full">
                    <div className="mb-6">
                      <CustomSelect
                        value={operationTarget}
                        onValueChange={setOperationTarget}
                        options={[
                          { value: "Не корзина", label: "Не корзина" },
                          ...availableGroups.map((group) => ({
                            value: group,
                            label: group,
                          })),
                        ]}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowOperationDialog(false)}
            >
              Отмена
            </Button>
            <Button
              onClick={() => {
                setShowOperationDialog(false);
                handleOperationExecute();
              }}
              className="bg-[#b50102] hover:bg-[#a50000] text-white"
              // disabled={
              //   isParsingSearchSuggestions ||
              //   isParsingFreq ||
              //   isLoadingDemand ||
              //   isCheckingCompetition ||
              //   isCheckingCommerce
              // }
            >
              Выполнить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
