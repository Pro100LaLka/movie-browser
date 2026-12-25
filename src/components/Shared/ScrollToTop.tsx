import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

function ScrollToTop() {
  const { pathname } = useLocation();
  const navType = useNavigationType();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (pathname !== previousPath.current && navType !== "POP") {
      window.scrollTo(0, 0);
    }
    previousPath.current = pathname;
  }, [pathname, navType]);

  return null;
}

export default ScrollToTop;
