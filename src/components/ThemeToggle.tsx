import { Switch } from "@/components/ui/switch";
import { useThemeToggle } from "@/hooks/useThemeToggle";

export function ThemeToggle() {
  const { isRedTheme, toggleTheme } = useThemeToggle();

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground hidden sm:block">
        {isRedTheme ? 'Principal' : 'Alternativo'}
      </span>
      <Switch
        checked={isRedTheme}
        onCheckedChange={toggleTheme}
        className="data-[state=checked]:bg-destructive data-[state=unchecked]:bg-primary"
      />
    </div>
  );
}
