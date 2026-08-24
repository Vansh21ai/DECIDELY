import Icon from "../Icon.jsx";

/**
 * InfoCard — one small summary card, reused for every summary tile via props.
 */
export default function InfoCard({
  label,
  value,
  note,
  icon = "info",
  accent = "blue",
  delay = 0,
  onClick,
}) {
  return (
    <article
      className="info-card"
      style={{
        animationDelay: `${delay}ms`,
        cursor: onClick ? "pointer" : "default",
      }}
      onClick={onClick}
    >
      <div className="info-card__top">
        <span className="info-card__label">{label}</span>
        <span className={`info-card__icon info-card__icon--${accent}`} aria-hidden="true">
          <Icon name={icon} className="icon" />
        </span>
      </div>
      <p className="info-card__value">{value}</p>
      <p className="info-card__note">{note}</p>
    </article>
  );
}