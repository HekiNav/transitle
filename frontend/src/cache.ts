export function cachePromise<Args extends unknown[], T>(fn: (...args: Args) => Promise<T>,getKey: (...args: Args) => string = (...args) => JSON.stringify(args)) {
    const cache = new Map<string, Promise<T>>()

    return (...args: Args): Promise<T> => {
        const key = getKey(...args)
        let promise = cache.get(key)
        if (!promise) {
            promise = fn(...args)
            cache.set(key, promise)
        }
        return promise
    }
}