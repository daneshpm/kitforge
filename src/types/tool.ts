import type { ComponentType, LazyExoticComponent } from 'react';

export type CategoryId =
  | 'images'
  | 'pdf'
  | 'developer'
  | 'data'
  | 'text'
  | 'design'
  | 'utilities'
  | 'business'
  | 'security'
  | 'files'
  | 'media'
  | 'social'
  | 'career';

export type ToolStatus = 'implemented' | 'beta';

export interface ToolCategory {
  id: CategoryId;
  name: string;
  description: string;
  iconName: string;
  accentClass: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  iconName: string;
  route: string;
  tags: string[];
  status: ToolStatus;
  popular?: boolean;
  featured?: boolean;
  acceptsFiles?: boolean;
  acceptedMimeTypes?: string[];
  acceptedExtensions?: string[];
  component: LazyExoticComponent<ComponentType<{ tool: ToolDefinition }>>;
}

export interface RecentToolEntry {
  id: string;
  timestamp: number;
}

export interface RecentFileMeta {
  id: string;
  name: string;
  size: number;
  type: string;
  toolId: string;
  timestamp: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';
