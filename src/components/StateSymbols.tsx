import React from 'react';

interface SymbolProps {
  className?: string;
  title?: string;
}

/**
 * Государственный флаг Республики Беларусь (векторный SVG)
 */
export const BelarusFlagSvg: React.FC<SymbolProps> = ({
  className = 'h-6 w-10',
  title = 'Государственный флаг Республики Беларусь',
}) => (
  <svg
    viewBox="0 0 90 54"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label={title}
    className={`shrink-0 rounded-[2px] shadow-xs ring-1 ring-ink/10 ${className}`}
  >
    <title>{title}</title>
    {/* Top 2/3 crimson red */}
    <rect x="0" y="0" width="90" height="36" fill="#C8313E" />
    {/* Bottom 1/3 emerald green */}
    <rect x="0" y="36" width="90" height="18" fill="#007C41" />
    {/* Left vertical ornament band */}
    <rect x="0" y="0" width="12" height="54" fill="#FFFFFF" />
    <g fill="#C8313E">
      {/* Side serrated border */}
      <path d="M0 0h2v54H0V0zm10 0h2v54h-2V0z" opacity="0.22" />
      {/* Traditional geometric diamond ornament motif repeated vertically */}
      {[3, 12, 21, 30, 39, 48].map((cy) => (
        <g key={cy} transform={`translate(6, ${cy})`}>
          <polygon points="0,-4 4.5,0 0,4 -4.5,0" />
          <polygon points="0,-1.8 2,0 0,1.8 -2,0" fill="#FFFFFF" />
          <rect x="-0.7" y="-0.7" width="1.4" height="1.4" />
        </g>
      ))}
    </g>
  </svg>
);

/**
 * Герб города Минска (векторный SVG)
 */
export const MinskCoatOfArmsSvg: React.FC<SymbolProps> = ({
  className = 'h-8 w-7',
  title = 'Герб города Минска',
}) => (
  <svg
    viewBox="0 0 44 52"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label={title}
    className={`shrink-0 ${className}`}
  >
    <title>{title}</title>
    {/* Gold outer rim & classic baroque/Spanish shield */}
    <path
      d="M4 5C4 3.9 4.9 3 6 3H38C39.1 3 40 3.9 40 5V25C40 38.2 31.4 45.8 22 49.2C12.6 45.8 4 38.2 4 25V5Z"
      fill="#0066B3"
      stroke="#C69749"
      strokeWidth="2.4"
    />
    {/* Subtle sky arch highlight */}
    <path
      d="M7.5 6.5H36.5V24.5C36.5 35.5 29.5 41.8 22 44.8C14.5 41.8 7.5 35.5 7.5 24.5V6.5Z"
      stroke="#7CC0F2"
      strokeWidth="0.7"
      opacity="0.45"
    />

    {/* Top left and right cherubs with golden halos */}
    <g>
      <circle cx="13.5" cy="11.5" r="2.1" stroke="#F4C552" strokeWidth="1" fill="#FDE4C8" />
      <path d="M9.5 11.5C10.5 9.5 12 9.5 13 11" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="30.5" cy="11.5" r="2.1" stroke="#F4C552" strokeWidth="1" fill="#FDE4C8" />
      <path d="M34.5 11.5C33.5 9.5 32 9.5 31 11" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
    </g>

    {/* Silver-white cloud pedestal */}
    <path
      d="M11.5 36.5C11.5 34.6 13.3 33.4 15.2 33.9C16.2 32.1 18.6 31.8 20.1 33.2C21.2 31.9 23 31.9 24.1 33.2C25.6 31.8 28 32.1 29 33.9C30.8 33.5 32.5 34.7 32.5 36.5C32.5 38.2 30.8 39.2 29.1 39H14.9C13.2 39.2 11.5 38.2 11.5 36.5Z"
      fill="#F4F6F9"
      stroke="#C9D6E3"
      strokeWidth="0.8"
    />

    {/* Left flanking angel */}
    <g>
      <path d="M12.5 23L9.2 20.5C8.5 22.8 9.2 25.2 11.4 26.8L13.5 26Z" fill="#FFFFFF" stroke="#D5E3F0" strokeWidth="0.6" />
      <circle cx="14.2" cy="23.2" r="1.7" fill="#FDE4C8" stroke="#F4C552" strokeWidth="0.7" />
      <path d="M12.3 25.5L11.2 32.8H16.2L15.4 25.5H12.3Z" fill="#FFFFFF" />
      <path d="M15.2 27.5L17.4 25.8" stroke="#FDE4C8" strokeWidth="1.2" strokeLinecap="round" />
    </g>

    {/* Right flanking angel */}
    <g>
      <path d="M31.5 23L34.8 20.5C35.5 22.8 34.8 25.2 32.6 26.8L30.5 26Z" fill="#FFFFFF" stroke="#D5E3F0" strokeWidth="0.6" />
      <circle cx="29.8" cy="23.2" r="1.7" fill="#FDE4C8" stroke="#F4C552" strokeWidth="0.7" />
      <path d="M28.6 25.5L27.8 32.8H32.8L31.7 25.5H28.6Z" fill="#FFFFFF" />
      <path d="M28.8 27.5L26.6 25.8" stroke="#FDE4C8" strokeWidth="1.2" strokeLinecap="round" />
    </g>

    {/* Central figure: Virgin Mary in red tunic and blue mantle */}
    <g>
      <circle cx="22" cy="17.2" r="3" stroke="#F4C552" strokeWidth="1.1" fill="none" />
      <circle cx="22" cy="17.3" r="1.8" fill="#FDE4C8" />
      {/* Red dress */}
      <path d="M19.5 19.8H24.5L26 33.4H18L19.5 19.8Z" fill="#C8313E" />
      {/* Blue outer mantle draped over shoulders */}
      <path d="M18.6 20.2C19.6 19.4 21 19.3 22 20.2C23 19.3 24.4 19.4 25.4 20.2L26.5 28.5L23.8 27.5V22.8H20.2V27.5L17.5 28.5L18.6 20.2Z" fill="#0B3B78" />
      {/* Gold hem highlight */}
      <path d="M18.8 33.4H25.2" stroke="#F4C552" strokeWidth="0.9" />
    </g>
  </svg>
);
