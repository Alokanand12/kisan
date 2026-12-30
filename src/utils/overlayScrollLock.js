let activeLocks = 0;
let savedStyles = null;
let savedScrollPosition = 0;

export function acquireOverlayScrollLock() {
  if (typeof document === 'undefined') return () => {};

  if (activeLocks === 0) {
    const body = document.body;
    const root = document.documentElement;
    const scrollPosition = window.scrollY;
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    const bodyPaddingRight = Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;

    savedStyles = {
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      bodyOverflow: body.style.overflow,
      bodyPaddingRight: body.style.paddingRight,
      rootOverflow: root.style.overflow,
      rootOverscrollBehavior: root.style.overscrollBehavior,
      rootScrollBehavior: root.style.scrollBehavior,
    };
    savedScrollPosition = scrollPosition;

    body.style.position = 'fixed';
    body.style.top = `-${scrollPosition}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${bodyPaddingRight + scrollbarWidth}px`;
    }
    root.style.overflow = 'hidden';
    root.style.overscrollBehavior = 'none';
    root.style.scrollBehavior = 'auto';
  }

  activeLocks += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    activeLocks = Math.max(0, activeLocks - 1);

    if (activeLocks === 0 && savedStyles) {
      const body = document.body;
      const root = document.documentElement;
      body.style.position = savedStyles.bodyPosition;
      body.style.top = savedStyles.bodyTop;
      body.style.left = savedStyles.bodyLeft;
      body.style.right = savedStyles.bodyRight;
      body.style.width = savedStyles.bodyWidth;
      body.style.overflow = savedStyles.bodyOverflow;
      body.style.paddingRight = savedStyles.bodyPaddingRight;
      root.style.overflow = savedStyles.rootOverflow;
      root.style.overscrollBehavior = savedStyles.rootOverscrollBehavior;
      root.style.scrollBehavior = savedStyles.rootScrollBehavior;
      window.scrollTo(0, savedScrollPosition);
      savedStyles = null;
    }
  };
}

