const BrandLogo = ({ size = 'md', light = false, showTagline = false }) => {
  const iconSizes = {
    sm: 'w-8 h-8 sm:w-9 sm:h-9',
    md: 'w-9 h-9 sm:w-11 sm:h-11',
    lg: 'w-14 h-14 sm:w-16 sm:h-16',
  };

  const titleSizes = {
    sm: 'text-base sm:text-lg tracking-[0.14em] sm:tracking-[0.18em]',
    md: 'text-base sm:text-xl md:text-2xl tracking-[0.14em] sm:tracking-[0.2em]',
    lg: 'text-2xl sm:text-3xl tracking-[0.2em]',
  };

  return (
    <div className="inline-flex items-center gap-2 sm:gap-3 select-none">
      <svg
        viewBox="0 0 120 120"
        className={`${iconSizes[size]} flex-shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="auraEmblemGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E4C682" />
            <stop offset="50%" stopColor="#B89146" />
            <stop offset="100%" stopColor="#8A6727" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#auraEmblemGold)" strokeLinecap="round" strokeLinejoin="round">
          <path d="M56 18 C34 20 20 38 22 60 C24 78 36 92 52 95" strokeWidth="3.5" />
          <path d="M64 18 C86 20 100 38 98 60 C96 78 84 92 68 95" strokeWidth="3.5" />
          <path d="M24 44 C15 50 13 64 20 75" strokeWidth="2.5" />
          <path d="M28 33 C18 37 12 49 15 61" strokeWidth="2" />
          <path d="M35 24 C24 27 17 36 18 47" strokeWidth="1.8" />
          <path d="M96 44 C105 50 107 64 100 75" strokeWidth="2.5" />
          <path d="M92 33 C102 37 108 49 105 61" strokeWidth="2" />
          <path d="M85 24 C96 27 103 36 102 47" strokeWidth="1.8" />
          <path d="M62 27 L40 88" strokeWidth="5.5" />
          <path d="M62 27 L81 88" strokeWidth="6" />
          <path d="M34 75 C46 63 68 61 86 76" strokeWidth="4.2" />
          <path d="M34 75 C39 83 52 84 62 74" strokeWidth="2.6" />
        </g>
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-editorial font-semibold uppercase whitespace-nowrap ${titleSizes[size]} ${
            light ? 'text-[#DFC484]' : 'text-[#191614]'
          }`}
        >
          Aura Styles
        </span>
        {showTagline && (
          <span
            className={`hidden sm:block text-[9px] uppercase tracking-[0.24em] mt-1 font-medium whitespace-nowrap ${
              light ? 'text-[#B89146]' : 'text-[#8C6A2B]'
            }`}
          >
            Fashion • Grace • Elegance
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
