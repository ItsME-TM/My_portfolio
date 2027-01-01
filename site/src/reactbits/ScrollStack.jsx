// Based on ScrollStack from React Bits (https://reactbits.dev), MIT + Commons Clause.
// Changed: pinning uses CSS sticky and native scrolling, so it stays smooth on phones.
import { useEffect, useRef } from "react";

export const ScrollStackItem = ({ children, itemClassName = "" }) => (
  <div className={`scroll-stack-card ${itemClassName}`.trim()}>{children}</div>
);

export default function ScrollStack({ children, itemScale = 0.03, itemStackDistance = 18, baseScale = 0.9 }) {
  const ref = useRef(null);
  useEffect(() => {
    const cards = [...ref.current.children];
    cards.forEach((card, i) => card.style.setProperty("--offset", `${itemStackDistance * i}px`));
    let frame = 0;
    const update = () => {
      frame = 0;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const h = card.offsetHeight;
        const covered = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - card.getBoundingClientRect().top) / h));
        card.style.transform = `scale(${1 - covered * (1 - Math.min(1, baseScale + i * itemScale))})`;
      });
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [itemScale, itemStackDistance, baseScale]);
  return <div className="scroll-stack" ref={ref}>{children}</div>;
}
