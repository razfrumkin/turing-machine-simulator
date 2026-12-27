import { Contrast } from "lucide-react";
import type { FC } from "react";
import { IconButton } from "@/components/shared";
import { useTheme } from "@/hooks";

interface ThemeButtonProps {}

export const ThemeButton: FC<ThemeButtonProps> = () => {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? "Use the light theme" : "Use the dark theme";

  return (
    <IconButton
      label={label}
      className="grid size-11 shrink-0 place-items-center rounded-control outline-machine-ink hover:bg-key active:bg-key"
      onClick={toggleTheme}
    >
      <Contrast aria-hidden="true" size={20} />
    </IconButton>
  );
};
