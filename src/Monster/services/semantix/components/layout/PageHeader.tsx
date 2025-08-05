import React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: Array<{ label: string; active?: boolean }>;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
}: PageHeaderProps) {
  return (
    <div className="flex h-[102px] w-full items-center gap-8 px-6 py-4">
      <div className="flex flex-1 items-center gap-3">
        {/* Back Button */}
        <div className="flex items-center justify-center rounded bg-[#dee2e6] p-2">
          <svg
            width="8"
            height="14"
            viewBox="0 0 8 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-[14px] w-2 fill-[#868E96]"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M7.70711 0.292893C8.09763 0.683417 8.09763 1.31658 7.70711 1.70711L2.41421 7L7.70711 12.2929C8.09763 12.6834 8.09763 13.3166 7.70711 13.7071C7.31658 14.0976 6.68342 14.0976 6.29289 13.7071L0.292893 7.70711C-0.0976311 7.31658 -0.0976311 6.68342 0.292893 6.29289L6.29289 0.292893C6.68342 -0.0976311 7.31658 -0.0976311 7.70711 0.292893Z"
              fill="#868E96"
            />
          </svg>
        </div>

        {/* Title Block */}
        <div className="flex flex-1 flex-col gap-0.5">
          {/* Breadcrumbs */}
          {breadcrumbs && (
            <div className="flex items-center gap-1">
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={index}>
                  <div
                    className={`text-[10px] leading-[14px] ${
                      crumb.active ? "text-[#222]" : "text-[#868e96]"
                    }`}
                  >
                    {crumb.label}
                  </div>
                  {index < breadcrumbs.length - 1 && (
                    <div className="text-[10px] leading-[14px] text-[#868e96]">
                      /
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Title */}
          <div className="text-[26px] font-bold leading-8 text-[#222]">
            {title}
          </div>

          {/* Description */}
          {description && (
            <div className="text-sm leading-5 text-[#222]">{description}</div>
          )}
        </div>
      </div>
    </div>
  );
}
