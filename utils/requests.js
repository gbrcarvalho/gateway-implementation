export function joinUrl(url, ...paths) {
    for (const path of [...paths]) {
        const endsWithSlash = url.endsWith('/');
        const startsWith = path.startsWith('/');
        if (endsWithSlash && startsWith) {
            const ulast = url.length - 1;
            url = url.substring(0, ulast) + path;
        }
        else if (endsWithSlash && !startsWith) {
            url = url + path;
        }
        else if (!endsWithSlash && startsWith) {
            url = url + path;
        }
        else {
            url = url + '/' + path;
        }
    }
    return url;
}
export class Requests {
    url;
    constructor(url) {
        this.url = url;
    }
    async get(path, queryString) {
        console.log('get: ', joinUrl(this.url, path ?? '/'));
        const res = await fetch(joinUrl(this.url, path ?? '/'), {
            method: 'GET'
        });
        console.log('res: ', res.status);
        return {
            status: res.status,
            data: await res.json()
        };
    }
    async post(path, body) {
        const res = await fetch(joinUrl(this.url, path), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });
        return {
            status: res.status,
            data: await res.json()
        };
    }
}
