/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-empty-function */
/// <reference types="vitest/globals" />
import '@testing-library/react';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

/* Node >= 22.4 exposes experimental localStorage/sessionStorage globals that
 * shadow jsdom's implementations. Vitest's getWindowKeys() skips such keys
 * (they are not in its built-in keys list), leaving Node's getters in place —
 * they return undefined unless --localstorage-file is provided. Re-expose
 * jsdom's storages from the JSDOM instance vitest attaches as globalThis.jsdom. */
interface IVitestJSDOMGlobal {
  jsdom?: { window?: { localStorage?: Storage; sessionStorage?: Storage } };
}

const vitestJSDOM = globalThis as typeof globalThis & IVitestJSDOMGlobal;
const jsdomWindow = vitestJSDOM.jsdom?.window;

if (jsdomWindow?.localStorage) {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get: () => jsdomWindow.localStorage,
  });
}

if (jsdomWindow?.sessionStorage) {
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    get: () => jsdomWindow.sessionStorage,
  });
}

const mockWindow = () => {
  const originalGetComputedStyle = window.getComputedStyle.bind(window);
  window.getComputedStyle = (elt) => originalGetComputedStyle(elt);
  window.HTMLElement.prototype.scrollIntoView = () => {};

  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  window.ResizeObserver = ResizeObserver;
};

beforeEach(() => {
  mockWindow();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.resetAllMocks();
  vi.resetModules();
});
