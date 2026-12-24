import { useLayoutEffect } from "react";

// Paints the whole page (html background, header) in a power class colour, or
// "plain" for white. A layout effect, so view transitions capture the new colour.
export function useGround(ground = "send") {
  useLayoutEffect(() => {
    document.documentElement.dataset.ground = ground;
    const color = getComputedStyle(document.documentElement).getPropertyValue(`--color-${ground}`).trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color || "#ffffff");
  }, [ground]);
}
