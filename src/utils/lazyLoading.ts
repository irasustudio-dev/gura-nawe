import { createElement, lazy, Suspense, type ComponentType, type LazyExoticComponent, type ReactNode, type RefObject } from 'react';
import { PageLoader } from '../components/shared/Loaders';

/**
 * Lazy loading utility for routes and components
 * Reduces initial bundle size by code splitting
 */

export const loadRoute = (importFunc: () => Promise<{ default: ComponentType<any> }>) => {
  return lazy(importFunc);
};

/**
 * Lazy load with Suspense fallback
 */
export const LazyRoute = ({
  Component,
  fallback,
}: {
  Component: LazyExoticComponent<ComponentType<any>>;
  fallback?: ReactNode;
}) => createElement(Suspense, { fallback: fallback ?? createElement(PageLoader) }, createElement(Component));

/**
 * Pre-load components before they're needed
 */
export const preloadComponent = (importFunc: () => Promise<{ default: ComponentType<any> }>) => {
  importFunc();
};

/**
 * Eager load on user interaction (hover, focus)
 */
export const createInteractiveLazyComponent = (
  importFunc: () => Promise<{ default: ComponentType<any> }>,
) => {
  let component: ComponentType<any> | null = null;

  const preload = () => {
    if (!component) {
      importFunc().then((mod) => {
        component = mod.default;
      });
    }
  };

  return {
    preload,
    Component: lazy(importFunc),
  };
};

/**
 * Intersection Observer for lazy loading
 * Load component when it comes into view
 */
export const createIntersectionLazyComponent = (
  importFunc: () => Promise<{ default: ComponentType<any> }>,
) => {
  let hasBeenInView = false;

  return lazy(async () => {
    if (hasBeenInView) {
      return importFunc();
    }

    return new Promise<{ default: ComponentType<any> }>((resolve) => {
      const checkInterval = setInterval(() => {
        if (hasBeenInView) {
          clearInterval(checkInterval);
          importFunc().then(resolve);
        }
      }, 100);
    });
  });
};

/**
 * Mark component as viewed
 */
export const useIntersectionLazy = (ref: RefObject<HTMLElement>) => {
  if (!ref.current || typeof IntersectionObserver === 'undefined') return;

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      (window as any).__componentInView = true;
      observer.unobserve(entry.target);
    }
  });

  observer.observe(ref.current);
};
