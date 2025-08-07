import type { SVGProps } from 'react';

export function LogoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 3L3 8v11l9 4 9-4V8L12 3z" />
      <path d="M12 3v5.5L18 11" />
      <path d="M12 21v-7.5L6 11" />
      <path d="M3 8l6 3 6-3" />
      <path d="M12 13.5V21" />
      <path d="M6 11v5.5" />
      <path d="M18 11v5.5" />
    </svg>
  );
}
