const SKIN_PAGE = /^\/skins\/[\da-f-]{8,36}(?=[/?]|$)/i;

/**
 * Nitro sends the cache header of the route rule with every response, including error pages, which it doesn't cache itself,
 * and pages from its own cache, which browsers would then keep for the full time again.
 */
export default defineNitroPlugin(nitroApp => {
    nitroApp.hooks.hook('beforeResponse', event => {
        // skins can be deleted or made private, so browsers shouldn't keep their pages
        if (getResponseStatus(event) >= 400 || SKIN_PAGE.test(event.path)) {
            setResponseHeader(event, 'Cache-Control', 'no-store');
        }
    });
});
