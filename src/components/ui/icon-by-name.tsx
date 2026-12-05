import * as React from 'react';
import {
  Code,
  Code2,
  Container,
  Database,
  FileJson,
  FileType,
  Flame,
  GitBranch,
  GitPullRequest,
  Layers,
  Package,
  PaintBucket,
  Paintbrush,
  Palette,
  Server,
  Shield,
  TestTube,
  Zap,
} from 'lucide-react';

type IconComponent = React.ComponentType<{ size?: number; className?: string }>;

const iconRegistry: Record<string, IconComponent> = {
  Code,
  Code2,
  Container,
  Database,
  FileJson,
  FileType,
  Flame,
  GitBranch,
  GitPullRequest,
  Layers,
  Package,
  PaintBucket,
  Paintbrush,
  Palette,
  Server,
  Shield,
  TestTube,
  Zap,
};

/** Render a curated lucide-react icon by name, falling back to Code2. */
export function IconByName({
  name,
  size = 20,
  className,
  fallback,
}: {
  name: string;
  size?: number;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const Icon = iconRegistry[name];
  if (!Icon) {
    if (fallback !== undefined) {
      return <>{fallback}</>;
    }
    return <Code2 size={size} className={className} />;
  }
  return <Icon size={size} className={className} />;
}
