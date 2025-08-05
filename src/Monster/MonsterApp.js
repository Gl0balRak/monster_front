import React, { useState, useEffect } from 'react';
import { Search, User, FileText, BarChart3, Link, Settings, LogOut, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';

import ProgressIndicator from './components/ProgressIndicator';
import BackToTopButton from './components/BackToTopButton';
import SearchableSelect from './components/SearchableSelect';
import KeywordsComparisonTable from './components/KeywordsComparisonTable';

import Semantix from './services/semantix/pages/Semantix';


const regions = [
  { value: 'msk', label: 'Москва' },
  { value: 'spb', label: 'Санкт-Петербург' },
  { value: 'nsk', label: 'Новосибирск' },
  { value: 'nn', label: 'Нижний Новгород' },
  { value: 'ekb', label: 'Екатеринбург' },
  { value: 'kzn', label: 'Казань' },
  { value: 'sochi', label: 'Сочи' },
  // ... добавьте больше регионов
];
const tops = [
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
];

const search_engines = [
  { value: 'yandex', label: 'Yandex' },
  { value: 'google', label: 'Google' },
];

const API_BASE = 'http://127.0.0.1:1777';

// Компонент прогресс-бара
const ProgressBar = ({ progress, text, subText }) => {
  return (
    <div className="bg-white rounded-lg shadow-lg border border-red-100 p-6 mb-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-gray-900">{text}</h3>
        <span className="text-sm font-bold text-red-600">{progress}%</span>
      </div>
      {subText && (
        <p className="text-sm text-gray-600 mb-4 flex items-center">
          <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
          {subText}
        </p>
      )}
      <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden shadow-inner">
        <div
          className="bg-gradient-to-r from-red-500 to-red-600 h-full rounded-full transition-all duration-500 ease-out relative overflow-hidden shadow-sm"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
          <div className="absolute inset-0 opacity-40">
            <div
              className="h-full w-full bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
      {progress === 100 && (
        <div className="mt-3 text-sm text-green-600 font-medium flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Завершено
        </div>
      )}
    </div>
  );
};


// Компонент для авторизации
const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysisMenuOpen, setAnalysisMenuOpen] = useState(true); // для управления выпадающим списком

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const url = `${API_BASE}${endpoint}`;

      console.log('Отправляем запрос:', url);
      console.log('Данные:', { username, password });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      console.log('Ответ сервера:', response.status, response.statusText);

      const data = await response.json();
      console.log('Данные ответа:', data);

      if (response.ok) {
        if (isLogin) {
          localStorage.setItem('token', data.access_token);
          onLogin(data.access_token);
        } else {
          setIsLogin(true);
          setError('Регистрация успешна! Теперь войдите в систему.');
        }
      } else {
        setError(data.detail || 'Произошла ошибка');
      }
    } catch (err) {
      console.error('Ошибка запроса:', err);
      setError('Ошибка соединения с сервером: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <div className="text-center mb-8">
          <div className="bg-red-600 text-white text-xl font-bold px-4 py-2 rounded mb-4 inline-block">
            33
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            {isLogin ? 'Вход в систему' : 'Регистрация'}
          </h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Имя пользователя
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Пароль
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className={`text-sm p-3 rounded ${error.includes('успешна') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50 font-medium"
          >
            {loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-red-600 hover:text-red-700 text-sm"
            >
              {isLogin ? 'Нет аккаунта? Зарегистрируйтесь' : 'Есть аккаунт? Войдите'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Компонент LSI таблицы - ИСПРАВЛЕННАЯ ВЕРСИЯ
const LSITable = ({ title, data, itemsPerPage = 15, defaultExpanded = true }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const totalPages = perPage === 'all' ? 1 : Math.ceil(data.length / perPage);
  const currentData = perPage === 'all' ? data : data.slice((currentPage - 1) * perPage, currentPage * perPage);

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, '...', totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  const avgCoverage = data.length > 0
    ? Math.round(data.reduce((sum, item) => sum + item.coverage_percent, 0) / data.length)
    : 0;

  // Процент выполнения (сколько у нас есть относительно нужного)
  const avgCompletion = data.length > 0
    ? Math.round(
        data.reduce((sum, item) => {
          const completion = item.avg_count > 0 ? Math.min((item.my_count / item.avg_count) * 100, 100) : 0;
          return sum + completion;
        }, 0) / data.length
      )
    : 0;

  // Процент недостающих слов
  const avgDeficit = 100 - avgCompletion;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 border-b-0 overflow-hidden">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-gray-600 hover:text-gray-900"
            >
              {isExpanded ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
            </button>
            <h3 className="font-medium text-gray-900">{title}</h3>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <span className="text-green-600 font-medium">{avgCompletion}%</span>
            <span className="text-red-600 font-medium">{avgDeficit}%</span>
          </div>
        </div>
      </div>

      {isExpanded && (
        <React.Fragment>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-800 text-white">
                  <th className="text-left py-3 px-4 font-medium text-sm">Слово</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">У конкурентов</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Встречается на странице (усеченное среднее)</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">У вас</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">У вас / Нужно</th>
                </tr>
              </thead>
              <tbody>
                {currentData.map((item, index) => (
                  <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="font-medium text-gray-900">{item.ngram}</div>
                      {item.forms && item.forms.length > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          Формы: {item.forms.slice(0, 3).join(', ')}
                          {item.forms.length > 3 && ` +${item.forms.length - 3}`}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm">{item.competitors}</td>
                    <td className="py-3 px-4 text-sm">{item.avg_count}</td>
                    <td className="py-3 px-4">
                      <span className={`font-medium ${item.my_count === 0 ? 'text-red-600' : 'text-blue-600'}`}>
                        {item.my_count}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <ProgressIndicator
                        current={item.my_count}
                        target={Math.round(item.avg_count)}
                        showDifference={true}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-700">Строк на странице:</span>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(e.target.value === 'all' ? 'all' : parseInt(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="border border-gray-300 rounded px-3 py-1 text-sm"
                >
                  <option value="10">10</option>
                  <option value="15">15</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                  <option value="all">Все</option>
                </select>
                <span className="text-sm text-gray-500 ml-4">
                  {perPage === 'all'
                    ? `Показано все ${data.length} n-грамм`
                    : `Показано ${currentData.length} из ${data.length} n-грамм`
                  }
                </span>
              </div>

              {perPage !== 'all' && totalPages > 1 && (
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="px-2 py-1 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    «
                  </button>
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-2 py-1 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ‹
                  </button>

                  {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                      <span key={index} className="px-2 py-1 text-gray-500">...</span>
                    ) : (
                      <button
                        key={index}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 rounded ${
                          currentPage === page
                            ? 'bg-red-600 text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  ))}

                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-2 py-1 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ›
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="px-2 py-1 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    »
                  </button>
                </div>
              )}
            </div>
          </div>
        </React.Fragment>
      )}
    </div>
  );
};

// Главное приложение
const MonsterApp = () => {
  // Добавляем стили для анимации прогресс-бара
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes shimmer {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
      .animate-shimmer {
        animation: shimmer 2s infinite;
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Функция для расчета усеченного среднего с адаптивным процентом
  const calculateTrimmedMean = (numbers) => {
    if (!numbers || numbers.length === 0) return 0;
    if (numbers.length === 1) return numbers[0];

    // Копируем и сортируем массив
    const sorted = numbers.slice().sort((a, b) => a - b);
    const n = sorted.length;

    // Определяем адаптивный процент отсечения
    let trimPercent;
    if (n <= 5) {
      trimPercent = 0; // Для малых выборок не отсекаем
    } else if (n <= 10) {
      trimPercent = 0.1; // 10% для средних выборок
    } else if (n <= 20) {
      trimPercent = 0.2; // 20% для больших выборок
    } else {
      trimPercent = 0.25; // 25% для очень больших выборок
    }

    // Вычисляем количество элементов для отсечения с каждой стороны
    const trimCount = Math.floor(n * trimPercent / 2);

    // Если отсекать нечего, возвращаем обычное среднее
    if (trimCount === 0) {
      return Math.round(sorted.reduce((a, b) => a + b, 0) / n);
    }

    // Отсекаем крайние значения
    const trimmedArray = sorted.slice(trimCount, n - trimCount);

    // Считаем среднее из оставшихся
    const trimmedMean = trimmedArray.reduce((a, b) => a + b, 0) / trimmedArray.length;

    return Math.round(trimmedMean);
  };

  // Нежелательные домены для SEO анализа
  const UNWANTED_DOMAINS = [
    'avito.ru',
    'yandex.ru',
    'google.com',
    'youtube.com',
    'vk.com',
    'ok.ru',
    'mail.ru',
    'rambler.ru',
    'livejournal.com',
    'wordpress.com',
    'blogspot.com',
    'tiu.ru',
    'pulscen.ru',
    'regmarkets.ru',
    'deal.by',
    'prom.ua',
    'all.biz',
    'bizorg.su',
    'yellow-pages.ru',
    'spravka.ru',
    'orgpage.ru',
    'biznet.ru',
    'cataloxy.ru'
  ];

  // Функция проверки нежелательного домена
  const isUnwantedDomain = (url) => {
    if (!url) return false;
    return UNWANTED_DOMAINS.some(domain => url.toLowerCase().includes(domain));
  };

  const [token, setToken] = useState(localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('text-analysis');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [analysisData, setAnalysisData] = useState({
    check_ai: false,
    check_spelling: false,
    check_uniqueness: false,
    page_url: 'https://sitenaproverty.com',
    main_query: 'Продвижение сайта',
    additional_queries: [],
    parse_saved_copies: false,
    search_engine: 'yandex',
    region: 'spb',
    top_size: '10',
    excluded_words: [],
    auto_update: false,
    update_interval_sec: 60,
    median_mode: false,
    filter_unwanted_domains: true
  });

  const [results, setResults] = useState(null);
  const [filteredCount, setFilteredCount] = useState(0);
  const [selectedCompetitors, setSelectedCompetitors] = useState([]);
  const [competitorAnalysis, setCompetitorAnalysis] = useState(null);
  const [mySiteAnalysis, setMySiteAnalysis] = useState(null);
  const [additionalUrl, setAdditionalUrl] = useState('');
  const [addingUrl, setAddingUrl] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lsiResults, setLsiResults] = useState(null);
  const [lsiLoading, setLsiLoading] = useState(false);
  const [keywordsData, setKeywordsData] = useState(null);
  const [keywordsLoading, setKeywordsLoading] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisProgressText, setAnalysisProgressText] = useState('');
  const [lsiProgress, setLsiProgress] = useState(0);
  const [lsiProgressText, setLsiProgressText] = useState('');
  const [keywordsProgress, setKeywordsProgress] = useState(0);
  const [keywordsProgressText, setKeywordsProgressText] = useState('');
  const [keywordsTotalWords, setKeywordsTotalWords] = useState(null); // Новое состояние для общего количества слов
  const [analysisMenuOpen, setAnalysisMenuOpen] = useState(true);
  const [showCheckboxes, setShowCheckboxes] = useState(true);


  // Функция для обработки ошибок авторизации
  const handleAuthError = (error) => {
    if (error.message && (error.message.includes('401') || error.message.includes('Unauthorized'))) {
      alert('Сессия истекла. Пожалуйста, войдите снова.');
      logout();
      return true;
    }
    return false;
  };

  // Обертка для fetch с обработкой ошибок авторизации
  const fetchWithAuth = async (url, options = {}) => {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          'Authorization': `Bearer ${token}`,
        },
      });

      // Проверяем статус ответа
      if (response.status === 401 || response.status === 500) {
        // Пытаемся прочитать тело ответа
        try {
          const data = await response.json();
          if (data.detail && (data.detail.includes('expired') || data.detail.includes('Unauthorized'))) {
            alert('Сессия истекла. Пожалуйста, войдите снова.');
            logout();
            throw new Error('Session expired');
          }
        } catch (e) {
          // Если не удалось прочитать JSON, проверяем текст
          const text = await response.text();
          if (text.includes('expired') || text.includes('JWTDecodeError')) {
            alert('Сессия истекла. Пожалуйста, войдите снова.');
            logout();
            throw new Error('Session expired');
          }
        }
      }

      return response;
    } catch (error) {
      // Если это наша ошибка истечения сессии, пробрасываем её
      if (error.message === 'Session expired') {
        throw error;
      }
      // Для других ошибок тоже проверяем
      if (error.message && error.message.includes('401')) {
        alert('Сессия истекла. Пожалуйста, войдите снова.');
        logout();
        throw new Error('Session expired');
      }
      throw error;
    }
  };

  const checkAuth = async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/protected`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        logout();
      }
    } catch (err) {
      logout();
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API_BASE}/auth/logout`);
    } catch (err) {
      console.error('Logout error:', err);
    }

    localStorage.removeItem('token');
    setToken(null);
    // Сбрасываем все состояния
    setResults(null);
    setCompetitorAnalysis(null);
    setSelectedCompetitors([]);
    setLsiResults(null);
    setKeywordsData(null);
    setMySiteAnalysis(null);
    setKeywordsTotalWords(null);
  };

  const handleLogin = (newToken) => {
    setToken(newToken);
  };

  // Обработка выбора конкурентов
  const toggleCompetitorSelection = (url) => {
    setSelectedCompetitors(prev =>
      prev.includes(url)
        ? prev.filter(u => u !== url)
        : [...prev, url]
    );
  };

  const selectAllCompetitors = () => {
    if (!results) return;

    if (selectedCompetitors.length === results.length) {
      setSelectedCompetitors([]);
    } else {
      setSelectedCompetitors(results.map(r => r.url));
    }
  };

  // Анализ конкурентов - показываем таблицу сравнения
  const handleCompetitorAnalysis = () => {
    if (selectedCompetitors.length === 0) {
      alert('Выберите хотя бы одного конкурента для анализа');
      return;
    }

    if (!mySiteAnalysis) {
      alert('Сначала выполните анализ - нажмите "Получить ТОП"');
      return;
    }

    console.log('✅ Показываем анализ для выбранных конкурентов:', selectedCompetitors.length);
    console.log('✅ Данные нашего сайта:', mySiteAnalysis);
  };

  // Функция для LSI анализа
  // Функция для LSI анализа (замените существующую функцию handleGoToLSI)
    const handleGoToLSI = async () => {
      if (selectedCompetitors.length === 0) {
        alert('Выберите хотя бы одного конкурента для анализа');
        return;
      }

      if (!mySiteAnalysis) {
        alert('Данные нашего сайта недоступны');
        return;
      }

      setLsiLoading(true);
      setLsiProgress(0);
      setLsiProgressText('🚀 Подготовка к LSI анализу...');

      try {
        // Параметры для запросов с добавлением main_query и additional_queries
        const requests = [
          {
            competitor_urls: selectedCompetitors,
            my_url: analysisData.page_url,
            n: 1,
            top_k: 100,
            exact_phrases: true,
            median_mode: analysisData.median_mode,
            main_query: analysisData.main_query,
            additional_queries: analysisData.additional_queries
          },
          {
            competitor_urls: selectedCompetitors,
            my_url: analysisData.page_url,
            n: 2,
            top_k: 100,
            exact_phrases: true,
            median_mode: analysisData.median_mode,
            main_query: analysisData.main_query,
            additional_queries: analysisData.additional_queries
          },
          {
            competitor_urls: selectedCompetitors,
            my_url: analysisData.page_url,
            n: 3,
            top_k: 100,
            exact_phrases: true,
            median_mode: analysisData.median_mode,
            main_query: analysisData.main_query,
            additional_queries: analysisData.additional_queries
          }
        ];

        console.log('🚀 Отправляем данные на LSI анализ с исключением слов из запросов');

        setLsiProgress(15);
        setLsiProgressText(`📝 Анализ униграмм у ${selectedCompetitors.length} конкурентов...`);

        // Добавляем минимальную задержку для отображения прогресса
        await new Promise(resolve => setTimeout(resolve, 300));

        setLsiProgress(20);
        setLsiProgressText(`📝 Анализ униграмм у ${selectedCompetitors.length} конкурентов...`);

        const responses = await Promise.all(
          requests.map((requestData, index) => {
            // Обновляем прогресс для каждого типа n-грамм
            if (index === 1) {
              setTimeout(() => {
                setLsiProgress(40);
                setLsiProgressText(`📝📝 Анализ биграмм у ${selectedCompetitors.length} конкурентов...`);
              }, 500);
            } else if (index === 2) {
              setTimeout(() => {
                setLsiProgress(60);
                setLsiProgressText(`📝📝📝 Анализ триграмм у ${selectedCompetitors.length} конкурентов...`);
              }, 1000);
            }

            return fetchWithAuth(`${API_BASE}/analyzer/ngrams/compare`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(requestData),
            });
          })
        );

        setLsiProgress(80);
        setLsiProgressText('🔧 Обработка результатов и фильтрация...');

        const results = await Promise.all(responses.map(response => response.json()));

        if (responses.every(response => response.ok)) {
          setLsiProgress(90);
          setLsiProgressText('📊 Группировка и сортировка результатов...');

          const lsiData = {
            unigrams: results[0].ngrams || [],
            bigrams: results[1].ngrams || [],
            trigrams: results[2].ngrams || []
          };

          console.log('✅ Получены результаты LSI:', lsiData);
          console.log(`Отфильтровано: униграммы ${results[0].filtered_count}, биграммы ${results[1].filtered_count}, триграммы ${results[2].filtered_count}`);
          console.log(`Исключено слов из запросов: униграммы ${results[0].query_words_filtered || 0}, биграммы ${results[1].query_words_filtered || 0}, триграммы ${results[2].query_words_filtered || 0}`);

          setLsiProgress(100);
          setLsiProgressText('✅ LSI анализ завершен!');

          setLsiResults(lsiData);

          // Скрываем прогресс-бар через 2 секунды
          setTimeout(() => {
            setLsiProgress(0);
            setLsiProgressText('');
          }, 2000);
        } else {
          const errorResponse = responses.find(response => !response.ok);
          const errorData = results[responses.indexOf(errorResponse)];
          alert('Ошибка LSI анализа: ' + (errorData.error || errorData.detail || 'Неизвестная ошибка'));
          setLsiProgress(0);
          setLsiProgressText('');
        }
      } catch (err) {
        console.error('Ошибка LSI анализа:', err);
        if (err.message === 'Session expired') {
          // Уже обработано в fetchWithAuth
        } else {
          alert('Ошибка соединения при LSI анализе');
        }
        setLsiProgress(0);
        setLsiProgressText('');
      } finally {
        setLsiLoading(false);
      }
    };

// Функция для анализа ключевых слов по тегам - ИСПРАВЛЕННАЯ
const handleKeywordsAnalysis = async () => {
  if (selectedCompetitors.length === 0) {
    alert('Выберите хотя бы одного конкурента для анализа');
    return;
  }

  if (!mySiteAnalysis) {
    alert('Данные нашего сайта недоступны');
    return;
  }

  setKeywordsLoading(true);
  setKeywordsProgress(0);
  setKeywordsProgressText('🚀 Подготовка к анализу ключевых слов...');

  try {
    setKeywordsProgress(20);
    setKeywordsProgressText(`🔍 Генерация фраз для анализа...`);

    const requestData = {
      competitor_urls: selectedCompetitors,
      my_url: analysisData.page_url,
      main_query: analysisData.main_query,
      additional_queries: analysisData.additional_queries
    };

    console.log('🚀 Запрос полного анализа ключевых слов');

    setKeywordsProgress(40);
    setKeywordsProgressText('🏷️ Анализ всех типов фраз по тегам...');

    const response = await fetchWithAuth(`${API_BASE}/analyzer/keywords/analyze-full`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    });

    setKeywordsProgress(60);
    setKeywordsProgressText('📄 Обработка результатов анализа...');

    const data = await response.json();

    if (response.ok) {
      setKeywordsProgress(80);
      setKeywordsProgressText('📊 Формирование таблицы результатов...');

      console.log('✅ Получена таблица анализа:', data.table);

      // Если есть данные об общем количестве слов, сохраняем их
      if (data.total_words) {
        console.log('✅ Получены данные об общем количестве слов:', data.total_words);
        setKeywordsTotalWords(data.total_words);
      }

      setKeywordsProgress(100);
      setKeywordsProgressText('✅ Анализ завершен!');

      setKeywordsData(data.table);

      // Скрываем прогресс-бар через 2 секунды
      setTimeout(() => {
        setKeywordsProgress(0);
        setKeywordsProgressText('');
      }, 2000);
    } else {
      alert('Ошибка анализа ключевых слов: ' + (data.error || data.detail || 'Неизвестная ошибка'));
      setKeywordsProgress(0);
      setKeywordsProgressText('');
    }
  } catch (err) {
    console.error('Ошибка анализа ключевых слов:', err);
    if (err.message === 'Session expired') {
      // Уже обработано в fetchWithAuth
    } else {
      alert('Ошибка соединения при анализе ключевых слов');
    }
    setKeywordsProgress(0);
    setKeywordsProgressText('');
  } finally {
    setKeywordsLoading(false);
  }
};

  // Добавление дополнительного URL
  const handleAddUrl = async () => {
    if (!additionalUrl.trim()) {
      alert('Введите URL для добавления');
      return;
    }

    try {
      new URL(additionalUrl);
    } catch (e) {
      alert('Введите корректный URL (например: https://example.com)');
      return;
    }

    if (results && results.some(r => r.url === additionalUrl)) {
      alert('Этот URL уже есть в списке');
      return;
    }

    setAddingUrl(true);
    try {
      console.log('Анализируем дополнительный URL:', additionalUrl);

      const response = await fetch(`${API_BASE}/analyzer/analyze-single-page?url=${encodeURIComponent(additionalUrl)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Результат анализа дополнительного URL:', data);

        if (!data.error) {
          const newResult = {
            url: additionalUrl,
            title: `Дополнительный URL`,
            ...data
          };

          setResults(prev => prev ? [...prev, newResult] : [newResult]);
          setCompetitorAnalysis(prev => prev ? [...prev, newResult] : [newResult]);
          setAdditionalUrl('');

          console.log('✅ Дополнительный URL добавлен:', newResult);
          alert('URL успешно добавлен в таблицу!');
        } else {
          console.error('Ошибка анализа URL:', data.error);
          alert('Ошибка анализа URL: ' + data.error);
        }
      } else {
        console.error('Ошибка запроса:', response.status);
        alert('Не удалось проанализировать URL. Попробуйте еще раз.');
      }
    } catch (err) {
      console.error('Ошибка добавления URL:', err);
      alert('Ошибка соединения при анализе URL');
    } finally {
      setAddingUrl(false);
    }
  };

  // Обработчики для анализа
  const handleAnalysisSubmit = async () => {
    if (!analysisData.main_query.trim()) {
      alert('Введите основной запрос');
      return;
    }

    setLoading(true);
    setAnalysisProgress(0);
    setAnalysisProgressText('🚀 Инициализация анализа...');

    try {
      const cleanData = {
        ...analysisData,
        additional_queries: analysisData.additional_queries.filter(q => q.trim() !== ''),
        excluded_words: analysisData.excluded_words.filter(w => w.trim() !== '')
      };

      console.log('Отправляем данные на анализ:', cleanData);

      setAnalysisProgress(10);
      setAnalysisProgressText(
        analysisData.parse_saved_copies
          ? '🔍 Поиск конкурентов в поисковой выдаче (с сохраненными копиями)...'
          : '🔍 Поиск конкурентов в поисковой выдаче...'
      );

      // Плавное увеличение прогресса
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev < 25) return prev + 1;
          return prev;
        });
      }, 100);

      const response = await fetchWithAuth(`${API_BASE}/analyzer/analyze-a-tags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cleanData),
      });

      clearInterval(progressInterval);

      setAnalysisProgress(30);
      const pageUrl = analysisData.page_url.replace('https://', '').replace('http://', '').substring(0, 30);
      setAnalysisProgressText(
        `Анализ вашей страницы: ${pageUrl}...${analysisData.parse_saved_copies ? ' (с использованием сохраненных копий)' : ''}`
      );

      console.log('Статус ответа:', response.status);

      const data = await response.json();
      console.log('Полученные данные:', data);

      if (response.ok) {
        setAnalysisProgress(50);
        setAnalysisProgressText(`Анализ страниц конкурентов (0 из ${data.competitors?.length || 0})...`);

        // Симулируем прогресс анализа конкурентов
        if (data.competitors && data.competitors.length > 0) {
          const progressStep = 30 / data.competitors.length;
          for (let i = 0; i < data.competitors.length; i++) {
            setTimeout(() => {
              setAnalysisProgress(50 + (i + 1) * progressStep);
              const progressText = `Анализ страниц конкурентов (${i + 1} из ${data.competitors.length})...`;
              setAnalysisProgressText(
                analysisData.parse_saved_copies
                  ? `${progressText} 📋 Приоритет сохраненным копиям`
                  : progressText
              );
            }, i * 100);
          }
        }

        console.log('✅ Анализ завершен:', data.summary);

        if (data.my_page && data.my_page.status === 'success' && data.my_page.parsed_data) {
          setMySiteAnalysis(data.my_page.parsed_data);
          console.log('✅ Данные нашего сайта:', data.my_page.parsed_data);
        } else {
          console.warn('⚠️ Не удалось получить данные нашего сайта:', data.my_page);
          setMySiteAnalysis(null);
        }

        setAnalysisProgress(70);
        setAnalysisProgressText('Обработка результатов...');

        const competitorResults = data.competitors
          .filter(comp => comp.status === 'success' && comp.parsed_data)
          .map(comp => ({
            url: comp.url,
            title: `Позиция ${comp.position}`,
            parsed_from: comp.parsed_from,
            fallback_used: comp.fallback_used,
            ...comp.parsed_data
          }));

        console.log('✅ Данные конкурентов:', competitorResults);

        let filteredResults = competitorResults;
        let filterCount = 0;

        if (analysisData.filter_unwanted_domains) {
          setAnalysisProgress(85);
          setAnalysisProgressText('Фильтрация нежелательных доменов...');

          const originalCount = competitorResults.length;
          filteredResults = competitorResults.filter(result => !isUnwantedDomain(result.url));
          filterCount = originalCount - filteredResults.length;
          console.log('Исходных конкурентов:', originalCount);
          console.log('После фильтрации нежелательных доменов:', filteredResults.length);
          console.log('Отфильтровано:', filterCount);
        }

        setAnalysisProgress(95);
        setAnalysisProgressText('Подготовка результатов...');

        setResults(filteredResults);
        setFilteredCount(filterCount);
        setCompetitorAnalysis(filteredResults);
        setSelectedCompetitors([]);
        setAdditionalUrl('');

        console.log('✅ Установлены результаты:', filteredResults);

        setAnalysisProgress(100);
        setAnalysisProgressText('Анализ завершен успешно!');

        // Скрываем прогресс-бар через 2 секунды
        setTimeout(() => {
          setAnalysisProgress(0);
          setAnalysisProgressText('');
        }, 2000);
      } else {
        alert('Ошибка: ' + data.detail);
        setAnalysisProgress(0);
        setAnalysisProgressText('');
      }
    } catch (err) {
      console.error('Ошибка запроса:', err);
      if (err.message === 'Session expired') {
        // Уже обработано в fetchWithAuth
      } else {
        alert('Ошибка соединения: ' + err.message);
      }
      setAnalysisProgress(0);
      setAnalysisProgressText('');
    } finally {
      setLoading(false);
    }
  };

  const addAdditionalQuery = () => {
    setAnalysisData(prev => ({
      ...prev,
      additional_queries: [...prev.additional_queries, '']
    }));
  };

  const updateAdditionalQuery = (index, value) => {
    setAnalysisData(prev => ({
      ...prev,
      additional_queries: prev.additional_queries.map((q, i) => i === index ? value : q)
    }));
  };

  const addExcludedWord = () => {
    setAnalysisData(prev => ({
      ...prev,
      excluded_words: [...prev.excluded_words, '']
    }));
  };

  const updateExcludedWord = (index, value) => {
    setAnalysisData(prev => ({
      ...prev,
      excluded_words: prev.excluded_words.map((w, i) => i === index ? value : w)
    }));
  };

  if (!token) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`bg-white shadow-lg transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-64'}`}>
        <div className="p-4">
          <div className="flex items-center justify-between">
            {!sidebarCollapsed && (
            <div className="flex h-[59px] w-12 items-center justify-center">
              <div className="relative h-8 w-10">
                <svg
                  width="38"
                  height="32"
                  viewBox="0 0 38 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-[38px] fill-[#B50102]"
                >
                  <path
                    d="M1.84994 31.7601C1.10337 31.7601 0.496351 31.5854 0.0149194 31.2359V30.4041C0.210283 30.5789 0.47542 30.7257 0.803352 30.8515C1.13826 30.9773 1.47317 31.0402 1.80808 31.0402C2.44999 31.0402 2.9384 30.7676 2.9384 30.3133C2.9384 30.1175 2.84072 29.9638 2.7221 29.8589C2.66628 29.81 2.58256 29.7611 2.47092 29.7121C2.24765 29.6073 2.11508 29.5723 1.8011 29.4815L1.70342 29.4535C1.43131 29.3766 1.21501 29.3067 1.06849 29.2508C0.921965 29.1949 0.761488 29.111 0.580079 29.0061C0.224238 28.7825 0.0777149 28.4679 0.0777149 28.0206C0.0777149 27.2098 0.754511 26.6855 1.84994 26.6855C2.43603 26.6855 2.95933 26.8183 3.41285 27.0909V27.8598C2.91747 27.5593 2.40115 27.4055 1.8639 27.4055C1.19408 27.4055 0.866147 27.6641 0.866147 28.0276C0.866147 28.2373 0.984761 28.3491 1.15222 28.4679C1.24292 28.5239 1.46619 28.5938 1.58481 28.6427L2.14299 28.8034C2.51278 28.9153 2.72908 28.9992 3.03608 29.1669C3.46867 29.3976 3.69892 29.7471 3.72683 30.2993C3.72683 30.7536 3.54542 31.1101 3.18958 31.3687C2.83374 31.6273 2.38719 31.7601 1.84994 31.7601Z"
                    fill="#B50102"
                  />
                  <path
                    d="M8.26822 31.6693H4.70283V26.7764H8.17751V27.4824H5.47033V28.7056H7.67515V29.4116H5.47033V30.9633H8.26822V31.6693Z"
                    fill="#B50102"
                  />
                  <path
                    d="M10.1729 30.5229C10.5008 30.8654 10.9055 31.0402 11.3869 31.0402C11.8683 31.0402 12.273 30.8654 12.6009 30.5229C12.9289 30.1735 13.0963 29.7401 13.0963 29.2228C13.0963 28.7056 12.9289 28.2722 12.6009 27.9297C12.273 27.5802 11.8683 27.4055 11.3869 27.4055C10.9055 27.4055 10.5008 27.5802 10.1729 27.9297C9.84492 28.2722 9.68444 28.7056 9.68444 29.2228C9.68444 29.7401 9.84492 30.1735 10.1729 30.5229ZM13.1731 31.0332C12.6986 31.5155 12.1056 31.7601 11.3869 31.7601C10.6682 31.7601 10.0752 31.5155 9.60071 31.0332C9.13324 30.5439 8.89601 29.9428 8.89601 29.2228C8.89601 28.5029 9.13324 27.9018 9.60071 27.4195C10.0752 26.9302 10.6682 26.6855 11.3869 26.6855C12.1056 26.6855 12.6986 26.9302 13.1731 27.4195C13.6475 27.9018 13.8848 28.5029 13.8848 29.2228C13.8848 29.9428 13.6475 30.5439 13.1731 31.0332Z"
                    fill="#B50102"
                  />
                  <path
                    d="M19.1012 31.7601C18.3825 31.7601 17.7755 31.5225 17.2871 31.0472C16.8057 30.5649 16.5615 29.9568 16.5615 29.2228C16.5615 28.4889 16.8057 27.8808 17.2941 27.4055C17.7825 26.9232 18.3965 26.6855 19.1291 26.6855C19.7222 26.6855 20.2245 26.8253 20.6362 27.1049V27.8668C20.1897 27.5593 19.7012 27.4055 19.178 27.4055C18.6477 27.4055 18.2081 27.5732 17.8662 27.9157C17.5243 28.2582 17.3499 28.6916 17.3499 29.2298C17.3499 29.768 17.5174 30.2084 17.8523 30.5439C18.1942 30.8724 18.6058 31.0402 19.1012 31.0402C19.5966 31.0402 19.9943 30.9004 20.2804 30.6278V28.8454H21.0479V30.9423C20.6502 31.4176 19.9175 31.7601 19.1012 31.7601Z"
                    fill="#B50102"
                  />
                  <path
                    d="M22.0764 29.6003V26.7764H22.8439V29.6282C22.8439 30.5439 23.3463 31.0402 24.1208 31.0402C24.8952 31.0402 25.4046 30.5439 25.4046 29.6282V26.7764H26.1721V29.6003C26.1721 30.2853 25.9837 30.8165 25.5999 31.194C25.2162 31.5714 24.7278 31.7601 24.1208 31.7601C23.5137 31.7601 23.0253 31.5714 22.6416 31.201C22.2648 30.8235 22.0764 30.2923 22.0764 29.6003Z"
                    fill="#B50102"
                  />
                  <path
                    d="M28.12 31.6693H27.3525V26.7764H28.12V31.6693Z"
                    fill="#B50102"
                  />
                  <path
                    d="M32.7454 31.6693H29.3754V26.7764H30.1499V30.9633H32.7454V31.6693Z"
                    fill="#B50102"
                  />
                  <path
                    d="M35.2824 31.6693H33.559V26.7764H35.2824C36.0709 26.7764 36.7058 27.0071 37.2012 27.4614C37.6966 27.9157 37.9478 28.5029 37.9478 29.2228C37.9478 29.9428 37.6966 30.5369 37.2012 30.9913C36.7058 31.4456 36.0709 31.6693 35.2824 31.6693ZM34.3265 27.4824V30.9633H35.2127C35.8197 30.9633 36.3011 30.8095 36.643 30.495C36.9849 30.1804 37.1593 29.7611 37.1593 29.2228C37.1593 28.6846 36.9849 28.2652 36.643 27.9507C36.3011 27.6361 35.8197 27.4824 35.2127 27.4824H34.3265Z"
                    fill="#B50102"
                  />
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M-0.00454712 2.55225C-0.00454712 1.28031 1.02656 0.249207 2.2985 0.249207H16.1168C17.3887 0.249207 18.4198 1.28031 18.4198 2.55225C18.4198 3.82419 17.3887 4.8553 16.1168 4.8553H2.2985C1.02656 4.8553 -0.00454712 3.82419 -0.00454712 2.55225ZM19.5645 2.55225C19.5645 1.28031 20.5956 0.249207 21.8675 0.249207H35.6858C36.9577 0.249207 37.9888 1.28031 37.9888 2.55225C37.9888 3.82419 36.9577 4.8553 35.6858 4.8553H21.8675C20.5956 4.8553 19.5645 3.82419 19.5645 2.55225ZM-0.00454712 11.7644C-0.00454712 10.4925 1.02656 9.46138 2.2985 9.46138H11.5107C15.3265 9.46138 18.4198 12.5547 18.4198 16.3705C18.4198 20.1863 15.3265 23.2797 11.5107 23.2797H2.2985C1.02656 23.2797 -0.00454712 22.2485 -0.00454712 20.9766C-0.00454712 19.7047 1.02656 18.6736 2.2985 18.6736H11.5107C12.7826 18.6736 13.8137 17.6425 13.8137 16.3705C13.8137 15.0986 12.7826 14.0675 11.5107 14.0675H2.2985C1.02656 14.0675 -0.00454712 13.0364 -0.00454712 11.7644ZM26.4736 11.7644C26.4736 10.4925 27.5047 9.46138 28.7767 9.46138H35.4587C36.8561 9.46138 37.9888 10.5942 37.9888 11.9915V16.3705C37.9888 20.1863 34.8955 23.2797 31.0797 23.2797H21.8675C20.5956 23.2797 19.5645 22.2485 19.5645 20.9766C19.5645 19.7047 20.5956 18.6736 21.8675 18.6736H31.0797C32.3516 18.6736 33.3827 17.6425 33.3827 16.3705V14.0675H28.7767C27.5047 14.0675 26.4736 13.0364 26.4736 11.7644Z"
                    fill="#B50102"
                  />
                </svg>
              </div>
            </div>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-gray-500 hover:text-gray-700"
            >
              ☰
            </button>
          </div>
        </div>
        <nav className="mt-8">
          <div className="px-4">
            {!sidebarCollapsed && <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Сервисы</h3>}

            {/* Инструменты анализа с выпадающим списком */}
            <div className="mb-1">
              <button
                onClick={() => setAnalysisMenuOpen(!analysisMenuOpen)}
                className="w-full flex items-center justify-between px-2 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md"
              >
                <div className="flex items-center">
                  <Search className="w-4 h-4 mr-3" />
                  {!sidebarCollapsed && 'Инструменты анализа'}
                </div>
                {!sidebarCollapsed && (
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${analysisMenuOpen ? 'rotate-180' : ''}`}
                  />
                )}
              </button>

              {/* Подменю */}
              {!sidebarCollapsed && analysisMenuOpen && (
                <div className="ml-4 mt-1">
                  <button
                    onClick={() => setActiveTab('text-analysis')}
                    className={`w-full flex items-center px-2 py-2 text-sm rounded-md mb-1 ${
                      activeTab === 'text-analysis'
                        ? 'bg-red-50 text-red-700 border-r-2 border-red-600'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className="mr-3">📝</span>
                    Текстовый анализ
                  </button>

                  <button
                    onClick={() => setActiveTab('link-analysis')}
                    className={`w-full flex items-center px-2 py-2 text-sm rounded-md mb-1 ${
                      activeTab === 'link-analysis'
                        ? 'bg-red-50 text-red-700 border-r-2 border-red-600'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className="mr-3">🔗</span>
                    Анализ ссылок
                  </button>

                  <button
                      onClick={() => setActiveTab('semantix')}
                      className={`w-full flex items-center px-2 py-2 text-sm rounded-md mb-1 ${
                          activeTab === 'semantix'
                              ? 'bg-red-50 text-red-700 border-r-2 border-red-600'
                              : 'text-gray-600 hover:bg-gray-50'
                      }`}
                  >
                    <span className="mr-3"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="11" cy="11" r="7" stroke="black" stroke-width="2"/>
                      <line x1="16.6569" y1="16.6569" x2="21" y2="21" stroke="black" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    </span>
                    Семантикс
                  </button>
                </div>
              )}
            </div>

            <button
              className="w-full flex items-center px-2 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md mb-1"
            >
              <div className="sidebar-icon">
                <FileText className="w-4 h-4 mr-3" />
              </div>
              {!sidebarCollapsed && 'Документация'}
            </button>

            <button
              className="w-full flex items-center px-2 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md mb-1"
            >
              <div className="sidebar-icon">
                <User className="w-4 h-4 mr-3" />
              </div>
              {!sidebarCollapsed && 'Личный кабинет'}
            </button>

            <button
              className="w-full flex items-center px-2 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md mb-1"
            >
              <div className="sidebar-icon">
                <BarChart3 className="w-4 h-4 mr-3" />
              </div>
              {!sidebarCollapsed && 'SEO-гильдия'}
            </button>
          </div>

          <div className="px-4 mt-8">
            <button
              onClick={logout}
              className="w-full flex items-center px-2 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md"
            >
            <div className="sidebar-icon">
              <LogOut className="w-4 h-4 mr-3" />
            </div>
              {!sidebarCollapsed && 'Выход'}
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <header className="bg-white shadow-sm p-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Инструменты анализа</h1>
            <p className="text-gray-600 text-sm">В данном разделе вы можете проверить качество оптимизации страницы</p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500">КОЛИЧЕСТВО КРЕДИТОВ: 1,800</span>
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span className="text-sm">Mikhaylov D.</span>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Tabs */}
          <div className="bg-white rounded-lg shadow-sm mb-6">
            <div className="p-6">
     {activeTab === 'text-analysis' && (
                <div className="space-y-6">
                  {/* Checkboxes */}
                  {!showCheckboxes && (
                  <div hidden className="flex space-x-6">
                    <label className="flex items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={analysisData.check_ai}
                          onChange={(e) => setAnalysisData(prev => ({...prev, check_ai: e.target.checked}))}
                          className="sr-only"
                          id="check-ai"
                        />
                        <label
                          htmlFor="check-ai"
                          className={`w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center mr-2 ${
                            analysisData.check_ai
                              ? 'bg-red-600 border-red-600'
                              : 'bg-white border-gray-300 hover:border-red-400'
                          }`}
                        >
                          {analysisData.check_ai && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </label>
                      </div>
                      Проверка на ИИ
                    </label>
                    <label className="flex items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={analysisData.check_spelling}
                          onChange={(e) => setAnalysisData(prev => ({...prev, check_spelling: e.target.checked}))}
                          className="sr-only"
                          id="check-spelling"
                        />
                        <label
                          htmlFor="check-spelling"
                          className={`w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center mr-2 ${
                            analysisData.check_spelling
                              ? 'bg-red-600 border-red-600'
                              : 'bg-white border-gray-300 hover:border-red-400'
                          }`}
                        >
                          {analysisData.check_spelling && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </label>
                      </div>
                      Проверка на орфографию
                    </label>
                    <label className="flex items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={analysisData.check_uniqueness}
                          onChange={(e) => setAnalysisData(prev => ({...prev, check_uniqueness: e.target.checked}))}
                          className="sr-only"
                          id="check-uniqueness"
                        />
                        <label
                          htmlFor="check-uniqueness"
                          className={`w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center mr-2 ${
                            analysisData.check_uniqueness
                              ? 'bg-red-600 border-red-600'
                              : 'bg-white border-gray-300 hover:border-red-400'
                          }`}
                        >
                          {analysisData.check_uniqueness && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </label>
                      </div>
                      Проверка уникальности
                    </label>
                  </div>
                  )}
                  {/* URL and Query */}
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Адрес страницы</label>
                      <input
                        type="url"
                        value={analysisData.page_url}
                        onChange={(e) => setAnalysisData(prev => ({...prev, page_url: e.target.value}))}
                        placeholder="https://sitenaproverty.com"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Основной запрос</label>
                      <input
                        type="text"
                        value={analysisData.main_query}
                        onChange={(e) => setAnalysisData(prev => ({...prev, main_query: e.target.value}))}
                        placeholder="Продвижение сайта"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                  </div>

                  {/* Additional Queries */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Дополнительные запросы (до 5 шт)
                    </label>
                    {analysisData.additional_queries.length === 0 ? (
                      <div className="mb-2 text-gray-500 text-sm">Дополнительные запросы не добавлены</div>
                    ) : (
                      analysisData.additional_queries.map((query, index) => (
                        <input
                          key={index}
                          type="text"
                          value={query}
                          onChange={(e) => updateAdditionalQuery(index, e.target.value)}
                          placeholder="Введите значение"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 mb-2"
                        />
                      ))
                    )}
                    {analysisData.additional_queries.length < 5 && (
                      <button
                        onClick={addAdditionalQuery}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        + Добавить запрос
                      </button>
                    )}
                  </div>

                  {/* Settings */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium mb-4">Настройки парсинга</h3>

                    <label className="flex items-center mb-4">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={analysisData.parse_saved_copies}
                          onChange={(e) => setAnalysisData(prev => ({...prev, parse_saved_copies: e.target.checked}))}
                          className="sr-only"
                          id="parse-saved-copies"
                        />
                        <label
                          htmlFor="parse-saved-copies"
                          className={`w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center mr-2 ${
                            analysisData.parse_saved_copies
                              ? 'bg-red-600 border-red-600'
                              : 'bg-white border-gray-300 hover:border-red-400'
                          }`}
                        >
                          {analysisData.parse_saved_copies && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </label>
                      </div>
                      Парсить сохраненные копии
                    </label>

                    <label className="flex items-center mb-4">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={analysisData.filter_unwanted_domains}
                          onChange={(e) => setAnalysisData(prev => ({...prev, filter_unwanted_domains: e.target.checked}))}
                          className="sr-only"
                          id="filter-unwanted-domains"
                        />
                        <label
                          htmlFor="filter-unwanted-domains"
                          className={`w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center mr-2 ${
                            analysisData.filter_unwanted_domains
                              ? 'bg-red-600 border-red-600'
                              : 'bg-white border-gray-300 hover:border-red-400'
                          }`}
                        >
                          {analysisData.filter_unwanted_domains && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </label>
                      </div>
                      Исключать площадки (Avito, Яндекс.Услуги, справочники)
                    </label>

                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div>
                       <SearchableSelect
                          options={search_engines}
                          value={analysisData.search_engine}
                          onChange={(value) =>  setAnalysisData(prev => ({...prev, search_engine: value}))}
                          label="Поисковая система"
                          placeholder="Выберите..."
                        />
                      </div>
                      <div>
                        <SearchableSelect
                          options={regions}
                          value={analysisData.region}
                          onChange={(value) => setAnalysisData(prev => ({...prev, region: value}))}
                          label="Регион"
                          placeholder="Выберите или найдите регион..."
                        />
                      </div>
                      <div>
                        <SearchableSelect
                          options={tops}
                          value={analysisData.top_size}
                          onChange={(value) =>  setAnalysisData(prev => ({...prev, top_size: value}))}
                          label="Размер топа"
                          placeholder="Выберите..."
                        />
                      </div>
                    </div>

                    {/* Excluded Words */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Не учитывать слова</label>
                      {analysisData.excluded_words.length === 0 ? (
                        <div className="mb-2 text-gray-500 text-sm">Исключаемые слова не добавлены</div>
                      ) : (
                        <div className="flex flex-wrap gap-2 mb-2">
                          {analysisData.excluded_words.map((word, index) => (
                            <input
                              key={index}
                              type="text"
                              value={word}
                              onChange={(e) => updateExcludedWord(index, e.target.value)}
                              placeholder={`Слово${index + 1}`}
                              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                            />
                          ))}
                        </div>
                      )}
                      <button
                        onClick={addExcludedWord}
                        className="text-red-600 hover:text-red-700 text-sm mr-4"
                      >
                        + Добавить слово
                      </button>
                      <button
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Загрузить файл
                      </button>
                    </div>

                    {/* Auto-update removed */}

                    <label className="flex items-center mb-4">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={analysisData.median_mode}
                          onChange={(e) => setAnalysisData(prev => ({...prev, median_mode: e.target.checked}))}
                          className="sr-only"
                          id="median-mode"
                        />
                        <label
                          htmlFor="median-mode"
                          className={`w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center mr-2 ${
                            analysisData.median_mode
                              ? 'bg-red-600 border-red-600'
                              : 'bg-white border-gray-300 hover:border-red-400'
                          }`}
                        >
                          {analysisData.median_mode && (
                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </label>
                      </div>
                      Считать по усеченному среднему
                    </label>
                  </div>

                  <button
                    onClick={handleAnalysisSubmit}
                    disabled={loading || analysisProgress > 0}
                    className="bg-red-600 text-white px-6 py-3 rounded-md hover:bg-red-700 disabled:opacity-50 font-medium relative flex items-center"
                  >
                    {loading || analysisProgress > 0 ? (
                      <>
                        <span className="inline-block animate-spin mr-2">⏳</span>
                        Обработка...
                      </>
                    ) : (
                      <>
                        Получить ТОП
                        {analysisData.parse_saved_copies && (
                          <span className="ml-2 text-xs opacity-80">(с копиями)</span>
                        )}
                      </>
                    )}
                  </button>

                  {/* Progress Bar для анализа */}
                  {analysisProgress > 0 && (
                    <ProgressBar
                      progress={analysisProgress}
                      text={
                        <div className="flex items-center">
                          <span>Анализ страниц</span>
                          {analysisData.parse_saved_copies && (
                            <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                              📋 Сохраненные копии
                            </span>
                          )}
                        </div>
                      }
                      subText={analysisProgressText}
                    />
                  )}

                  {/* Results Table - показываем сразу после получения данных */}
                  {results !== null && (
                    <div className="mt-8 bg-white rounded-lg border">
                      <div className="p-4 border-b bg-gray-50">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium">Сайты-конкуренты</h3>
                          <div className="text-sm text-gray-600">
                            {mySiteAnalysis ? (results ? results.length + 1 : 1) : (results ? results.length : 0)}
                            {((results ? results.length : 0) === 0 && !mySiteAnalysis) ? ' результат' :
                             ((results ? results.length : 0) + (mySiteAnalysis ? 1 : 0)) < 5 ? ' результата' : ' результатов'}
                            {filteredCount > 0 && (
                              <span className="ml-2 text-orange-600">
                                (отфильтровано площадок: {filteredCount})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="p-4">
                        {(!results || results.length === 0) && !mySiteAnalysis ? (
                          <div className="text-center py-8 text-gray-500">
                            <p className="text-lg mb-2">Результаты не найдены</p>
                            <p className="text-sm">Попробуйте изменить параметры поиска</p>
                          </div>
                        ) : (
                          <>
                            <div className="mb-4 flex justify-between items-center">
                              <button
                                onClick={selectAllCompetitors}
                                className="text-sm text-blue-600 hover:text-blue-800"
                              >
                                {results && selectedCompetitors.length === results.length ? 'Снять все' : 'Выбрать все'}
                              </button>
                              {analysisData.parse_saved_copies && results && results.some(r => r.parsed_from === 'saved_copy') && (
                                <div className="text-sm text-gray-600 flex items-center">
                                  <span className="mr-2">📋 - из сохраненной копии</span>
                                  <span>↩️ - использован резервный URL</span>
                                </div>
                              )}
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full">
                                <thead>
                                  <tr className="border-b bg-gray-800 text-white">
                                    <th className="text-left py-3 px-4 font-medium w-12">
                                      <div className="relative">
                                        <input
                                          type="checkbox"
                                          checked={results && results.length > 0 && selectedCompetitors.length === results.length}
                                          onChange={selectAllCompetitors}
                                          className="sr-only"
                                          id="select-all"
                                        />
                                        <label
                                          htmlFor="select-all"
                                          className={`w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center ${
                                            results && results.length > 0 && selectedCompetitors.length === results.length
                                              ? 'bg-red-600 border-red-600'
                                              : 'bg-white border-gray-300 hover:border-red-400'
                                          }`}
                                        >
                                          {results && results.length > 0 && selectedCompetitors.length === results.length && (
                                            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                          )}
                                        </label>
                                      </div>
                                    </th>
                                    <th className="text-left py-3 px-4 font-medium min-w-[300px]">Конкурент</th>
                                    <th className="text-center py-3 px-4 font-medium min-w-[140px]">Слова в теге &lt;a&gt;</th>
                                    <th className="text-center py-3 px-4 font-medium min-w-[160px]">Слова вне тега &lt;a&gt;</th>
                                    <th className="text-center py-3 px-4 font-medium min-w-[150px]">Текстовые фрагменты</th>
                                    <th className="text-center py-3 px-4 font-medium min-w-[180px]">Общее количество слов</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {/* Строка "Наш сайт" - первая */}
                                  {mySiteAnalysis && (
                                    <tr className="border-b bg-blue-50">
                                      <td className="py-3 px-4">
                                        {/* Пустая ячейка для чекбокса */}
                                      </td>
                                      <td className="py-3 px-4 text-sm font-medium text-blue-800">Наш сайт</td>
                                      <td className="py-3 px-4 text-center text-sm font-medium text-blue-800">
                                        {mySiteAnalysis.word_count_in_a || 0}
                                      </td>
                                      <td className="py-3 px-4 text-center text-sm font-medium text-blue-800">
                                        {mySiteAnalysis.word_count_outside_a || 0}
                                      </td>
                                      <td className="py-3 px-4 text-center text-sm font-medium text-blue-800">
                                        {mySiteAnalysis.text_fragments_count || 0}
                                      </td>
                                      <td className="py-3 px-4 text-center text-sm font-medium text-blue-800">
                                        {mySiteAnalysis.total_visible_words || 0}
                                      </td>
                                    </tr>
                                  )}

                                  {/* Строки конкурентов */}
                                  {results && results.map((result, index) => (
                                    <tr key={index} className="border-b hover:bg-gray-50">
                                      <td className="py-3 px-4">
                                        <div className="relative">
                                          <input
                                            type="checkbox"
                                            checked={selectedCompetitors.includes(result.url)}
                                            onChange={() => toggleCompetitorSelection(result.url)}
                                            className="sr-only"
                                            id={`competitor-${index}`}
                                          />
                                          <label
                                            htmlFor={`competitor-${index}`}
                                            className={`w-5 h-5 rounded border-2 cursor-pointer flex items-center justify-center ${
                                              selectedCompetitors.includes(result.url)
                                                ? 'bg-red-600 border-red-600'
                                                : 'bg-white border-gray-300 hover:border-red-400'
                                            }`}
                                          >
                                            {selectedCompetitors.includes(result.url) && (
                                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                              </svg>
                                            )}
                                          </label>
                                        </div>
                                      </td>
                                      <td className="py-3 px-4">
                                        <div className="max-w-md">
                                          <div className="flex items-center space-x-2">
                                            <a
                                              href={result.url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="text-blue-600 hover:text-blue-800 text-sm whitespace-nowrap overflow-hidden text-ellipsis block"
                                              title={result.url}
                                            >
                                              {result.url && result.url.length > 70
                                                ? result.url.substring(0, 70) + '...'
                                                : result.url}
                                            </a>
                                            {result.parsed_from === 'saved_copy' && (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800" title="Данные из сохраненной копии">
                                                📋
                                              </span>
                                            )}
                                            {result.fallback_used && (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800" title="Использован резервный URL">
                                                ↩️
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </td>
                                      <td className="py-3 px-4 text-center text-sm">
                                        {result.word_count_in_a || 0}
                                      </td>
                                      <td className="py-3 px-4 text-center text-sm">
                                        {result.word_count_outside_a || 0}
                                      </td>
                                      <td className="py-3 px-4 text-center text-sm">
                                        {result.text_fragments_count || 0}
                                      </td>
                                      <td className="py-3 px-4 text-center text-sm">
                                        {result.total_visible_words || 0}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            {/* Дополнительные URL-ы */}
                            <div className="mt-6">
                              <h4 className="text-sm font-medium text-gray-700 mb-3">Дополнительные URL-ы</h4>
                              <div className="flex space-x-2">
                                <input
                                  type="url"
                                  value={additionalUrl}
                                  onChange={(e) => setAdditionalUrl(e.target.value)}
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                      handleAddUrl();
                                    }
                                  }}
                                  placeholder="https://example.com"
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                                  disabled={addingUrl}
                                />
                                <button
                                  onClick={handleAddUrl}
                                  disabled={addingUrl || !additionalUrl.trim()}
                                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium min-w-[100px]"
                                >
                                  {addingUrl ? (
                                    <>
                                      <span className="inline-block animate-spin mr-1">⏳</span>
                                      Анализ...
                                    </>
                                  ) : (
                                    'Добавить'
                                  )}
                                </button>
                              </div>
                              {addingUrl && (
                                <p className="text-xs text-gray-500 mt-2">
                                  Анализируем страницу, подождите...
                                </p>
                              )}
                            </div>

                            {/* Кнопка сохранить задание - без кнопки отправить на расчет */}
                            <div className="mt-6">
                              <button className="border border-red-600 text-red-600 px-6 py-3 rounded-md hover:bg-red-50 font-medium">
                                Сохранить задание
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Competitor Analysis Results - показываем под основной таблицей */}
                  {selectedCompetitors.length > 0 && mySiteAnalysis && results && (
                    <div className="mt-8 bg-white rounded-lg border">
                      <div className="p-4 border-b bg-gray-50">
                        <h3 className="font-medium">Этап оптимизации</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Не стремитесь сразу сделать 100%, чтобы осталось место для добавления слов, задающих тематику (LSI)
                        </p>
                      </div>
                      <div className="p-4">
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead>
                              <tr className="border-b bg-gray-800 text-white">
                                <th className="text-left py-3 px-4 font-medium min-w-[200px]">Конкурент</th>
                                <th className="text-center py-3 px-4 font-medium min-w-[140px]">Слова в теге &lt;a&gt;</th>
                                <th className="text-center py-3 px-4 font-medium min-w-[160px]">Слова вне тега &lt;a&gt;</th>
                                <th className="text-center py-3 px-4 font-medium min-w-[150px]">Текстовые фрагменты</th>
                                <th className="text-center py-3 px-4 font-medium min-w-[180px]">Общее количество слов</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr className="border-b bg-blue-50">
                                <td className="py-3 px-4 text-sm font-medium text-blue-800">Наш сайт</td>
                                <td className="py-3 px-4 text-center text-sm font-medium text-blue-800">
                                  {mySiteAnalysis.word_count_in_a || 0}
                                </td>
                                <td className="py-3 px-4 text-center text-sm font-medium text-blue-800">
                                  {mySiteAnalysis.word_count_outside_a || 0}
                                </td>
                                <td className="py-3 px-4 text-center text-sm font-medium text-blue-800">
                                  {mySiteAnalysis.text_fragments_count || 0}
                                </td>
                                <td className="py-3 px-4 text-center text-sm font-medium text-blue-800">
                                  {mySiteAnalysis.total_visible_words || 0}
                                </td>
                              </tr>

                              {results && results
                                .filter(result => selectedCompetitors.includes(result.url))
                                .map((result, index) => (
                                <tr key={index} className="border-b hover:bg-gray-50">
                                  <td className="py-3 px-4 text-sm">
                                    <a
                                      href={result.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:text-blue-800 whitespace-nowrap overflow-hidden text-ellipsis block max-w-xs"
                                      title={result.url}
                                    >
                                      {result.url.replace('https://', '').replace('http://', '').split('/')[0]}
                                    </a>
                                  </td>
                                  <td className="py-3 px-4 text-center text-sm">{result.word_count_in_a || 0}</td>
                                  <td className="py-3 px-4 text-center text-sm">{result.word_count_outside_a || 0}</td>
                                  <td className="py-3 px-4 text-center text-sm">{result.text_fragments_count || 0}</td>
                                  <td className="py-3 px-4 text-center text-sm">{result.total_visible_words || 0}</td>
                                </tr>
                              ))}

                              {(() => {
                                if (!results) return null;
                                const selectedResults = results.filter(result => selectedCompetitors.includes(result.url));
                                if (selectedResults.length === 0) return null;

                                let targetInA, targetOutsideA, targetFragments, targetTotal;

                                if (analysisData.median_mode) {
                                  // Расчет по усеченному среднему
                                  targetInA = calculateTrimmedMean(selectedResults.map(r => r.word_count_in_a || 0));
                                  targetOutsideA = calculateTrimmedMean(selectedResults.map(r => r.word_count_outside_a || 0));
                                  targetFragments = calculateTrimmedMean(selectedResults.map(r => r.text_fragments_count || 0));
                                  targetTotal = calculateTrimmedMean(selectedResults.map(r => r.total_visible_words || 0));
                                } else {
                                  // Расчет по обычному среднему
                                  targetInA = Math.round(selectedResults.reduce((sum, r) => sum + (r.word_count_in_a || 0), 0) / selectedResults.length);
                                  targetOutsideA = Math.round(selectedResults.reduce((sum, r) => sum + (r.word_count_outside_a || 0), 0) / selectedResults.length);
                                  targetFragments = Math.round(selectedResults.reduce((sum, r) => sum + (r.text_fragments_count || 0), 0) / selectedResults.length);
                                  targetTotal = Math.round(selectedResults.reduce((sum, r) => sum + (r.total_visible_words || 0), 0) / selectedResults.length);
                                }

                                return (
                                  <tr className="border-b bg-gray-100">
                                    <td className="py-3 px-4 text-sm font-medium">
                                      {analysisData.median_mode ? 'Усеченное среднее' : 'Среднее'}
                                    </td>
                                    <td className="py-3 px-4 text-center text-sm font-medium">{targetInA}</td>
                                    <td className="py-3 px-4 text-center text-sm font-medium">{targetOutsideA}</td>
                                    <td className="py-3 px-4 text-center text-sm font-medium">{targetFragments}</td>
                                    <td className="py-3 px-4 text-center text-sm font-medium">{targetTotal}</td>
                                  </tr>
                                );
                              })()}
                            </tbody>
                          </table>
                        </div>

                        {(() => {
                          if (!results) return null;
                          const selectedResults = results.filter(result => selectedCompetitors.includes(result.url));
                          if (selectedResults.length === 0) return null;

                          let targetInA, targetOutsideA, targetFragments, targetTotal;

                          if (analysisData.median_mode) {
                            // Расчет по усеченному среднему
                            targetInA = calculateTrimmedMean(selectedResults.map(r => r.word_count_in_a || 0));
                            targetOutsideA = calculateTrimmedMean(selectedResults.map(r => r.word_count_outside_a || 0));
                            targetFragments = calculateTrimmedMean(selectedResults.map(r => r.text_fragments_count || 0));
                            targetTotal = calculateTrimmedMean(selectedResults.map(r => r.total_visible_words || 0));
                          } else {
                            // Расчет по обычному среднему
                            targetInA = Math.round(selectedResults.reduce((sum, r) => sum + (r.word_count_in_a || 0), 0) / selectedResults.length);
                            targetOutsideA = Math.round(selectedResults.reduce((sum, r) => sum + (r.word_count_outside_a || 0), 0) / selectedResults.length);
                            targetFragments = Math.round(selectedResults.reduce((sum, r) => sum + (r.text_fragments_count || 0), 0) / selectedResults.length);
                            targetTotal = Math.round(selectedResults.reduce((sum, r) => sum + (r.total_visible_words || 0), 0) / selectedResults.length);
                          }

                          const ourInA = mySiteAnalysis.word_count_in_a || 0;
                          const ourOutsideA = mySiteAnalysis.word_count_outside_a || 0;
                          const ourFragments = mySiteAnalysis.text_fragments_count || 0;
                          const ourTotal = mySiteAnalysis.total_visible_words || 0;

                          return (
                            <div className="mt-6">
                              <div className="overflow-x-auto">
                                <table className="w-full">
                                  <tbody>
                                    <tr>
                                      <td className="min-w-[200px] px-4"></td>
                                      <td className="min-w-[140px] px-4">
                                        <div>
                                          <div className="text-sm text-gray-600 mb-2 text-center">Слова в теге &lt;a&gt;</div>
                                          <ProgressIndicator
                                              current={ourInA}
                                              target={targetInA}
                                              showDifference={true}
                                            />
                                          {analysisData.median_mode && (
                                            <div className="text-xs text-gray-500 mt-1 text-center">(усеч. среднее)</div>
                                          )}
                                        </div>
                                      </td>
                                      <td className="min-w-[160px] px-4">
                                        <div>
                                          <div className="text-sm text-gray-600 mb-2 text-center">Слова вне тега &lt;a&gt;</div>
                                          <ProgressIndicator
                                              current={ourOutsideA}
                                              target={targetOutsideA}
                                              showDifference={true}
                                            />
                                          {analysisData.median_mode && (
                                            <div className="text-xs text-gray-500 mt-1 text-center">(усеч. среднее)</div>
                                          )}
                                        </div>
                                      </td>
                                      <td className="min-w-[150px] px-4">
                                        <div>
                                          <div className="text-sm text-gray-600 mb-2 text-center">Текстовые фрагменты</div>
                                            <ProgressIndicator
                                              current={ourFragments}
                                              target={targetFragments}
                                              showDifference={true}
                                            />
                                          {analysisData.median_mode && (
                                            <div className="text-xs text-gray-500 mt-1 text-center">(усеч. среднее)</div>
                                          )}
                                        </div>
                                      </td>
                                      <td className="min-w-[180px] px-4">
                                        <div>
                                          <div className="text-sm text-gray-600 mb-2 text-center">Общее количество слов</div>
                                          <ProgressIndicator
                                              current={ourTotal}
                                              target={targetTotal}
                                              showDifference={true}
                                            />
                                          {analysisData.median_mode && (
                                            <div className="text-xs text-gray-500 mt-1 text-center">(усеч. среднее)</div>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>

                              <div className="mt-6">
                                <button
                                  onClick={handleGoToLSI}
                                  disabled={lsiLoading || lsiProgress > 0}
                                  className="bg-red-600 text-white px-6 py-3 rounded-md hover:bg-red-700 disabled:opacity-50 font-medium"
                                >
                                  {lsiLoading || lsiProgress > 0 ? (
                                    <>
                                      <span className="inline-block animate-spin mr-2">⏳</span>
                                      Анализ LSI...
                                    </>
                                  ) : (
                                    'Перейти к LSI'
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}

                  {/* Progress Bar для LSI анализа */}
                  {lsiProgress > 0 && !lsiResults && (
                    <div className="mt-8">
                      <ProgressBar
                        progress={lsiProgress}
                        text="LSI анализ"
                        subText={lsiProgressText}
                      />
                    </div>
                  )}

                  {/* LSI Results - новые таблицы */}
                  {lsiResults && selectedCompetitors.length > 0 && mySiteAnalysis && results && (
                    <div className="mt-8 space-y-6">
                      <div className="bg-white rounded-lg p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">
                          Оптимизация слов задающих тематику (LSI)
                        </h2>
                        <p className="text-gray-600 mb-6">
                          Анализ показывает тематически важные фразы, которые используют конкуренты.
                          Фразы сгруппированы по смыслу, общесайтовый мусор отфильтрован.
                          {analysisData.median_mode && (
                            <span className="block mt-2 text-sm text-gray-500">
                              Используется усеченное среднее для более точного расчета целевых значений.
                            </span>
                          )}
                        </p>
                      </div>

                      {/* Биграммы */}
                      {lsiResults.bigrams && lsiResults.bigrams.length > 0 && (
                        <LSITable
                          title="Биграммы (пары слов)"
                          data={lsiResults.bigrams}
                          itemsPerPage={15}
                        />
                      )}

                      {/* Униграммы */}
                      {lsiResults.unigrams && lsiResults.unigrams.length > 0 && (
                        <LSITable
                          title="Униграммы (уникальные слова)"
                          data={lsiResults.unigrams}
                          itemsPerPage={15}
                        />
                      )}

                      {/* Триграммы */}
                      {lsiResults.trigrams && lsiResults.trigrams.length > 0 && (
                        <LSITable
                          title="Триграммы (три слова)"
                          data={lsiResults.trigrams}
                          itemsPerPage={15}
                          defaultExpanded={false}
                        />
                      )}

                      {/* Кнопка для анализа ключевых слов после LSI */}
                      <div className="mt-6">
                        <button
                          onClick={handleKeywordsAnalysis}
                          disabled={keywordsLoading || keywordsProgress > 0}
                          className="bg-red-600 text-white px-6 py-3 rounded-md hover:bg-red-700 disabled:opacity-50 font-medium"
                        >
                          {keywordsLoading || keywordsProgress > 0 ? (
                            <>
                              <span className="inline-block animate-spin mr-2">⏳</span>
                              Анализ ключевых слов...
                            </>
                          ) : (
                            '📊 Анализ ключевых слов по тегам'
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Progress Bar для анализа ключевых слов */}
                  {keywordsProgress > 0 && !keywordsData && (
                    <div className="mt-8">
                      <ProgressBar
                        progress={keywordsProgress}
                        text="Анализ ключевых слов"
                        subText={keywordsProgressText}
                      />
                    </div>
                  )}

                  {/* Keywords Comparison Table - новая таблица после LSI */}
                  {keywordsData && keywordsData.length > 0 && (
                    <div className="mt-8">
                      <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">
                          Анализ ключевых слов по HTML-тегам
                        </h2>
                        <p className="text-gray-600 mb-4">
                          Таблица показывает распределение ключевых фраз по различным HTML-тегам страницы.
                          Система автоматически генерирует все возможные комбинации слов из ваших запросов.
                        </p>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p>• <strong>Исходные запросы</strong> — точные вхождения основного и дополнительных запросов</p>
                          <p>• <strong>Комбинации слов</strong> — все пары слов из запросов в разном порядке</p>
                          <p>• <strong>Фразы со звездочкой (*)</strong> — любое слово вместо *, кроме слов из запросов</p>
                          <p>• <strong>Фразы в [скобках]</strong> — словоформы, кроме тех, что есть в запросах</p>
                          <p>• <strong>Отдельные слова</strong> — каждое уникальное слово из запросов</p>
                          <p>• <strong>Комбинированные варианты</strong> — сочетания вышеперечисленных типов</p>
                        </div>
                      </div>
                      <KeywordsComparisonTable
                        data={keywordsData}
                        totalWordsData={keywordsTotalWords}
                        onBack={() => {
                          // Сбрасываем все результаты и возвращаемся к начальной форме
                          setResults(null);
                          setCompetitorAnalysis(null);
                          setSelectedCompetitors([]);
                          setLsiResults(null);
                          setKeywordsData(null);
                          setKeywordsTotalWords(null);
                          // Сбрасываем прогресс-бары
                          setAnalysisProgress(0);
                          setAnalysisProgressText('');
                          setLsiProgress(0);
                          setLsiProgressText('');
                          setKeywordsProgress(0);
                          setKeywordsProgressText('');
                          window.scrollTo(0, 0);
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
              {activeTab === 'link-analysis' && (
                <div className="text-center py-12">
                  <Link className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Анализ ссылок</h3>
                  <p className="text-gray-500">Функционал анализа ссылок находится в разработке</p>
                </div>
              )}
              {activeTab === 'semantix' && (
                  <div className="text-center py-12">
                    {/*<Link className="w-16 h-16 text-gray-400 mx-auto mb-4" />*/}
                    {/*<h3 className="text-lg font-medium text-gray-900 mb-2">Семантикс</h3>*/}
                    {/*<p className="text-gray-500">Функционал анализа ссылок находится в разработке</p>*/}
                    <Semantix />
                  </div>
              )}
            </div>
          </div>
        </div>

      </div>
    <BackToTopButton />
    </div>

  );
};


export default MonsterApp;