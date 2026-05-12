import '@testing-library/jest-dom';
import { vi } from 'vitest';
import React from 'react';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: (_target, tag: string) => {
      return ({ children, animate, initial, exit, transition, whileHover, whileTap, layoutId, ...rest }: any) =>
        React.createElement(tag, rest, children);
    },
  }),
  AnimatePresence: ({ children }: any) => children,
  useScroll: () => ({ scrollYProgress: { get: () => 0 } }),
  useTransform: (_v: any, _i: any, o: any) => ({ get: () => o[0] }),
  useAnimation: () => ({ start: vi.fn() }),
  useInView: () => true,
}));

// Mock react-router-dom navigations
vi.mock('react-router-dom', async (importOriginal) => {
  const actual: any = await importOriginal();
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useParams:   () => ({ id: 'test-id-123', guestId: 'guest-id-123' }),
  };
});

// Suppress React act() warnings
const originalError = console.error.bind(console.error);
beforeAll(() => {
  console.error = (...args: any[]) => {
    if (typeof args[0] === 'string' && (
      args[0].includes('Warning:') ||
      args[0].includes('act(') ||
      args[0].includes('ReactDOM.render')
    )) return;
    originalError(...args);
  };
});
afterAll(() => { console.error = originalError; });

// Polyfill ResizeObserver (needed by recharts in jsdom)
global.ResizeObserver = class ResizeObserver {
  observe()   {}
  unobserve() {}
  disconnect(){}
};

// Polyfill SVGElement methods used by recharts
Object.defineProperty(window, 'SVGElement', {
  writable: true,
  value: class SVGElement extends Element {
    getBBox() { return { x:0, y:0, width:0, height:0 }; }
  },
});

// Mock recharts to avoid SVG rendering issues in jsdom
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: any) => React.createElement('div', { 'data-testid':'recharts-container' }, children),
  AreaChart:  ({ children }: any) => React.createElement('div', {}, children),
  BarChart:   ({ children }: any) => React.createElement('div', {}, children),
  PieChart:   ({ children }: any) => React.createElement('div', {}, children),
  Area:       () => null,
  Bar:        () => null,
  Pie:        () => null,
  Cell:       () => null,
  XAxis:      () => null,
  YAxis:      () => null,
  CartesianGrid: () => null,
  Tooltip:    () => null,
  Legend:     () => null,
}));
