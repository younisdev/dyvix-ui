import React, { lazy } from 'react';
import dyvixLogo from './assets/logo.png';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { clear } from 'idb-keyval';

const Links: Record<string, React.LazyExoticComponent<any>> = {
  Modal: lazy(() =>
    import('./component/modal').then((m) => ({ default: m.ModalTest }))
  ),
  Toast: lazy(() =>
    import('./component/toast').then((m) => ({ default: m.ToastTest }))
  ),
  Select: lazy(() =>
    import('./component/select').then((m) => ({ default: m.SelectTest }))
  ),
  Button: lazy(() =>
    import('./component/button').then((m) => ({ default: m.ButtonTest }))
  ),
  File: lazy(() =>
    import('./component/file').then((m) => ({ default: m.FileTest }))
  ),
  Input: lazy(() =>
    import('./component/input').then((m) => ({ default: m.InputTest }))
  ),
  Label: lazy(() =>
    import('./component/label').then((m) => ({ default: m.LabelTest }))
  ),
  Table: lazy(() =>
    import('./component/table').then((m) => ({ default: m.TableTest }))
  ),
  Navigation: lazy(() =>
    import('./component/navigation').then((m) => ({ default: m.NavTest }))
  ),
  Marquee: lazy(() =>
    import('./component/marquee').then((m) => ({ default: m.MarqueeTest }))
  ),
  CommandMenu: lazy(() =>
    import('./component/commandMenu').then((m) => ({
      default: m.CommandMenuTest
    }))
  ),
  ContextMenu: lazy(() =>
    import('./component/contextMenu').then((m) => ({
      default: m.CommandMenuTest
    }))
  ),
  Skeleton: lazy(() =>
    import('./component/skeleton').then((m) => ({
      default: m.SkeletonTest
    }))
  )
};

function App() {
  const [mode, SetMode] = React.useState('Selection');
  const [current, SetCurrent] = React.useState<string | null>(null);
  const SelectionRef = React.useRef(null);
  const logoRef = React.useRef(null);
  const headerRef = React.useRef(null);
  const btnRef = React.useRef<(HTMLButtonElement | null)[]>([]);

  function envClick(sender: string) {
    SetCurrent(sender);
  }

  React.useEffect(() => {
    localStorage.clear(); // Never do in production. Only in development env.
    clear();
  }, []);

  useGSAP(() => {
    let tl = gsap.timeline();

    if (!SelectionRef.current || !logoRef.current) return;

    if (current === null) {
      tl.fromTo(
        logoRef.current,
        { opacity: 0, scale: 0, y: -20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: 'back.inOut' }
      );
      tl.fromTo(
        headerRef.current,
        { opacity: 0, x: -100 },
        { opacity: 1, x: 0, duration: 0.67, ease: 'power2.in' }
      );
      tl.fromTo(
        btnRef.current,
        { opacity: 0, scale: 0.1 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: 'power3.inOut',
          stagger: 0.2
        }
      );
    } else {
      tl.fromTo(
        logoRef.current,
        { opacity: 1, scale: 1, y: 0 },
        { opacity: 0, scale: 0, y: 20, duration: 0.8, ease: 'back.inOut' }
      );
      tl.fromTo(
        headerRef.current,
        { opacity: 1, x: 0 },
        { opacity: 0, x: 100, duration: 0.67, ease: 'power2.in' }
      );
      tl.fromTo(
        btnRef.current,
        { opacity: 1, scale: 1 },
        {
          opacity: 0,
          scale: 0,
          duration: 0.4,
          ease: 'power3.inOut',
          stagger: 0.2,
          onComplete: () => SetMode('Selected')
        }
      );
    }
  }, [current]);

  return (
    <>
      {mode === 'Selection' && (
        <div id="dyvix-test-selection" ref={SelectionRef}>
          <img
            src={dyvixLogo}
            id="dyvix-test-logo"
            loading="lazy"
            ref={logoRef}
          />
          <span id="dyvix-test-header" ref={headerRef}>
            Please Select a Dyvix component to test.
          </span>
          <div id="dyvix-test-btnhldr">
            {Object.keys(Links).map((link, index) => (
              <button
                key={index}
                ref={(ele) => {
                  if (btnRef.current) {
                    btnRef.current[index] = ele;
                  }
                }}
                className="dyvix-test-btn"
                onClick={() => envClick(link)}
              >
                {link}
              </button>
            ))}
          </div>
        </div>
      )}
      {mode === 'Selected' &&
        (() => {
          if (!current) return;
          const Component = Links[current];
          return (
            <ReleaseBenchmark>
              <React.Suspense
                fallback={
                  <div className="dyvix-test-loading">
                    Loading dyvix component...
                  </div>
                }
              >
                <Component />
              </React.Suspense>
            </ReleaseBenchmark>
          );
        })()}
    </>
  );
}

const ReleaseBenchmark = ({ children }: { children: React.ReactNode }) => {
  const [report, setReport] = React.useState<string | null>(null);
  const startTime = React.useRef(performance.now());

  React.useLayoutEffect(() => {
    const endTime = performance.now();
    const total = (endTime - startTime.current).toFixed(3);
    setReport(total);
    startTime.current = performance.now();
    console.log(
      `%c [DYVIX TEST] ${total}ms`,
      'color: #00ffcc; font-weight: bold;'
    );
  }, [children]);

  return (
    <div>
      <div
        style={{
          fontSize: '10px',
          color: '#888',
          position: 'absolute',
          right: '2rem',
          top: '1rem',
          zIndex: 9999999
        }}
      >
        Estimated Render Time:{' '}
        <span style={{ color: '#00ffcc' }}>{report}ms</span>
      </div>
      {children}
    </div>
  );
};
export default App;
