import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  useCases: string;
}

// Tela provisória de cada módulo. Quem assumir o módulo troca pelo componente real.
export function ModulePlaceholder({ title, description, useCases }: ModulePlaceholderProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">Casos de uso:</span>
        <Badge variant="secondary">{useCases}</Badge>
      </CardContent>
    </Card>
  );
}
