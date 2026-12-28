import { normalizeContentfulUrl } from '../utils/imageUtils';
import { logger } from '../utils/logger';

const SPACE_ID = process.env.REACT_APP_CONTENTFUL_SPACE_ID;
const ACCESS_TOKEN = process.env.REACT_APP_CONTENTFUL_ACCESS_TOKEN;
const CONTENT_TYPE = 'galleryItem';
const CONTENTFUL_CDN_BASE = 'https://cdn.contentful.com';

interface ContentfulAssetLink {
  sys?: {
    id?: string;
  };
  fields?: {
    file?: {
      url?: string;
    };
  };
}

interface ContentfulRawAsset {
  sys: {
    id: string;
  };
  fields?: {
    file?: {
      url?: string;
    };
  };
}

interface ContentfulRawEntry {
  sys: {
    id: string;
  };
  fields: {
    title: string;
    image?: ContentfulAssetLink;
    category: string;
    description?: string;
  };
}

interface ContentfulEntriesResponse {
  items?: ContentfulRawEntry[];
  includes?: {
    Asset?: ContentfulRawAsset[];
  };
}

interface ContentfulItem {
  sys: {
    id: string;
  };
  fields: {
    title: string;
    image: {
      fields: {
        file: {
          url: string;
        };
      };
    };
    category: string;
    description?: string;
  };
}

interface ProcessedItem {
  id: string;
  title: string;
  imageUrl: string;
  category: string;
  description?: string;
}

class ContentfulService {
  private static instance: ContentfulService;
  private spaceId: string;
  private accessToken: string;
  private cachedData: ProcessedItem[] | null = null;
  private loadingPromise: Promise<ProcessedItem[]> | null = null;

  private constructor() {
    if (!SPACE_ID || !ACCESS_TOKEN) {
      throw new Error('Contentful environment variables are not set');
    }

    this.spaceId = SPACE_ID;
    this.accessToken = ACCESS_TOKEN;
  }

  public static getInstance(): ContentfulService {
    if (!ContentfulService.instance) {
      ContentfulService.instance = new ContentfulService();
    }
    return ContentfulService.instance;
  }

  public async getItems(): Promise<ProcessedItem[]> {
    // Return cached data if available
    if (this.cachedData) {
      return this.cachedData;
    }

    // Return existing promise if already loading
    if (this.loadingPromise) {
      return this.loadingPromise;
    }

    // Create new loading promise
    this.loadingPromise = this.fetchItems();
    
    try {
      this.cachedData = await this.loadingPromise;
      return this.cachedData;
    } finally {
      this.loadingPromise = null;
    }
  }

  private async fetchItems(): Promise<ProcessedItem[]> {
    logger.log('ContentfulService: Fetching items from Contentful...');

    try {
      // Direct Content Delivery API fetch avoids bundling the heavy Contentful SDK + axios (~114 KB)
      // Passing access_token as a query parameter also keeps this a CORS simple GET (no OPTIONS preflight).
      const params = new URLSearchParams({
        content_type: CONTENT_TYPE,
        limit: '100',
        include: '1',
        access_token: this.accessToken,
      });
      const url = `${CONTENTFUL_CDN_BASE}/spaces/${encodeURIComponent(this.spaceId)}/environments/master/entries?${params.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Contentful API request failed with status ${response.status}`);
      }

      const data: ContentfulEntriesResponse = await response.json();

      const assetUrlById = new Map<string, string>();
      if (data.includes?.Asset) {
        for (const asset of data.includes.Asset) {
          const fileUrl = asset.fields?.file?.url;
          if (asset.sys?.id && fileUrl) {
            assetUrlById.set(asset.sys.id, fileUrl);
          }
        }
      }

      const items: ProcessedItem[] = [];
      for (const item of data.items ?? []) {
        const rawImageUrl =
          item.fields?.image?.fields?.file?.url ??
          (item.fields?.image?.sys?.id ? assetUrlById.get(item.fields.image.sys.id) : undefined);

        if (!rawImageUrl) continue;

        items.push({
          id: item.sys.id,
          title: item.fields.title,
          imageUrl: normalizeContentfulUrl(rawImageUrl),
          category: item.fields.category,
          description: item.fields.description,
        });
      }

      // Sort items alphabetically by title
      items.sort((a, b) => a.title.localeCompare(b.title));

      logger.log('ContentfulService: Successfully fetched', items.length, 'items');

      return items;
    } catch (error) {
      console.error('ContentfulService: Error fetching items:', error);
      throw error;
    }
  }

  public getCategories(items: ProcessedItem[]): string[] {
    return Array.from(new Set(items.map(item => item.category))).sort();
  }

  public createRoundRobinOrder(items: ProcessedItem[], maxItems = Infinity, reverseOrder = false): ProcessedItem[] {
    const categories = this.getCategories(items);
    
    // Group items by category
    const itemsByCategory = new Map<string, ProcessedItem[]>();
    items.forEach(item => {
      if (!itemsByCategory.has(item.category)) {
        itemsByCategory.set(item.category, []);
      }
      itemsByCategory.get(item.category)!.push(item);
    });

    // If reverse order is requested, reverse the items within each category
    if (reverseOrder) {
      itemsByCategory.forEach((categoryItems) => {
        categoryItems.reverse();
      });
    }

    // Find the maximum number of items in any category
    let maxItemsPerCategory = 0;
    categories.forEach(category => {
      const categoryItems = itemsByCategory.get(category);
      if (categoryItems) {
        maxItemsPerCategory = Math.max(maxItemsPerCategory, categoryItems.length);
      }
    });

    // Create round-robin order
    const roundRobinItems: ProcessedItem[] = [];
    for (let round = 0; round < maxItemsPerCategory && roundRobinItems.length < maxItems; round++) {
      categories.forEach(category => {
        if (roundRobinItems.length >= maxItems) return;
        
        const categoryItems = itemsByCategory.get(category);
        if (categoryItems && categoryItems[round]) {
          roundRobinItems.push(categoryItems[round]);
        }
      });
    }

    return roundRobinItems;
  }

  public clearCache(): void {
    this.cachedData = null;
    this.loadingPromise = null;
  }
}

export default ContentfulService;
export type { ProcessedItem, ContentfulItem };