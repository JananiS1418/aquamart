export default function Logo({ light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="8"
          fill={light ? '#13315C' : '#0B2545'}
        />
        <path
          d="M27.5 18C24.2 13.5 19.3 11.8 14.3 13.2L9.2 10.6L10.8 15.8C9.8 16.5 9.1 17.2 8.5 18C9.1 18.8 9.8 19.5 10.8 20.2L9.2 25.4L14.3 22.8C19.3 24.2 24.2 22.5 27.5 18Z"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="22.5" cy="17.2" r="1.3" fill="#4ADE80" />
        <path
          d="M7 27.5C10.5 26 14 26 17.5 27.5C21 29 24.5 29 29 27.5"
          stroke="#38BDF8"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-heading text-lg font-bold tracking-tight ${
            light ? 'text-white' : 'text-navy-900'
          }`}
        >
          Aqua<span className={light ? 'text-sky-300' : 'text-ocean-600'}>Mart</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-widest uppercase ${
            light ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          Coastal Seafood
        </span>
      </span>
    </span>
  );
}
