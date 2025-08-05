export interface Query {
  id: string;
  name: string;
  siteAddress: string;
  competitors: string[];
  region: string;
  stopWords: string;
  services: {
    keyso: boolean;
    bukvarix: boolean;
    yandexMetrika: boolean;
    yandexWebmaster: boolean;
    ahrefs: boolean;
    searchSuggestions: boolean;
    gsc: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
  folderId: string;
}

export interface QueryFolder {
  id: string;
  name: string;
  queries: Query[];
  isSystem?: boolean; // для системных папок как "Корзина"
}

export interface QueryFormData {
  name: string;
  siteAddress: string;
  competitors: string[];
  region: string;
  stopWords: string;
  services: {
    keyso: boolean;
    bukvarix: boolean;
    yandexMetrika: boolean;
    yandexWebmaster: boolean;
    ahrefs: boolean;
    searchSuggestions: boolean;
    gsc: boolean;
  };
}
