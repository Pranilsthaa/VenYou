// Vector outlines keep the supplied VenYou lettering independent of installed fonts.
export function Brand({
  inverse = false,
  className,
}: {
  inverse?: boolean;
  className: string;
}) {
  return (
    <svg
      role="img"
      aria-label="VenYou"
      viewBox="378 157.5 1034 221"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>VenYou</title>
      <path
        className="fill-brand"
        d="M462 157.5a84 84 0 0 0-84 84c0 55 80 136.5 84 136.5s84-81.5 84-136.5a84 84 0 0 0-84-84Z"
      />
      <path
        d="M423.5 205.5 462 251l38.5-45.5M462 251v51"
        fill="none"
        className="stroke-night"
        strokeWidth="21.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g className={inverse ? "fill-cream" : "fill-night"}>
        <path d="M624 193h38.5l36 110 36-110H773l-51.8 147h-45.5Z" />
        <path
          fillRule="evenodd"
          d="M890 290.5H809.5c1.3 14 9.8 21.4 21.6 21.4 10.1 0 15.6-5.1 18.5-11h38.3c-5.7 23.1-27.2 40.9-55.6 40.9-34.5 0-58.8-23-58.8-60.1 0-37 24.1-60.1 58.8-60.1 34.1 0 58.4 22.8 58.4 58.1 0 3.4-.2 7-.7 10.8Zm-36.5-20.4c0-12.3-9.5-19.1-21.7-19.1-11.6 0-20.1 6.8-21.9 19.1Z"
        />
        <path d="M902.5 223.3h35.9v15c7.2-9.8 19.7-16.3 35.4-16.3 26.9 0 44.8 18.4 44.8 49.9V340h-35.9v-63.3c0-15.9-8.4-24.1-22.1-24.1-13.5 0-22.2 8.2-22.2 24.1V340h-35.9Z" />
      </g>
      <g className="fill-brand">
        <path d="M1024.8 193.3h41.1l28.3 60.6 28-60.6h40.4l-50.8 98.8V340h-36.1v-47.9Z" />
        <path
          fillRule="evenodd"
          d="M1223.4 221.6c34.3 0 60.6 23.3 60.6 60.1 0 37.1-26.8 60.1-61 60.1s-60-23-60-60.1c0-36.8 26.5-60.1 60.4-60.1Zm0 31.5c-12.5 0-23.7 9.1-23.7 28.6 0 19.7 10.7 28.5 23.4 28.5 12.5 0 24.2-8.8 24.2-28.5 0-19.5-11.3-28.6-23.9-28.6Z"
        />
        <path d="M1411.4 340h-35.9v-15.7c-7.1 10.3-19.7 17.2-35.3 17.2-27 0-44.9-18.7-44.9-50.2v-68h35.9v63.2c0 15.9 8.4 24.3 22.1 24.3 13.5 0 22.2-8.4 22.2-24.3v-63.2h35.9Z" />
      </g>
    </svg>
  );
}
