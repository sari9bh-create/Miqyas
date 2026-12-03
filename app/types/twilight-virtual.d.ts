declare module 'virtual:twilight/theme-translations' {
  const themeTranslations: Record<string, Record<string, string>>;
  export default themeTranslations;
}

declare module 'virtual:twilight/schema' {
  interface DevSchemaOption {
    label: string;
    value: string;
  }
  interface DevSchemaField {
    id: string;
    label: string;
    kind:
      | 'toggle'
      | 'select'
      | 'text'
      | 'textarea'
      | 'number'
      | 'image'
      | 'collection'
      | 'entities'
      | 'link'
      | 'readonly';
    default: unknown;
    options?: DevSchemaOption[];
    note?: string;
    description?: string;
    placeholder?: string;
    min?: number;
    max?: number;
    fields?: DevSchemaField[];
    itemLabel?: string;
    source?: 'products' | 'categories' | 'brands';
    multiple?: boolean;
    linkSources?: DevSchemaOption[];
    conditions?: { id: string; operation: string; value: unknown }[];
  }
  interface DevSchemaComponent {
    path: string;
    key?: string;
    title: string;
    titles?: Record<string, string>;
    image?: string;
    icon?: string;
    fields: DevSchemaField[];
  }
  interface DevPreviewBlock {
    id: string;
    path: string;
    fields: Record<string, unknown>;
  }
  interface DevPreviewState {
    enabled: boolean;
    settings: Record<string, unknown>;
    layout: DevPreviewBlock[] | null;
  }
  interface DevSchema {
    themeName?: Record<string, string>;
    settings: DevSchemaField[];
    components: DevSchemaComponent[];
    settingsDefaults: Record<string, unknown>;
    componentDefaults: Record<string, Record<string, unknown>>;
    blockDefaults?: Record<string, Record<string, unknown>>;
    preview?: DevPreviewState | null;
  }
  const schema: DevSchema;
  export default schema;
}
