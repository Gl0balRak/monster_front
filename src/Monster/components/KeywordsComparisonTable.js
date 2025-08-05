// src/components/KeywordsComparisonTable.js
import React, { useState } from 'react';
import ExportToXLSX from './ExportToXLSX';

const KeywordsComparisonTable = ({ data, onBack, totalWordsData }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showButton, setShowButton] = useState(false);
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

  // Функция для определения цвета ячейки
  const getCellColor = (value, isTop10 = false) => {
    if (value === 0) return '';
    if (isTop10) return '';
    // Для diff колонок: красный для отрицательных значений
    if (value < 0) {
      const intensity = Math.min(Math.abs(value) * 20, 100);
      return `rgba(239, 68, 68, ${intensity / 100})`;
    }
    // Для src колонок: светло-зеленый для положительных значений
    return 'rgba(34, 197, 94, 0.1)';
  };

  const getDiffCellColor = (value) => {
    if (value === 0) return '';
    const absValue = Math.abs(value);
    // Чем больше разница, тем интенсивнее цвет
    const intensity = Math.min(absValue * 15, 80);
    return `rgba(239, 68, 68, ${intensity / 100})`;
  };

  // Функция для отображения фразы с учетом специальных символов
  const renderPhrase = (phrase) => {
    // Проверяем тип фразы по специальным символам
    if (phrase.includes('[') && phrase.includes(']')) {
      // Фраза со скобками - выделяем их другим цветом
      const innerContent = phrase.replace(/[\[\]]/g, '');
      // Проверяем, есть ли внутри двойная звездочка
      if (innerContent.includes('**')) {
        const parts = innerContent.split('**');
        return (
          <span>
            <span className="text-purple-600">[</span>
            {parts.map((part, i) => (
              <React.Fragment key={i}>
                {part}
                {i < parts.length - 1 && <span className="text-orange-600 font-bold">**</span>}
              </React.Fragment>
            ))}
            <span className="text-purple-600">]</span>
          </span>
        );
      }
      return (
        <span>
          <span className="text-purple-600">[</span>
          {innerContent}
          <span className="text-purple-600">]</span>
        </span>
      );
    } else if (phrase.includes('**')) {
      // Фраза с двойной звездочкой
      const parts = phrase.split('**');
      return (
        <span>
          {parts.map((part, i) => (
            <React.Fragment key={i}>
              {part}
              {i < parts.length - 1 && <span className="text-orange-600 font-bold">**</span>}
            </React.Fragment>
          ))}
        </span>
      );
    } else if (phrase.includes('*')) {
      // Фраза с одинарной звездочкой - выделяем звездочку
      const parts = phrase.split('*');
      return (
        <span>
          {parts.map((part, i) => (
            <React.Fragment key={i}>
              {part}
              {i < parts.length - 1 && <span className="text-orange-600 font-bold">*</span>}
            </React.Fragment>
          ))}
        </span>
      );
    } else {
      // Обычная фраза
      return phrase;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-gray-900">Ключевые слова</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{width: '30%'}}></div>
              </div>
              <span className="ml-2 text-sm text-green-600">30%</span>
            </div>
            <div className="flex items-center">
              <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 float-right" style={{width: '60%'}}></div>
              </div>
              <span className="ml-2 text-sm text-red-600">60%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-800 text-white">
              <th rowSpan={2} className="text-left py-3 px-4 font-medium text-sm">Фразы</th>
              <th colSpan={5} className="text-center py-2 px-4 font-medium text-sm border-l border-gray-600">
                Top10
                <div className="text-xs font-normal mt-1 text-gray-300">среднее кол-во на странице</div>
              </th>
              <th colSpan={5} className="text-center py-2 px-4 font-medium text-sm border-l border-gray-600">diff</th>
              <th colSpan={5} className="text-center py-2 px-4 font-medium text-sm border-l border-gray-600">src</th>
            </tr>
            <tr className="border-b border-gray-200 bg-gray-700 text-white text-xs">
              {['title', 'body', 'a', 'text-\nfragment', 'plain-\ntext'].map((tag, i) => (
                <React.Fragment key={`top10-${i}`}>
                  <th className="text-center py-2 px-2 whitespace-pre-line">{`<${tag}>`}</th>
                </React.Fragment>
              ))}
              {['title', 'body', 'a', 'text-\nfragment', 'plain-\ntext'].map((tag, i) => (
                <React.Fragment key={`diff-${i}`}>
                  <th className="text-center py-2 px-2 whitespace-pre-line border-l border-gray-600">{`<${tag}>`}</th>
                </React.Fragment>
              ))}
              {['title', 'body', 'a', 'text-\nfragment', 'plain-\ntext'].map((tag, i) => (
                <React.Fragment key={`src-${i}`}>
                  <th className="text-center py-2 px-2 whitespace-pre-line border-l border-gray-600">{`<${tag}>`}</th>
                </React.Fragment>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.map((row, index) => {
              // Проверяем на аномально большие значения (больше 100 для ключевых фраз обычно не бывает)
              const maxReasonableValue = 100;
              const hasAnomalousValues = Object.values(row.Top10 || {}).some(val => val > maxReasonableValue) ||
                                         Object.values(row.src || {}).some(val => val > maxReasonableValue);

              // Если есть аномальные значения, пропускаем эту строку или показываем с предупреждением
              if (hasAnomalousValues) {
                console.warn('Anomalous values detected for phrase:', row.phrase, row);
              }

              return (
                <tr key={index} className={`border-b border-gray-200 hover:bg-gray-50 ${hasAnomalousValues ? 'bg-yellow-50' : ''}`}>
                  <td className="py-3 px-4 font-medium text-sm">
                    {renderPhrase(row.phrase)}
                    {hasAnomalousValues && (
                      <span className="ml-2 text-xs text-yellow-600" title="Обнаружены аномальные значения">⚠️</span>
                    )}
                  </td>

                  {/* Top10 cells */}
                <td className="text-center py-3 px-2 text-sm">{Math.round(row.Top10['title'] || 0)}</td>
                <td className="text-center py-3 px-2 text-sm">{Math.round(row.Top10['body'] || 0)}</td>
                <td className="text-center py-3 px-2 text-sm">{Math.round(row.Top10['a'] || 0)}</td>
                <td className="text-center py-3 px-2 text-sm">{Math.round(row.Top10['text-fragment'] || 0)}</td>
                <td className="text-center py-3 px-2 text-sm">{Math.round(row.Top10['plain-text'] || 0)}</td>

                  {/* diff cells with color */}
                  <td className="text-center py-3 px-2 text-sm border-l border-gray-200"
                      style={{backgroundColor: getDiffCellColor(row.diff['title'] || 0)}}>
                    {row.diff['title'] || 0}
                  </td>
                  <td className="text-center py-3 px-2 text-sm"
                      style={{backgroundColor: getDiffCellColor(row.diff['body'] || 0)}}>
                    {row.diff['body'] || 0}
                  </td>
                  <td className="text-center py-3 px-2 text-sm"
                      style={{backgroundColor: getDiffCellColor(row.diff['a'] || 0)}}>
                    {row.diff['a'] || 0}
                  </td>
                  <td className="text-center py-3 px-2 text-sm"
                      style={{backgroundColor: getDiffCellColor(row.diff['text-fragment'] || 0)}}>
                    {row.diff['text-fragment'] || 0}
                  </td>
                  <td className="text-center py-3 px-2 text-sm"
                      style={{backgroundColor: getDiffCellColor(row.diff['plain-text'] || 0)}}>
                    {row.diff['plain-text'] || 0}
                  </td>

                  {/* src cells */}
                  <td className="text-center py-3 px-2 text-sm border-l border-gray-200">{Math.round(row.src['title'] || 0)}</td>
                  <td className="text-center py-3 px-2 text-sm">0</td>{/* body всегда 0 для src */}
                  <td className="text-center py-3 px-2 text-sm">{Math.round(row.src['a'] || 0)}</td>
                  <td className="text-center py-3 px-2 text-sm">{Math.round(row.src['text-fragment'] || 0)}</td>
                  <td className="text-center py-3 px-2 text-sm">{Math.round(row.src['plain-text'] || 0)}</td>
                </tr>
              );
            })}

            {/* Строка с суммами */}
            <tr className="bg-red-600 text-white font-bold">
              <td className="py-3 px-4 text-sm border-b-0">Всего слов:</td>

              {/* Суммы для Top10 - среднее количество слов у конкурентов */}
              <td className="text-center py-3 px-2 text-sm">
                {Math.round(totalWordsData?.top10?.title || 0)}
              </td>
              <td className="text-center py-3 px-2 text-sm">
                {Math.round(totalWordsData?.top10?.body || 0)}
              </td>
              <td className="text-center py-3 px-2 text-sm">
                {Math.round(totalWordsData?.top10?.a || 0)}
              </td>
              <td className="text-center py-3 px-2 text-sm">
                {Math.round(totalWordsData?.top10?.textfragment || 0)}
              </td>
              <td className="text-center py-3 px-2 text-sm">
                {Math.round(totalWordsData?.top10?.plaintext || 0)}
              </td>

              {/* Пустые ячейки для diff */}
              <td className="text-center py-3 px-2 text-sm bg-white"></td>
              <td className="text-center py-3 px-2 text-sm bg-white"></td>
              <td className="text-center py-3 px-2 text-sm bg-white"></td>
              <td className="text-center py-3 px-2 text-sm bg-white"></td>
              <td className="text-center py-3 px-2 text-sm bg-white"></td>

              {/* Суммы для src - общее количество слов на нашем сайте */}
              <td className="text-center py-3 px-2 text-sm border-l border-red-700">
                {totalWordsData?.src?.title || 0}
              </td>
              <td className="text-center py-3 px-2 text-sm">0</td>
              <td className="text-center py-3 px-2 text-sm">
                {totalWordsData?.src?.a || 0}
              </td>
              <td className="text-center py-3 px-2 text-sm">
                {totalWordsData?.src?.textfragment || 0}
              </td>
              <td className="text-center py-3 px-2 text-sm">
                {totalWordsData?.src?.plaintext || 0}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-4 py-3 bg-gray-50">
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

      {/* Action buttons */}
      <div className="px-4 py-3 border-t border-gray-200 flex space-x-4">
        {showButton && (
         <button
            onClick={() => {
                if (window.confirm('Вы уверены, что хотите очистить все данные? Это действие нельзя отменить.')) {
                onBack();
                    }
                }
            }
            className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 font-medium">
            Сбросить задание и вернуться в начало
            </button>
        )}
         {/* Новый компонент для экспорта */}
          <ExportToXLSX
            data={currentData}
            totalWordsData={totalWordsData}
            filename="анализ_фраз"
          />
        <button className="border border-red-600 text-red-600 px-6 py-2 rounded-md hover:bg-red-50 font-medium">
          Сохранить
        </button>
      </div>
    </div>
  );
};

export default KeywordsComparisonTable;