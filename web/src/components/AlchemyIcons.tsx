import React from "react";
import { ResourceId } from "../types/game";

export type CustomIconName =
  | ResourceId
  | "gem"
  | "recycle"
  | "lock"
  | "tideDawn"
  | "tideZenith"
  | "tideEclipse";

interface IconProps {
  name: CustomIconName;
  size?: number;
  className?: string;
}

/**
 * Custom 24x24 Art Nouveau / Alchemical SVG Icon System (per icon-system guidelines).
 * Uses consistent 1.65px stroke weight, round caps/joins, and muted mineral washes—zero OS emojis.
 */
export function AlchemyIcon({ name, size = 18, className }: IconProps) {
  const common: React.SVGProps<SVGSVGElement> = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    strokeWidth: 1.65,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  switch (name) {
    case "dew":
      return (
        <svg {...common} stroke="#78c4c2">
          <path d="M12 3C12 3 6.5 10.2 6.5 14.5A5.5 5.5 0 0 0 17.5 14.5C17.5 10.2 12 3 12 3Z" fill="rgba(120,196,194,0.16)" />
          <path d="M10 14.5A2.2 2.2 0 0 0 12.2 16.7" />
        </svg>
      );
    case "lunarHerb":
      return (
        <svg {...common} stroke="#b8c9f0">
          <path d="M15.5 4.5A6.8 6.8 0 1 0 19.5 15.5A5.4 5.4 0 0 1 15.5 4.5Z" fill="rgba(184,201,240,0.15)" />
          <path d="M7 19C9 15 11.5 12.5 14 11.5" />
        </svg>
      );
    case "solarMoss":
      return (
        <svg {...common} stroke="#deb068">
          <circle cx="12" cy="12" r="4.2" fill="rgba(222,176,104,0.18)" />
          <path d="M12 3.5V5.5M12 18.5V20.5M3.5 12H5.5M18.5 12H20.5M6 6L7.4 7.4M16.6 16.6L18 18M18 6L16.6 7.4M7.4 16.6L6 18" />
        </svg>
      );
    case "starAshRoot":
      return (
        <svg {...common} stroke="#98c4a4">
          <path d="M12 4V14M12 14C10 16.5 7.5 18 5.5 19.5M12 14C14 16.5 16.5 18 18.5 19.5" />
          <path d="M12 8.5C15 8.5 17 6.8 18 4.8C15.5 4.8 13.5 6 12 8.5Z" fill="rgba(152,196,164,0.18)" />
          <path d="M12 10C9 10 7 8.5 6 6.5C8.5 6.5 10.5 7.5 12 10Z" fill="rgba(152,196,164,0.18)" />
        </svg>
      );
    case "mercury":
      return (
        <svg {...common} stroke="#96b8e8">
          <circle cx="12" cy="11" r="4.2" fill="rgba(150,184,232,0.15)" />
          <path d="M8.5 4.5C9.5 6.2 14.5 6.2 15.5 4.5M12 15.2V20.5M9.5 18H14.5" />
        </svg>
      );
    case "sulfur":
      return (
        <svg {...common} stroke="#deb068">
          <polygon points="12,4 17.2,13 6.8,13" fill="rgba(222,176,104,0.16)" />
          <path d="M12 13V20M9 16.8H15" />
        </svg>
      );
    case "chronoSalt":
      return (
        <svg {...common} stroke="#dfd3eb">
          <circle cx="12" cy="12" r="6.8" fill="rgba(223,211,235,0.14)" />
          <path d="M5.2 12H18.8M12 5.2V8.2M12 15.8V18.8" />
        </svg>
      );
    case "mist":
      return (
        <svg {...common} stroke="#b6c3d9">
          <path d="M5 9.5H15.5A2.5 2.5 0 1 0 13.2 6.5" />
          <path d="M4 13.5H18A2.2 2.2 0 1 1 16 16.5" />
          <path d="M7.5 17.5H13" />
        </svg>
      );
    case "quartz":
      return (
        <svg {...common} stroke="#cf96d9">
          <polygon points="12,3.5 18.5,9.5 12,20.5 5.5,9.5" fill="rgba(207,150,217,0.16)" />
          <path d="M5.5 9.5H18.5M12 3.5L9.5 9.5L12 20.5L14.5 9.5Z" />
        </svg>
      );
    case "obsidian":
      return (
        <svg {...common} stroke="#a690d4">
          <circle cx="12" cy="12" r="7" fill="rgba(166,144,212,0.18)" />
          <path d="M9 6.5L11.5 11L9.5 14L13.5 18" />
        </svg>
      );
    case "residue":
      return (
        <svg {...common} stroke="#c87ea6">
          <path d="M7.5 4.5H16.5M7.5 19.5H16.5M8.5 4.5C8.5 9 12 10.5 12 12C12 13.5 8.5 15 8.5 19.5M15.5 4.5C15.5 9 12 10.5 12 12C12 13.5 15.5 15 15.5 19.5" />
          <path d="M10.2 16.8H13.8" />
        </svg>
      );
    case "temporalDust":
      return (
        <svg {...common} stroke="#d6b482">
          <path d="M12 4L13.8 10.2L20 12L13.8 13.8L12 20L10.2 13.8L4 12L10.2 10.2Z" fill="rgba(214,180,130,0.18)" />
          <circle cx="18" cy="6" r="0.8" fill="#d6b482" />
          <circle cx="6" cy="18" r="0.8" fill="#d6b482" />
        </svg>
      );
    case "gem":
      return (
        <svg {...common} stroke="#78c4c2">
          <polygon points="7.5,5 16.5,5 20,9.5 12,19.5 4,9.5" fill="rgba(120,196,194,0.18)" />
          <path d="M4 9.5H20M7.5 5L9.5 9.5L12 19.5L14.5 9.5L16.5 5" />
        </svg>
      );
    case "recycle":
      return (
        <svg {...common} stroke="#78c4c2">
          <path d="M7 10L4.5 14.5H9.5M17 10L19.5 14.5H14.5M9.5 5.5H14.5L12 9.5" />
          <path d="M6.5 14.5C6.5 17.5 9 19.2 12 19.2C15 19.2 17.5 17.5 17.5 14.5" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common} stroke="#b89b72">
          <rect x="6.5" y="10.5" width="11" height="8.5" rx="2" fill="rgba(184,155,114,0.14)" />
          <path d="M9 10.5V8A3 3 0 0 1 15 8V10.5" />
        </svg>
      );
    case "tideDawn":
      return (
        <svg {...common} stroke="#78c4c2">
          <path d="M4.5 16.5H19.5M7.5 16.5A4.5 4.5 0 0 1 16.5 16.5" fill="rgba(120,196,194,0.18)" />
          <path d="M12 6V8.5M6.5 9L8 10.5M17.5 9L16 10.5" />
        </svg>
      );
    case "tideZenith":
      return (
        <svg {...common} stroke="#deb068">
          <circle cx="12" cy="12" r="4.5" fill="rgba(222,176,104,0.22)" />
          <path d="M12 4V6M12 18V20M4 12H6M18 12H20" />
        </svg>
      );
    case "tideEclipse":
      return (
        <svg {...common} stroke="#b094d8">
          <circle cx="12" cy="12" r="5.5" fill="rgba(176,148,216,0.2)" />
          <circle cx="14" cy="10.5" r="4" fill="#0b1024" stroke="none" />
          <circle cx="12" cy="12" r="7.5" strokeDasharray="2 3" />
        </svg>
      );
  }
}
