import React, { useState, useEffect } from "react";
import { Button } from "../components/ui/button.tsx";
import { Input } from "../components/ui/input.tsx";
import { Label } from "../components/ui/label.tsx";
import { Textarea } from "../components/ui/textarea.tsx";
import { CustomCheckbox } from "../components/ui/custom-checkbox.tsx";
import { CustomSelect } from "../components/ui/custom-select.tsx";
import { QueryTable } from "../components/QueryTable.tsx";
import { Layout } from "../components/layout/Layout.tsx";
import { QueryFolders } from "../components/query/QueryFolders.tsx";
import { EditableQueryDetails } from "../components/query/EditableQueryDetails.tsx";
import { Query, QueryFormData } from "../types/query.ts";
import { useToast } from "../hooks/use-toast.ts";
import { Toaster } from "../components/ui/toaster.tsx";
import { Eye, EyeOff } from "lucide-react";
import { buildUrl, API_CONFIG } from "../config/api.ts";
import * as XLSX from "xlsx";

import '../index.css';

const readXlsxAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });

        // Берём первый лист (можно изменить по необходимости)
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Конвертируем лист в массив массивов (строки и ячейки)
        const sheetData: (string | number | undefined)[][] =
          XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // Формируем строку с нужным форматом
        const result = sheetData
          .map((row) => row.map((cell) => cell ?? "").join(",")) // слова через запятую
          .join("\n"); // строки через перенос

        resolve(result);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (e) => reject(e);

    reader.readAsArrayBuffer(file);
  });
};

// TypeScript declaration for global refresh function
declare global {
  interface Window {
    refreshTableData?: () => void;
    executePendingOperation?: () => void;
  }
}

export default function Semantix() {
  const { toast } = useToast();
  const [showLayout, setShowLayout] = useState(false);
  const [siteAddress, setSiteAddress] = useState("");
  const [region, setRegion] = useState("msk");
  const [competitors, setCompetitors] = useState(["", "", ""]);
  const [services, setServices] = useState({
    keyso: true,
    bukvarix: true,
    yandexMetrika: true,
    yandexWebmaster: false,
    ahrefs: false,
    gsc: false,
  });

  const [loadingFromLocalStorage, setLoadingFromLocalStorage] = useState(true);

  // Search suggestions settings
  const [searchSuggestionsSettings, setSearchSuggestionsSettings] = useState({
    method: "nrm", // nrm, spc, lat, cyr, dig
    searchEngine: "yandex", // yandex, google
    depth: 1, // 1, 2, 3
    excludePorn: false,
    excludeNews: false,
  });
  const [stopWords, setStopWords] = useState("");
  const [excludeCities, setExcludeCities] = useState("");

  // Cleaning settings state
  const [cleaningSettings, setCleaningSettings] = useState({
    duplicates: false,
    stopWords: false,
    latin: false,
    numbers: false,
    singleWords: false,
    specialChars: false,
    adult: false,
    cities: false,
    wordRepeats: false,
  });

  const toggleAllCleaningSettings = () => {
    const allChecked = Object.values(cleaningSettings).every((value) => value);
    const newSettings = {
      duplicates: !allChecked,
      stopWords: !allChecked,
      latin: !allChecked,
      numbers: !allChecked,
      singleWords: !allChecked,
      specialChars: !allChecked,
      adult: !allChecked,
      cities: !allChecked,
      wordRepeats: !allChecked,
    };
    setCleaningSettings(newSettings);
  };

  // Clustering settings state
  const [clusteringSettings, setClusteringSettings] = useState({
    groupingMethod: "hard", // "soft" или "hard"
    groupingLevel: 3, // от 2 до 10, по умолчанию 3
    checkDepth: "10", // "10", "20" или "30"
    excludeMain: false, // чекбокс
    searchEngine: "yandex", // "yandex" или "google"
  });

  // Query management state (simplified - removed save functionality)
  const [selectedFolderId, setSelectedFolderId] = useState<
    string | undefined
  >();
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [showQueries, setShowQueries] = useState(false);

  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Manual keywords state
  const [manualKeywords, setManualKeywords] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAddingKeywords, setIsAddingKeywords] = useState(false);

  // Загрузка данных из localStorage при монтировании
  useEffect(() => {
    console.log("loading data from localStorage");
    const savedData = localStorage.getItem("seoFormData");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setSiteAddress(parsed.siteAddress || "");
        setRegion(parsed.region || "msk");
        setCompetitors(parsed.competitors || ["", "", ""]);
        setServices(
          parsed.services || {
            keyso: true,
            bukvarix: true,
            yandexMetrika: true,
            yandexWebmaster: false,
            ahrefs: false,
            gsc: false,
          },
        );
        setStopWords(parsed.stopWords || "");
        setExcludeCities(parsed.excludeCities || "");
        setCleaningSettings(
          parsed.cleaningSettings || {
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
        );
        setClusteringSettings(
          parsed.clusteringSettings || {
            groupingMethod: "hard",
            groupingLevel: 3,
            checkDepth: "10",
            excludeMain: false,
            searchEngine: "yandex",
          },
        );
        setSearchSuggestionsSettings(
          parsed.searchSuggestionsSettings || {
            method: "nrm",
            searchEngine: "yandex",
            depth: 1,
            excludePorn: false,
            excludeNews: false,
          },
        );
      } catch (error) {
        console.error("Ошибка при загрузке данных из localStorage:", error);
      }
    }
    setLoadingFromLocalStorage(false);

    // Проверяем и выполняем отложенные операции после загрузки данных
    setTimeout(() => {
      // Обновляем данные таблицы
      if (window.refreshTableData) {
        window.refreshTableData();
      }

      if (window.executePendingOperation) {
        window.executePendingOperation();
      }
    }, 2000); // Даем время для инициализации компонента QueryTable
  }, []);

  // Временная замена нормальной авторизации
  useEffect(() => {
    // Функция для проверки авторизации и получения токена
    const checkAndAuthorize = async () => {
      try {
        // Проверяем наличие токена в localStorage
        const storedToken = localStorage.getItem("access_token");

        if (!storedToken) {
          // Если токена нет, делаем запрос на авторизацию
          const response = await fetch(
            buildUrl(API_CONFIG.ENDPOINTS.AUTHORIZE),
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
            },
          );

          if (!response.ok) {
            throw new Error("Ошибка авторизации");
          }

          const data = await response.json();
          // Сохраняем полученный токен в localStorage
          localStorage.setItem("access_token", data.access_token);
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error("Ошибка при авторизации:", error);
        setIsAuthenticated(false);
      } finally {
        setAuthLoading(false);
      }
    };

    checkAndAuthorize();
  }, []); // Выполняется один раз при монтировании

  // Сохранение данных в localStorage при изменениях
  useEffect(() => {
    const formData = {
      siteAddress,
      region,
      competitors,
      services,
      stopWords,
      excludeCities,
      cleaningSettings,
      clusteringSettings,
      searchSuggestionsSettings,
    };
    if (!loadingFromLocalStorage) {
      localStorage.setItem("seoFormData", JSON.stringify(formData));
    }
  }, [
    siteAddress,
    region,
    competitors,
    services,
    stopWords,
    excludeCities,
    cleaningSettings,
    clusteringSettings,
    searchSuggestionsSettings,
  ]);

  // Функция для безопасного извлечения домена из URL
  const getDomainFromUrl = (url: string): string => {
    if (!url) return "";
    try {
      // Добавляем протокол, если его нет
      const urlWithProtocol = url.startsWith("http") ? url : `https://${url}`;
      const urlObj = new URL(urlWithProtocol);
      return urlObj.hostname;
    } catch {
      return "";
    }
  };

// Функция для безопасного извлечения доменов из списка URL
const getDomainsFromUrls = (urls: string[]): string[] => {
  return urls.map((url) => getDomainFromUrl(url));
};

  const [regionOptions, setRegionOptions] = useState([]);

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await fetch(buildUrl(API_CONFIG.ENDPOINTS.REGIONS));

        const data = await response.json();
        if (data.success) {
          setRegionOptions(data.regions);
        }
      } catch (error) {
        console.error("Ошибка загрузки регионов:", error);
        // Fallback на статический список
        setRegionOptions([
          { value: "Москва", label: "Москва (msk)" },
          { value: "Санкт-Петербург", label: "Санкт-Петербург (spb)" },
        ]);
      }
    };

    fetchRegions();
  }, []);

  const addCompetitor = () => {
    if (competitors.length < 10) {
      setCompetitors([...competitors, ""]);
    }
  };

  const updateCompetitor = (index: number, value: string) => {
    const newCompetitors = [...competitors];
    newCompetitors[index] = value;
    setCompetitors(newCompetitors);
  };

  const removeCompetitor = (index: number) => {
    const newCompetitors = competitors.filter((_, i) => i !== index);
    // Ensure we always have at least one empty competitor field
    if (newCompetitors.length === 0) {
      setCompetitors([""]);
    } else {
      setCompetitors(newCompetitors);
    }
  };

  const removeEmptyCompetitors = () => {
    const filtered = competitors.filter((comp) => comp.trim() !== "");
    if (filtered.length === 0) {
      setCompetitors([""]);
    } else {
      setCompetitors(filtered);
    }
  };

  const handleQuerySelect = (query: Query) => {
    setSelectedQuery(query);
  };

  const handleQueryExecute = (query: Query) => {
    // Load query data into form
    setSiteAddress(query.siteAddress);
    setRegion(query.region);
    setCompetitors(query.competitors.length > 0 ? query.competitors : [""]);
    setServices(query.services);
    setStopWords(query.stopWords);
    setSelectedQuery(null);
  };

  const handleCloseQueryDetails = () => {
    setSelectedQuery(null);
  };

  // Функции для ручного добавления ключевых слов
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSelectedFile(file || null);
  };

  const readCsvAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file, "windows-1251");
    });
  };

  const handleFile = (file: File): Promise<string> => {
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
      // Вызов функции для чтения xlsx
      return readXlsxAsText(file);
    } else if (fileName.endsWith(".csv")) {
      // Вызов функции для чтения csv
      return readCsvAsText(file);
    } else {
      return Promise.reject(new Error("Неподдерживаемый тип файла"));
    }
  };

  const addManualKeywords = async () => {
    if (!manualKeywords.trim() && !selectedFile) {
      toast({
        title: "Ошибка",
        description: "Введите запросы или выберите файл",
        variant: "destructive",
      });
      return;
    }

    setIsAddingKeywords(true);

    const token = localStorage.getItem("access_token");

    try {
      // Ч��таем файл как текст, если он выбран
      let fileContent = "";
      if (selectedFile) {
        try {
          fileContent = await handleFile(selectedFile);
        } catch (error) {
          console.error("Ошибка при чтении файла:", error);
          toast({
            title: "Ошибка",
            description: "Ошибка при чтении файла. Проверьте формат файла.",
            variant: "destructive",
          });
          return;
        }
      }

      const response = await fetch(
        buildUrl(API_CONFIG.ENDPOINTS.KEYWORDS.ADD_MANUAL),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            region: region,
            domain: getDomainFromUrl(siteAddress),
            keywords_text: manualKeywords.trim() || "",
            file_content: fileContent,
            file_name: selectedFile?.name || "",
          }),
        },
      );

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Успех",
          description: `Добавлено ${result.added_count} запросов`,
        });

        // Очищаем поля после успешного добавления
        setManualKeywords("");
        setSelectedFile(null);

        // Сбрасываем input ф��йла
        const fileInput = document.querySelector(
          'input[type="file"]',
        ) as HTMLInputElement;
        if (fileInput) {
          fileInput.value = "";
        }

        // Обновляем данные таблицы
        if (window.refreshTableData) {
          window.refreshTableData();
        }
      } else {
        throw new Error("Ошибка при добавлении запросов");
      }
    } catch (error) {
      console.error("Ошибка при добавлении запросов:", error);
      toast({
        title: "Ошибка",
        description: "Ошибка при добавлении запросов. Попробуйте еще раз.",
        variant: "destructive",
      });
    } finally {
      setIsAddingKeywords(false);
    }
  };

  const content = (
    <div className="flex w-full flex-col items-start gap-6">
      {/* Layout Toggle Button */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={() => {
            setShowLayout(!showLayout);
            // Обновляем таблицу после переключения вида
            setTimeout(() => {
              if (window.refreshTableData) {
                window.refreshTableData();
              }
            }, 100);
          }}
          variant="outline"
          size="sm"
          className="bg-white shadow-md"
        >
          {showLayout ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>
      </div>
      <div className="flex w-full flex-col items-start gap-6">
        {/* Настройки парсинга */}
        <div className="flex w-full flex-col items-start gap-6 rounded-lg bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
          {/* Title */}
          <div className="flex w-full flex-col items-start gap-4">
            <h1 className="text-lg font-bold leading-7 text-gray-900">
              Настройки парсинга
            </h1>

            {/* Website Address and Region Row */}
            <div className="flex w-full flex-col items-start gap-4 lg:flex-row lg:gap-4">
              {/* Website Address */}
              <div className="flex w-full flex-col items-start gap-1 lg:w-[500px]">
                <div className="flex w-full items-start">
                  <Label className="text-base font-semibold leading-6 text-[#222]">
                    Адрес сайта
                  </Label>
                  <span className="text-base font-bold leading-6 text-[#f03e3e]">
                    *
                  </span>
                </div>
                <Input
                  type="url"
                  placeholder="https://example.com"
                  value={siteAddress}
                  onChange={(e) => setSiteAddress(e.target.value)}
                  className="h-12 w-full rounded bg-[#f1f3f5] px-4 py-3 text-base leading-6 text-[#222] border-0 focus:bg-[#f1f3f5] focus:ring-2 focus:ring-brand-900 focus:ring-offset-2 placeholder:text-[#8e8e8e]"
                />
              </div>

              {/* Region */}
              <div className="flex w-full flex-col items-start gap-1 lg:w-[500px]">
                <Label className="text-base font-semibold leading-6 text-[#222]">
                  Регион
                </Label>
                <CustomSelect
                  value={region}
                  onValueChange={setRegion}
                  options={regionOptions}
                  className="bg-[#f1f3f5] text-[#222]"
                  searchable={true}
                  maxHeight={10}
                />
              </div>
            </div>
          </div>

          {/* Competitors Section */}
          <div className="flex w-full flex-col items-start gap-4">
            <Label className="text-base font-semibold leading-6 text-[#222]">
              Конкуренты (до 10 сайтов)
            </Label>

            <div className="flex w-full flex-col gap-4">
              {competitors.map((competitor, index) => (
                <div key={index} className="flex w-full items-start gap-4">
                  <div className="flex w-full flex-col items-start gap-1 lg:w-[500px]">
                    <Input
                      type="url"
                      placeholder={`https://competitor${index + 1}.com`}
                      value={competitor}
                      onChange={(e) => updateCompetitor(index, e.target.value)}
                      className="h-12 w-full rounded bg-[#f1f3f5] px-4 py-3 text-base leading-6 text-[#222] border-0 focus:bg-[#f1f3f5] focus:ring-2 focus:ring-brand-900 focus:ring-offset-2 placeholder:text-[#8e8e8e]"
                    />
                  </div>
                  {/* Delete button - only show if there's more than one competitor or if current field has content */}
                  {(competitors.length > 1 || competitor.trim() !== "") && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCompetitor(index)}
                      className="h-12 w-12 flex-shrink-0 rounded border-0 bg-transparent p-0 text-[#8e8e8e] hover:bg-red-50 hover:text-red-600 transition-colors"
                      title="Удалить конкурента"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M12 4L4 12M4 4L12 12"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {competitors.length < 10 && (
              <button
                onClick={addCompetitor}
                className="text-base font-semibold leading-6 text-[#b50102] cursor-pointer hover:text-[#a50000] transition-colors"
              >
                + Добавить конкурента
              </button>
            )}
          </div>

          {/* Services Section */}
          <div className="flex w-full flex-col items-start gap-4">
            <Label className="text-base leading-6 text-[#222]">
              Сервисы для сбора семантики
            </Label>

            <div className="flex w-full flex-wrap items-start gap-6">
              {/* key.so */}
              <div className="flex min-w-[122px] flex-col items-start gap-1">
                <div className="flex w-full items-center gap-2">
                  <CustomCheckbox
                    checked={services.keyso}
                    onCheckedChange={(checked) =>
                      setServices((prev) => ({
                        ...prev,
                        keyso: checked,
                      }))
                    }
                  />
                  <Label className="flex-1 text-base leading-6 text-[#222]">
                    Keys.so
                  </Label>
                </div>
              </div>

              {/* Букварикс */}
              <div className="flex min-w-[122px] flex-col items-start gap-1">
                <div className="flex w-full items-center gap-2">
                  <CustomCheckbox
                    checked={services.bukvarix}
                    onCheckedChange={(checked) =>
                      setServices((prev) => ({
                        ...prev,
                        bukvarix: checked,
                      }))
                    }
                  />
                  <Label className="flex-1 text-base leading-6 text-[#222]">
                    Букварикс
                  </Label>
                </div>
              </div>

              {/* Яндекс.Метрика */}
              <div className="flex min-w-[392px] flex-col items-start gap-1">
                <div className="flex w-full items-center gap-2">
                  <CustomCheckbox
                    checked={services.yandexMetrika}
                    onCheckedChange={(checked) =>
                      setServices((prev) => ({
                        ...prev,
                        yandexMetrika: checked,
                      }))
                    }
                  />
                  <Label className="flex-1 text-base leading-6 text-[#222]">
                    Яндекс.Метрика (Необходима авторизация)
                  </Label>
                </div>
              </div>

              {/* Яндекс.Вебмастер */}
              <div className="flex min-w-[392px] flex-col items-start gap-1">
                <div className="flex w-full items-center gap-2">
                  <CustomCheckbox
                    checked={services.yandexWebmaster}
                    onCheckedChange={(checked) =>
                      setServices((prev) => ({
                        ...prev,
                        yandexWebmaster: checked,
                      }))
                    }
                  />
                  <Label className="flex-1 text-base leading-6 text-[#222]">
                    Яндекс.Вебмастер (Необходима авторизация)
                  </Label>
                </div>
              </div>

              {/* Ahrefs */}
              <div className="flex min-w-[122px] flex-col items-start gap-1">
                <div className="flex w-full items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      const baseUrl =
                        "https://app.ahrefs.com/v2-site-explorer/organic-keywords?brandedMode=all&chartGranularity=daily&chartInterval=year2&compareDate=dontCompare&country=allByLocation&currentDate=today&hiddenColumns=AllIntents%7C%7CCPC%7C%7CKD%7C%7CLastUpdated%7C%7COrganicTraffic%7C%7COtherIntents%7C%7CPaidTraffic%7C%7CPosition%7C%7CPositionHistory%7C%7CSERP%7C%7CSF%7C%7CURL%7C%7CUserIntents%7C%7CVolume&intentsAttrs=&keywordRules=&limit=100&localMode=all&mainOnly=0&mode=subdomains&multipleUrlsOnly=0&offset=0&performanceChartTopPosition=top11_20%7C%7Ctop21_50%7C%7Ctop3%7C%7Ctop4_10%7C%7Ctop51&positionChanges=&sort=OrganicTrafficInitial&sortDirection=desc&target=SITE_URL%2F&urlRules=&volume_type=monthly";
                      const siteUrl = getDomainFromUrl(siteAddress);
                      const url = baseUrl.replace(
                        "SITE_URL",
                        encodeURIComponent(siteUrl),
                      );
                      window.open(url, "_blank");
                    }}
                    className="text-base leading-6 text-[#b50102] hover:text-[#a50000] transition-colors cursor-pointer underline"
                  >
                    Ahrefs
                  </button>
                </div>
              </div>

              {/* GSC */}
              <div className="flex min-w-[122px] flex-col items-start gap-1">
                <div className="flex w-full items-center gap-2">
                  <CustomCheckbox
                    checked={services.gsc}
                    onCheckedChange={(checked) =>
                      setServices((prev) => ({
                        ...prev,
                        gsc: checked,
                      }))
                    }
                  />
                  <Label className="flex-1 text-base leading-6 text-[#222]">
                    GSC (Необходима авторизация)
                  </Label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Ручное добавление ключевых слов */}
        <div className="flex w-full flex-col items-start gap-6 rounded-lg bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
          <h1 className="text-lg font-bold leading-7 text-gray-900">
            Ручное добавление запросов
          </h1>

          <div className="flex w-full flex-col items-start gap-6">
            {/* Текстовое поле для ввода запросов */}
            <div className="flex w-full flex-col items-start gap-2">
              <Label className="text-base font-semibold leading-6 text-[#222]">
                Запросы (через запятую или по одному в строке)
              </Label>
              <Textarea
                value={manualKeywords}
                onChange={(e) => setManualKeywords(e.target.value)}
                placeholder="Введите запросы через запятую или по одному в каждой строке&#10;&#10;Например:&#10;купить телефон&#10;смартфон цена&#10;мобильный телефон, планшет, ноутбук"
                className="min-h-[120px] w-full rounded bg-[#f1f3f5] px-4 py-3 text-base leading-6 text-[#222] border-0 focus:bg-[#f1f3f5] focus:ring-2 focus:ring-brand-900 focus:ring-offset-2 placeholder:text-[#8e8e8e] resize-y"
              />
            </div>

            {/* Загрузка файла */}
            <div className="flex w-full flex-col items-start gap-2">
              <Label className="text-base font-semibold leading-6 text-[#222]">
                Загрузить из файла (.xlsx, .csv)
              </Label>
              <div className="flex w-full items-center gap-4">
                <Input
                  type="file"
                  accept=".xlsx,.csv"
                  onChange={handleFileSelect}
                  className="w-full rounded bg-[#f1f3f5] px-4 py-3 text-base leading-6 text-[#222] border-0 focus:bg-[#f1f3f5] focus:ring-2 focus:ring-brand-900 focus:ring-offset-2"
                />
                {selectedFile && (
                  <span className="text-sm text-gray-600">
                    Выбран: {selectedFile.name}
                  </span>
                )}
              </div>
            </div>

            {/* Кнопка добавления */}
            <Button
              onClick={addManualKeywords}
              disabled={
                isAddingKeywords || (!manualKeywords.trim() && !selectedFile)
              }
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
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {isAddingKeywords ? "Добавление..." : "Добавить запросы"}
            </Button>
          </div>
        </div>

        {/* Настройки кластеризации */}
        <div className="flex w-full flex-col items-start gap-6 rounded-lg bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
          <h1 className="text-lg font-bold leading-7 text-gray-900">
            Настройки кластеризации
          </h1>

          <div className="flex w-full flex-col items-start gap-6">
            {/* Первая строка: Поисковая система и Метод группи��овки */}
            <div className="flex w-full flex-col items-start gap-4 lg:flex-row lg:gap-8">
              {/* Поисковая система */}
              <div className="flex w-full flex-col items-start gap-2 lg:w-[250px]">
                <Label className="text-base font-semibold leading-6 text-[#222]">
                  Поисковая система
                </Label>
                <CustomSelect
                  value={clusteringSettings.searchEngine}
                  onValueChange={(value) =>
                    setClusteringSettings((prev) => ({
                      ...prev,
                      searchEngine: value,
                    }))
                  }
                  options={[
                    { value: "yandex", label: "Яндекс" },
                    { value: "google", label: "Google" },
                  ]}
                  className="bg-[#f1f3f5] text-[#222]"
                />
              </div>

              {/* Выбор метода группировки */}
              <div className="flex w-full flex-col items-start gap-2 lg:w-[250px]">
                <Label className="text-base font-semibold leading-6 text-[#222]">
                  Метод группировки
                </Label>
                <CustomSelect
                  value={clusteringSettings.groupingMethod}
                  onValueChange={(value) =>
                    setClusteringSettings((prev) => ({
                      ...prev,
                      groupingMethod: value,
                    }))
                  }
                  options={[
                    { value: "soft", label: "Софт (для инфо)" },
                    { value: "hard", label: "Хард (для коммерции)" },
                  ]}
                  className="bg-[#f1f3f5] text-[#222]"
                />
              </div>

              {/* Степень группировки */}
              <div className="flex w-full flex-col items-start gap-2 lg:w-[250px]">
                <Label className="text-base font-semibold leading-6 text-[#222]">
                  Степень группировки (2-10)
                </Label>
                <CustomSelect
                  value={clusteringSettings.groupingLevel.toString()}
                  onValueChange={(value) =>
                    setClusteringSettings((prev) => ({
                      ...prev,
                      groupingLevel: parseInt(value),
                    }))
                  }
                  options={Array.from({ length: 9 }, (_, i) => ({
                    value: (i + 2).toString(),
                    label: (i + 2).toString(),
                  }))}
                  className="bg-[#f1f3f5] text-[#222]"
                />
              </div>
            </div>

            {/* Вторая строка: Глубина проверки и Исключить главные */}
            <div className="flex w-full flex-col items-start gap-4 lg:flex-row lg:gap-8 lg:items-end">
              {/* Глубина проверки */}
              <div className="flex w-full flex-col items-start gap-2 lg:w-[300px]">
                <Label className="text-base font-semibold leading-6 text-[#222]">
                  Глубина проверки
                </Label>
                <CustomSelect
                  value={clusteringSettings.checkDepth}
                  onValueChange={(value) =>
                    setClusteringSettings((prev) => ({
                      ...prev,
                      checkDepth: value,
                    }))
                  }
                  options={[
                    { value: "10", label: "Топ 10" },
                    { value: "20", label: "Топ 20" },
                    { value: "30", label: "Топ 30" },
                  ]}
                  className="bg-[#f1f3f5] text-[#222]"
                />
              </div>

              {/* Исключить главные */}
              <div className="flex items-center gap-2 lg:mb-2">
                <CustomCheckbox
                  checked={clusteringSettings.excludeMain}
                  onCheckedChange={(checked) =>
                    setClusteringSettings((prev) => ({
                      ...prev,
                      excludeMain: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Исключить главные
                </Label>
              </div>
            </div>
          </div>
        </div>

        {/* Настройки выгрузки поисковых подсказок */}
        <div className="flex w-full flex-col items-start gap-6 rounded-lg bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
          <h1 className="text-lg font-bold leading-7 text-gray-900">
            Настройки выгрузки поисковых подсказок
          </h1>

          <div className="flex w-full flex-col items-start gap-6">
            <div className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Метод парсинга */}
              <div className="flex w-full flex-col items-start gap-2">
                <Label className="text-base font-semibold leading-6 text-[#222]">
                  Метод парсинга
                </Label>
                <CustomSelect
                  value={searchSuggestionsSettings.method}
                  onValueChange={(value) =>
                    setSearchSuggestionsSettings((prev) => ({
                      ...prev,
                      method: value,
                    }))
                  }
                  options={[
                    { value: "nrm", label: "Фраза" },
                    { value: "spc", label: "Фраза и пробел" },
                    {
                      value: "lat",
                      label: "Фраза и английский алфавит [a-z]",
                    },
                    { value: "cyr", label: "Фраза и русский алфавит [а-я]" },
                    { value: "dig", label: "Фраза и цифры [0-9]" },
                  ]}
                  className="bg-[#f1f3f5] text-[#222]"
                />
              </div>

              {/* Поисковая система */}
              <div className="flex w-full flex-col items-start gap-2">
                <Label className="text-base font-semibold leading-6 text-[#222]">
                  Поисковая система
                </Label>
                <CustomSelect
                  value={searchSuggestionsSettings.searchEngine}
                  onValueChange={(value) =>
                    setSearchSuggestionsSettings((prev) => ({
                      ...prev,
                      searchEngine: value,
                    }))
                  }
                  options={[
                    { value: "yandex", label: "Яндекс" },
                    { value: "google", label: "Google" },
                  ]}
                  className="bg-[#f1f3f5] text-[#222]"
                />
              </div>

              {/* Глубина парсинга */}
              <div className="flex w-full flex-col items-start gap-2">
                <Label className="text-base font-semibold leading-6 text-[#222]">
                  Глубина парсинга
                </Label>
                <CustomSelect
                  value={searchSuggestionsSettings.depth.toString()}
                  onValueChange={(value) =>
                    setSearchSuggestionsSettings((prev) => ({
                      ...prev,
                      depth: parseInt(value),
                    }))
                  }
                  options={[
                    { value: "1", label: "1" },
                    { value: "2", label: "2" },
                    { value: "3", label: "3" },
                  ]}
                  className="bg-[#f1f3f5] text-[#222]"
                />
              </div>
            </div>

            {/* Чекбоксы */}
            <div className="flex w-full flex-col md:flex-row items-start gap-4">
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={searchSuggestionsSettings.excludePorn}
                  onCheckedChange={(checked) =>
                    setSearchSuggestionsSettings((prev) => ({
                      ...prev,
                      excludePorn: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Исключить порно-подсказки
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={searchSuggestionsSettings.excludeNews}
                  onCheckedChange={(checked) =>
                    setSearchSuggestionsSettings((prev) => ({
                      ...prev,
                      excludeNews: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Исключить новостные подсказки
                </Label>
              </div>
            </div>
          </div>
        </div>

        {/* Настройки чистки */}
        <div className="flex w-full flex-col items-start gap-6 rounded-lg bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
          <h1 className="text-lg font-bold leading-7 text-gray-900">
            Настройки чистки
          </h1>

          {/* Stop Words Section */}
          <div className="flex w-full flex-col items-start gap-4">
            <div className="flex h-[152px] w-full flex-col items-start gap-1">
              <Label className="text-base font-semibold leading-6 text-[#222]">
                Стоп-слова
              </Label>
              <Textarea
                placeholder="Введите стоп-слова через запятую или с новой строки"
                value={stopWords}
                onChange={(e) => setStopWords(e.target.value)}
                className="flex-1 w-full rounded bg-[#f1f3f5] px-4 py-3 text-base leading-6 text-[#222] border-0 focus:bg-[#f1f3f5] focus:ring-2 focus:ring-brand-900 focus:ring-offset-2 min-h-[120px] resize-none placeholder:text-[#adb5bd]"
              />
            </div>
          </div>

          {/* Exclude Cities Section */}
          <div className="flex w-full flex-col items-start gap-4">
            <div className="flex h-[152px] w-full flex-col items-start gap-1">
              <Label className="text-base font-semibold leading-6 text-[#222]">
                Исключение городов
              </Label>
              <Textarea
                placeholder="Введите города для исключения через запятую или с новой строки. Эти города не будут исключаться при выборе параметра чистки «Города РФ». Например, если вы хотите, чтобы были исключены все города, кроме Санкт-Петербурга, то в этом поле укажите Санкт-Петербург, а также все подходящие формы его названия, например: «Санкт-Петербург, СПб»."
                value={excludeCities}
                onChange={(e) => setExcludeCities(e.target.value)}
                className="flex-1 w-full rounded bg-[#f1f3f5] px-4 py-3 text-base leading-6 text-[#222] border-0 focus:bg-[#f1f3f5] focus:ring-2 focus:ring-brand-900 focus:ring-offset-2 min-h-[120px] resize-none placeholder:text-[#adb5bd]"
              />
            </div>
          </div>

          {/* Cleaning Options Section */}
          <div className="flex w-full flex-col items-start gap-4">
            <div className="flex w-full items-center justify-between">
              <Label className="text-base font-semibold leading-6 text-[#222]">
                Параметры очистки результатов парсинга
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={toggleAllCleaningSettings}
                className="text-sm"
              >
                {Object.values(cleaningSettings).every((value) => value)
                  ? "Снять все"
                  : "Выбрать все"}
              </Button>
            </div>

            <div className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Дубли */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.duplicates}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      duplicates: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Дубли (удаляет полные дубли фраз)
                </Label>
              </div>

              {/* Стоп-слова */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.stopWords}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      stopWords: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Стоп-слова (поиск вхождений)
                </Label>
              </div>

              {/* Латиница */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.latin}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      latin: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Латиница (удаляет фразы с латиницей)
                </Label>
              </div>

              {/* Цифры */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.numbers}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      numbers: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Цифры (удаляет фразы с цифрами)
                </Label>
              </div>

              {/* Однословники */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.singleWords}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      singleWords: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Однословники (удаляет фразы из 1 слова)
                </Label>
              </div>

              {/* Проч��е символы */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.specialChars}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      specialChars: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Прочие символы (знаки препинания)
                </Label>
              </div>

              {/* 18+ */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.adult}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      adult: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  18+ (удаляет adult контент)
                </Label>
              </div>

              {/* Города РФ */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.cities}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      cities: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Города РФ (чистка по городам России)
                </Label>
              </div>

              {/* Повторы слов */}
              <div className="flex items-center gap-2">
                <CustomCheckbox
                  checked={cleaningSettings.wordRepeats}
                  onCheckedChange={(checked) =>
                    setCleaningSettings((prev) => ({
                      ...prev,
                      wordRepeats: checked,
                    }))
                  }
                />
                <Label className="text-base leading-6 text-[#222]">
                  Повторы слов (статистка по повторам)
                </Label>
              </div>
            </div>
          </div>
        </div>

        {/* Query Results Table or Saved Queries */}
        <div className="flex w-full flex-col items-start gap-6 rounded-lg bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
          {!showQueries ? (
            <QueryTable
              region={region}
              domain={getDomainFromUrl(siteAddress)}
              competitors={getDomainsFromUrls(competitors)}
              services={services}
              stopWords={stopWords}
              excludeCities={excludeCities}
              cleaningSettings={cleaningSettings}
              clusteringSettings={clusteringSettings}
              searchSuggestionsSettings={searchSuggestionsSettings}
              onDataRefresh={() => {}}
            />
          ) : selectedQuery ? (
            <EditableQueryDetails
              query={selectedQuery}
              onExecute={handleQueryExecute}
              onClose={handleCloseQueryDetails}
            />
          ) : (
            <QueryFolders
              selectedFolderId={selectedFolderId}
              onFolderSelect={setSelectedFolderId}
              onQuerySelect={handleQuerySelect}
              onQueryExecute={handleQueryExecute}
              onHideQueries={() => setShowQueries(false)}
              className="w-full border-0"
            />
          )}
        </div>
      </div>

      {/* Invisible spacer block for better scrolling */}
      <div className="h-80" aria-hidden="true"></div>
    </div>
  );

  return (
    <>
      {showLayout ? (
        <Layout
          pageTitle="Инструменты анализа"
          pageDescription="В данном разделе вы можете проверять качество оптимизации страницы, при помощи инструментов анализа"
          breadcrumbs={[
            { label: "Сервисы" },
            { label: "Инструменты анализа", active: true },
          ]}
          activeTab="semantic-analysis"
        >
          {content}
        </Layout>
      ) : (
        <div className="min-h-screen bg-gray-50 p-4">{content}</div>
      )}
      <Toaster />
    </>
  );
}
