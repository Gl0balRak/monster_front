import React, { useState, useRef, useEffect } from "react";
import { cn } from "../../lib/utils.ts";

interface CustomSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  options: { value: string; label: string }[];
  className?: string;
  searchable?: boolean;
  maxHeight?: number;
}

export function CustomSelect({
  value,
  onValueChange,
  placeholder,
  options,
  className,
  searchable = false,
  maxHeight = 10,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen, searchable]);

  const selectedOption = options.find((option) => option.value === value);

  // Фильтрация опций по поисковому запросу
  const filteredOptions =
    searchable && searchQuery
      ? options.filter((option) =>
          option.label.toLowerCase().includes(searchQuery.toLowerCase()),
        )
      : options;

  // Ограничиваем количество отображаемых опций
  const displayedOptions = filteredOptions.slice(0, maxHeight);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex h-12 w-full items-center justify-between rounded bg-[#f1f3f5] px-4 py-3 text-base leading-6 text-[#222] transition-colors hover:bg-[#e9ecef] focus:bg-[#f1f3f5] focus:outline-none focus:ring-2 focus:ring-[#b50102] focus:ring-offset-2",
          className,
        )}
      >
        <span className="flex-1 text-left">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          width="14"
          height="8"
          viewBox="0 0 14 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={cn(
            "h-2 w-[14px] flex-shrink-0 transition-transform",
            isOpen && "rotate-180",
          )}
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M0.292893 0.292893C0.683417 -0.0976311 1.31658 -0.0976311 1.70711 0.292893L7 5.58579L12.2929 0.292893C12.6834 -0.0976311 13.3166 -0.0976311 13.7071 0.292893C14.0976 0.683417 14.0976 1.31658 13.7071 1.70711L7.70711 7.70711C7.31658 8.09763 6.68342 8.09763 6.29289 7.70711L0.292893 1.70711C-0.0976311 1.31658 -0.0976311 0.683417 0.292893 0.292893Z"
            fill="#868E96"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 z-50 mt-1 w-full rounded bg-white shadow-lg border border-gray-200">
          {searchable && (
            <div className="p-2 border-b border-gray-200">
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск регионов..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#b50102] focus:border-transparent"
              />
            </div>
          )}
          <div className="py-1 max-h-60 overflow-y-auto">
            {displayedOptions.length > 0 ? (
              displayedOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onValueChange(option.value);
                    setIsOpen(false);
                    setSearchQuery("");
                  }}
                  className="flex w-full items-center px-4 py-2 text-base leading-6 text-[#222] hover:bg-[#f1f3f5] focus:bg-[#f1f3f5] focus:outline-none"
                >
                  {option.label}
                </button>
              ))
            ) : (
              <div className="px-4 py-2 text-sm text-gray-500">
                Регионы не найдены
              </div>
            )}
            {filteredOptions.length > maxHeight && (
              <div className="px-4 py-2 text-xs text-gray-400 border-t border-gray-200">
                Показано {maxHeight} из {filteredOptions.length} результатов
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
