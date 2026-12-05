// Written by Astrolay: the types astrolay.config.ts is checked against, and the shared primitives sections can use.
// Astrolay rewrites this file; change astrolay.config.ts instead. No package needed: it's plain TypeScript.

export type TokenGroup = 'color' | 'space' | 'type' | 'radius';
export type Primitive = 'link' | 'media' | 'field' | 'token';

export interface SectionUse {
  min?: number;
  max?: number;
  position?: 'first' | 'last';
}

export interface PageType {
  label?: string;
  sections: Record<string, SectionUse>;
  markup?: boolean;
  seo?: { title?: boolean; description?: boolean };
}

export interface PropRule {
  kind?: Primitive;
  token?: TokenGroup;
  required?: boolean;
  maxLength?: number;
  requires?: string;
}

export interface Section {
  file: string;
  label?: string;
  props?: Record<string, PropRule>;
  groups?: { label: string; props: string[]; min?: number; max?: number }[];
}

export interface SiteModel {
  version: 1;
  site?: { file: string } | { collection: string };
  home: { file: string; type: string };
  pages: { type: string; types?: Record<string, string>; ignore?: string[] };
  articles?: { collection: string; template: string }[];
  taxonomy?: string[];
  media?: string[];
  pageTypes: Record<string, PageType>;
  sections: Record<string, Section>;
  tokens: { files: string[]; color: string[]; space: string[]; type: string[]; radius: string[] };
}

/** The site model. Astrolay reads it without running it: plain values only. */
export function defineConfig(model: SiteModel): SiteModel {
  return model;
}

/** A link: a page on this site by its route ("/about/"), or an outside address ("https://…", "mailto:…"). */
export type Link = string;

/** An image or video with its size, so nothing shifts while it loads. */
export interface Media {
  /** A file in the media folders: "/images/team.jpg" (public/) or an imported asset. */
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** A page's search and social details. Anything left out comes from the Site. */
export interface Seo {
  title?: string;
  description?: string;
  /** A social card image: a file in public/, 1200 × 630. */
  image?: string;
  noindex?: boolean;
}

/** Plain text a person edits. */
export type Field = string;
