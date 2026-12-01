export function BrandLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="8" fill="#0F2440" />
      <path
        d="M8 15.5L20 10L32 15.5L20 21L8 15.5Z"
        fill="#14B8A6"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M13 18.2V24.5C13 26.2 16.1 28 20 28C23.9 28 27 26.2 27 24.5V18.2"
        stroke="#FFFFFF"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M30 16.5V22.5"
        stroke="#99F6E4"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="29.5" cy="29.5" r="4.5" fill="#0F2440" stroke="#99F6E4" strokeWidth="1.75" />
      <path
        d="M32.8 32.8L35.5 35.5"
        stroke="#99F6E4"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
