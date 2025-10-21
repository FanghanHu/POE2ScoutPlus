/*
    intercept fetch requests to /api/items/{category}/ and then pull recent trade data from every single item, analyze the data and highlight items that are good deals
*/
(function() {
    const originalFetch = globalThis.fetch;
    if (!originalFetch) return;

    globalThis.fetch = async function(input, init) {
        const url = typeof input === 'string' ? input : (input && input.url);

        // call original fetch
        const response = await originalFetch(input, init);

        // check if the URL matches the pattern, only intercepting /api/items/{category}/
        if(new RegExp('\/api\/items\/[a-zA-Z]+\/').test(url)) {
            // clone so we can read the body without consuming the original response
            const clone = response.clone();
            
            (async () => {
                try {
                    const ct = (clone.headers.get('content-type') || '').toLowerCase();
                    let body;
                    if (ct.includes('application/json')) {
                        body = await clone.json();
                    } else {
                        body = await clone.text();
                    }
                    console.log('fetch intercepted:', { url, status: clone.status, statusText: clone.statusText, body });
                } catch (err) {
                    console.log('fetch intercepted: failed to read body', { url, status: clone.status, error: err });
                }
            })();
        }

        // return the original response to the caller
        return response;
    };
})();