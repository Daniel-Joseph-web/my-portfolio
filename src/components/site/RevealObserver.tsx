"use client";

import { useEffect } from "react";

export function RevealObserver() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, { rootMargin: "0px 0px -54px 0px", threshold: 0.08 });
    const observed = new WeakSet<Element>();
    const observeTree = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((item) => {
        if (observed.has(item)) return;
        observed.add(item);
        observer.observe(item);
      });
    };
    observeTree(document);
    // Content that streams in after mount (async server components inside
    // Suspense) must also be picked up, otherwise it would stay invisible.
    let mutation: MutationObserver | null = null;
    if ("MutationObserver" in window) {
      mutation = new MutationObserver((records) => {
        for (const record of records) {
          record.addedNodes.forEach((node) => {
            if (!(node instanceof HTMLElement)) return;
            if (node.matches("[data-reveal]") && !observed.has(node)) {
              observed.add(node);
              observer.observe(node);
            }
            observeTree(node);
          });
        }
      });
      mutation.observe(document.body, { childList: true, subtree: true });
    }
    return () => {
      observer.disconnect();
      mutation?.disconnect();
    };
  }, []);
  return null;
}
