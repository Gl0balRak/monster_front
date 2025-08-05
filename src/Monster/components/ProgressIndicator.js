import React from 'react';

// Компонент для индикатора прогресса с градиентом
const ProgressIndicator = ({ current, target, label, showDifference = true }) => {
  // Вычисляем порог толерантности для недобора (10% или 1 слово, что больше)
  const underThreshold = Math.max(target * 0.1, 1);
  const minAcceptable = target - underThreshold;

  // Вычисляем порог толерантности для перебора (10% или 2 слова, что больше)
  const overThreshold = Math.max(target * 0.1, 2);
  const maxAcceptable = target + overThreshold;

  // Определяем состояние
  const isAcceptable = current >= minAcceptable && current <= maxAcceptable;
  const isUnder = current < minAcceptable;
  const isOver = current > maxAcceptable;

  // Вычисляем процент для отображения прогресс-бара
  const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;
  const difference = current - target;

  // Определяем цвета
  let bgColor = 'bg-green-500'; // По умолчанию зеленый
  let progressColor = '';

  if (isAcceptable) {
    // В пределах допустимого диапазона - зеленый
    bgColor = 'bg-green-500';
  } else if (isUnder) {
    // Значительный недобор - красный фон с зеленым прогрессом
    bgColor = 'bg-red-500';
    progressColor = 'bg-green-500';
  } else {
    // Значительный перебор - красный
    bgColor = 'bg-red-500';
  }

  // Определяем, нужно ли показывать разницу (только при переборе и красном индикаторе)
  const showDiff = showDifference && difference > 0 && !isAcceptable;

  return (
    <div>
      {label && <div className="text-sm text-gray-600 mb-2 text-center">{label}</div>}
      <div
        className={`h-6 ${bgColor} rounded relative overflow-hidden`}
      >
        {/* Прогресс-бар для недобора */}
        {isUnder && progressColor && (
          <div
            className={`absolute left-0 top-0 h-full ${progressColor}`}
            style={{ width: `${percentage}%` }}
          ></div>
        )}

        {/* Числовые значения */}
        <div className="absolute inset-0 flex items-center justify-between px-2 text-xs">
          <span className="text-white font-medium z-10">
            {current}
            {showDiff && (
              <span className="ml-1">(-{difference})</span>
            )}
          </span>
          <span className="text-white font-medium z-10">{target}</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressIndicator;