import { useEffect, useRef } from 'react';

/** Entrada escalonada por letra; conserva palabras completas al ajustar líneas. */
export default function AnimatedText({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !('IntersectionObserver' in window)) return;
    element.classList.add('motion-ready');
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.classList.add('is-visible');
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  let letter = 0;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className={`motion-text ${className}`}>
        {text.split(/(\s+)/).map((part, wordIndex) => (
          /^\s+$/.test(part) ? ' ' : (
            <span key={wordIndex} className="motion-word">
              {Array.from(part).map((character, index) => {
                const offset = letter++;
                return <span key={index} className="motion-letter" style={{ animationDelay: `${delay + offset * 28}ms` }}>{character}</span>;
              })}
            </span>
          )
        ))}
      </span>
    </>
  );
}
