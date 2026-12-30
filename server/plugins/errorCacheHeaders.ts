/**
 * Nitro doesn't cache error pages itself, but still sends them with the cache header of their route rule.
 */
export default defineNitroPlugin(nitroApp => {
    nitroApp.hooks.hook('beforeResponse', event => {
        if (getResponseStatus(event) >= 400) {
            setResponseHeader(event, 'Cache-Control', 'no-store');
        }
    });
});
