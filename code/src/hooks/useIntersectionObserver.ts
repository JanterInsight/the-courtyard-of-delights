import { useEffect, useRef, useState } from 'react';

export interface UseIntersectionObserverOptions {
  threshold?: number;
  rootMargin?: string;
}

/** Callback invoked when an observed element enters the viewport. */
type IntersectionCallback = () => void;

/**
 * Shared IntersectionObserver registry. Observers are keyed by
 * `threshold:rootMargin` and reused by every element that needs the
 * same configuration, so a page with dozens of Reveal wrappers
 * only creates a handful of observers instead of one per element.
 */
class IntersectionObserverRegistry {
  private static instance: IntersectionObserverRegistry;

  /** Observers keyed by `threshold:rootMargin`. */
  private observers = new Map<string, IntersectionObserver>();

  /** element -> key -> callbacks waiting for that element to intersect. */
  private elementCallbacks = new Map<Element, Map<string, Set<IntersectionCallback>>>();

  private constructor() {}

  static getInstance(): IntersectionObserverRegistry {
    if (!IntersectionObserverRegistry.instance) {
      IntersectionObserverRegistry.instance = new IntersectionObserverRegistry();
    }
    return IntersectionObserverRegistry.instance;
  }

  private keyFor(threshold: number, rootMargin: string): string {
    return `${threshold}:${rootMargin}`;
  }

  private createObserver(
    key: string,
    threshold: number,
    rootMargin: string
  ): IntersectionObserver {
    const registry = this;
    return new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const keyMap = registry.elementCallbacks.get(entry.target);
        if (!keyMap) continue;
        const callbacks = keyMap.get(key);
        if (!callbacks) continue;
        for (const callback of callbacks) {
          callback();
        }
      }
    }, { threshold, rootMargin });
  }

  observe(
    element: Element,
    threshold: number,
    rootMargin: string,
    callback: IntersectionCallback
  ): () => void {
    const key = this.keyFor(threshold, rootMargin);

    // Register the callback for this element.
    let keyMap = this.elementCallbacks.get(element);
    if (!keyMap) {
      keyMap = new Map();
      this.elementCallbacks.set(element, keyMap);
    }
    let callbacks = keyMap.get(key);
    if (!callbacks) {
      callbacks = new Set();
      keyMap.set(key, callbacks);
    }
    callbacks.add(callback);

    // Reuse or create the shared observer for this configuration.
    let observer = this.observers.get(key);
    if (!observer) {
      observer = this.createObserver(key, threshold, rootMargin);
      this.observers.set(key, observer);
    }
    observer.observe(element);

    return () => this.unobserve(element, key, callback);
  }

  private unobserve(
    element: Element,
    key: string,
    callback: IntersectionCallback
  ): void {
    const keyMap = this.elementCallbacks.get(element);
    if (!keyMap) return;

    const callbacks = keyMap.get(key);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        keyMap.delete(key);
      }
    }
    if (keyMap.size === 0) {
      this.elementCallbacks.delete(element);
    }

    // Disconnect the shared observer only when no element needs it anymore.
    let keyInUse = false;
    for (const map of this.elementCallbacks.values()) {
      if (map.has(key)) {
        keyInUse = true;
        break;
      }
    }
    if (!keyInUse) {
      const observer = this.observers.get(key);
      if (observer) {
        observer.disconnect();
        this.observers.delete(key);
      }
    }
  }
}

/**
 * Observes when an element enters the viewport using a shared
 * IntersectionObserver registry. `hasIntersected` stays true after
 * the first intersection.
 */
export function useIntersectionObserver<T extends HTMLElement = HTMLElement>(
  options: UseIntersectionObserverOptions = {}
) {
  const { threshold = 0.1, rootMargin = '0px' } = options;
  const [hasIntersected, setHasIntersected] = useState(false);
  const targetRef = useRef<T>(null);

  useEffect(() => {
    const element = targetRef.current;
    if (!element || hasIntersected) return;

    let unobserve!: () => void;

    unobserve = IntersectionObserverRegistry.getInstance().observe(
      element,
      threshold,
      rootMargin,
      () => {
        setHasIntersected(true);
        // The element already intersected: stop observing it.
        unobserve();
      }
    );

    return unobserve;
  }, [threshold, rootMargin, hasIntersected]);

  return { targetRef, hasIntersected };
}