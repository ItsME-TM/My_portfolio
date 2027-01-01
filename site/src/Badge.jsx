import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import front from "./assets/badge-front.webp";

const Lanyard = lazy(() => import("./reactbits/Lanyard.jsx"));

// If 3D isn't available, the flat badge simply stays.
class Safe extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Badge({ still }) {
  const ref = useRef(null);
  const [load, setLoad] = useState(false);
  const [active, setActive] = useState(true);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setReady(false), []);

  useEffect(() => {
    if (still) return;
    const start = () => setLoad(true);
    const idle = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 600);
    const seen = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    seen.observe(ref.current);
    return () => { seen.disconnect(); window.cancelIdleCallback ? cancelIdleCallback(idle) : clearTimeout(idle); };
  }, [still]);

  return (
    <div className={"badge" + (ready ? " ready" : "")} ref={ref}>
      <img src={front} alt="Name badge with a photo of Thushan Malaka, computer engineer" width="780" height="1089" />
      {load && (
        <Safe onFail={onFail}>
          <Suspense fallback={null}>
            <Lanyard position={[0, 0, 14.2]} active={active} onReady={onReady} />
          </Suspense>
        </Safe>
      )}
    </div>
  );
}
