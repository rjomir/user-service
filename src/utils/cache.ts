import NodeCache from "node-cache";

class CacheManager {
    private cache: NodeCache;

    constructor(ttlSeconds: number = 600) {
        this.cache = new NodeCache({
            stdTTL: ttlSeconds,
            checkperiod: ttlSeconds * 0.2,
            useClones: false,
        });
    }

    get<T>(key: string): T | undefined {
        return this.cache.get<T>(key);
    }

    set<T>(key: string, value: T, ttl?: number): boolean {
        return this.cache.set(key, value, ttl ?? 600);
    }

    del(keys: string | string[]): number {
        return this.cache.del(keys);
    }

    flush(): void {
        this.cache.flushAll();
    }

    invalidateByPrefix(prefix: string): void {
        const keys = this.cache.keys();
        const keysToDelete = keys.filter((key) => key.startsWith(prefix));
        if (keysToDelete.length > 0) {
            this.cache.del(keysToDelete);
        }
    }
}

export const cacheManager = new CacheManager();
