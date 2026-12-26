import {
  Atom,
  Boxes,
  Braces,
  Code2,
  Cpu,
  Database,
  FileCode,
  GitBranch,
  GraduationCap,
  Layers,
  Layout,
  MapPin,
  Network,
  Palette,
  Server,
  Sparkles,
  Terminal,
  Workflow,
} from 'lucide-react';

/**
 * Shared Lucide icon registry mapped by data key strings.
 * Avoids duplicating icon import tables across components.
 */
export const ICON_MAP = {
  atom: Atom,
  boxes: Boxes,
  braces: Braces,
  code: Code2,
  code2: Code2,
  cpu: Cpu,
  database: Database,
  fileCode: FileCode,
  gitBranch: GitBranch,
  graduationCap: GraduationCap,
  layers: Layers,
  layout: Layout,
  mapPin: MapPin,
  network: Network,
  palette: Palette,
  server: Server,
  sparkles: Sparkles,
  terminal: Terminal,
  workflow: Workflow,
};

export function getIcon(name, fallback = Sparkles) {
  return ICON_MAP[name] || fallback;
}
