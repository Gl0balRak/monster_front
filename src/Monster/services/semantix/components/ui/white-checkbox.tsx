import React from "react";
import { cn } from "../../lib/utils.ts";

interface WhiteCheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}

export function WhiteCheckbox({
  checked,
  onCheckedChange,
  className,
}: WhiteCheckboxProps) {
  return (
    <button
      type="button"
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "flex h-4 w-4 items-center justify-center rounded border border-gray-300 bg-white transition-colors hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-900 focus:ring-offset-2",
        className,
      )}
    >
      {checked && (
        <svg
          width="12"
          height="8"
          viewBox="0 0 12 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-3 w-3 flex-shrink-0"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M11.8047 0.195262C12.0651 0.455612 12.0651 0.877722 11.8047 1.13807L5.13808 7.80474C4.87773 8.06509 4.45562 8.06509 4.19527 7.80474L0.861934 4.4714C0.601584 4.21106 0.601584 3.78894 0.861934 3.5286C1.12228 3.26825 1.54439 3.26825 1.80474 3.5286L4.66667 6.39052L10.8619 0.195262C11.1223 -0.0650874 11.5444 -0.0650874 11.8047 0.195262Z"
            fill="#b50102"
          />
        </svg>
      )}
    </button>
  );
}
