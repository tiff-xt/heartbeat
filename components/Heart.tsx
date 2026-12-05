export default function Heart({
  on = false,
  size = 30,
  burst = false,
}: {
  on?: boolean;
  size?: number;
  /** sparkle burst when it fills in */
  burst?: boolean;
}) {
  return (
    <span className={`hw${on ? " on" : ""}${burst ? " burst" : ""}`} aria-hidden>
      <svg className={on ? "heart on" : "heart"} width={size} height={size} viewBox="0 0 24 24">
        <path d="M12 20.7l-1.3-1.2C5.4 14.7 2 11.6 2 7.9 2 4.9 4.4 2.6 7.4 2.6c1.7 0 3.4.8 4.6 2.1 1.2-1.3 2.9-2.1 4.6-2.1 3 0 5.4 2.3 5.4 5.3 0 3.7-3.4 6.8-8.7 11.6L12 20.7z" />
      </svg>
    </span>
  );
}
