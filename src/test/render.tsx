import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/i18n/LocaleProvider";

const Russian = ({ children }: { children: ReactNode }) => (
  <LocaleProvider locale="ru">{children}</LocaleProvider>
);

export const renderInRussian = (ui: ReactNode) => render(ui, { wrapper: Russian });
