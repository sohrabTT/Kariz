import { useEffect } from "react";
import { useLocaleState } from "ra-core";

export const DirectionSync = () => {
  const [locale] = useLocaleState();

  useEffect(() => {
    const dir = locale === "fa" ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
};
