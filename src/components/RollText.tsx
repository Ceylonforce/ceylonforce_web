export default function RollText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`cf-roll ${className}`}>
      <span className="cf-roll__track">
        <span className="cf-roll__line">{text}</span>
        <span className="cf-roll__line" aria-hidden="true">
          {text}
        </span>
      </span>
    </span>
  )
}
