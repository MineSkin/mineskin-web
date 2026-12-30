import type { RuntimeConfig } from "nuxt/schema";
import type { MineSkinResponse } from "~/types/MineSkinResponse";
import type { SkinResponse } from "~/types/SkinResponse";
import type { SkinListResponse } from "~/types/SkinListResponse";
import type { GenerateJobResponse } from "~/types/GenerateJobResponse";
import type { JobListResponse } from "~/types/JobListResponse";
import type { UserValidation } from "~/types/UserValidation";
import { type SkinInfo2, type SkinVisibility2, TagVoteType } from "@mineskin/types";
import type { BasicCreditInfo } from "~/types/BasicCreditInfo";
import type { CapeListResponse, UserCapeListResponse } from "~/types/CapeListResponse";
import type { GenerateOptions } from "~/types/GenerateOptions";
import type { CollectionResponse, CollectionListResponse, CollectionSkinListResponse } from "~/types/Collection";
import type { GenerateResponse } from "~/types/GenerateResponse";
import type { SkinUser } from "~/types/SkinUser";
import { useSkinStore } from "~/stores/skins";

const INIT: RequestInit = {
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'MineSkin-User-Agent': 'MineSkin-Web'
    }
}

export class MineSkinAPI {

    BASE: string = '';

    authed: boolean = false;

    constructor(readonly nuxtApp: any, readonly config: RuntimeConfig) {
        this.BASE = config.public.hosts.mineskin;
        console.debug('API base', this.BASE);
    }

    setAuthed(authed: boolean) {
        this.authed = authed;
        console.debug('API authed', this.authed);
    }

    public generate = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async upload(file: File, options: GenerateOptions): Promise<SkinResponse> {
            const formData = new FormData();
            formData.append('file', file);
            if (options.visibility) {
                formData.append('visibility', options.visibility);
            }
            if (options.variant) {
                formData.append('variant', options.variant);
            }
            if (options.name) {
                formData.append('name', options.name);
            }
            if (options.cape) {
                formData.append('cape', options.cape);
            }
            if (options.collection) {
                formData.append('collection', options.collection);
            }
            return this.api.request(`/v2/generate`, {
                headers: {},
                method: 'POST',
                body: formData
            });
        }

        public async url(url: string, options: GenerateOptions): Promise<SkinResponse> {
            const body: any = {
                url
            };
            if (options.visibility) {
                body['visibility'] = options.visibility;
            }
            if (options.variant) {
                body['variant'] = options.variant;
            }
            if (options.name) {
                body['name'] = options.name;
            }
            if (options.cape) {
                body['cape'] = options.cape;
            }
            if (options.collection) {
                body['collection'] = options.collection;
            }
            return this.api.request(`/v2/generate`, {
                ...INIT,
                method: 'POST',
                body: JSON.stringify(body)
            });
        }

    }(this);

    public queue = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async upload(file: File, options: GenerateOptions): Promise<GenerateJobResponse> {
            const formData = new FormData();
            formData.append('file', file);
            if (options.visibility) {
                formData.append('visibility', options.visibility);
            }
            if (options.variant) {
                formData.append('variant', options.variant);
            }
            if (options.name) {
                formData.append('name', options.name);
            }
            if (options.cape) {
                formData.append('cape', options.cape);
            }
            if (options.collection) {
                formData.append('collection', options.collection);
            }
            return this.api.request(`/v2/queue`, {
                headers: {},
                method: 'POST',
                body: formData
            });
        }

        public async url(url: string, options: GenerateOptions): Promise<GenerateJobResponse> {
            const body: any = {
                url
            };
            if (options.visibility) {
                body['visibility'] = options.visibility;
            }
            if (options.variant) {
                body['variant'] = options.variant;
            }
            if (options.name) {
                body['name'] = options.name;
            }
            if (options.cape) {
                body['cape'] = options.cape;
            }
            if (options.collection) {
                body['collection'] = options.collection;
            }
            return this.api.request(`/v2/queue`, {
                ...INIT,
                method: 'POST',
                body: JSON.stringify(body)
            });
        }

        public async user(user: string, options: GenerateOptions): Promise<GenerateJobResponse> {
            const body: any = {
                user
            };
            if (options.visibility) {
                body['visibility'] = options.visibility;
            }
            if (options.variant) {
                body['variant'] = options.variant;
            }
            if (options.name) {
                body['name'] = options.name;
            }
            if (options.collection) {
                body['collection'] = options.collection;
            }
            return this.api.request(`/v2/queue`, {
                ...INIT,
                method: 'POST',
                body: JSON.stringify(body)
            });
        }

        public async list(options?: Partial<RequestOptions>): Promise<JobListResponse> {
            return this.api.request(`/v2/queue`, {
                ...INIT,
                credentials: 'include'
            }, options);
        }

        public async get(jobId: string, options?: Partial<RequestOptions>): Promise<GenerateJobResponse> {
            return this.api.request(`/v2/queue/${ jobId }?t=${ Math.round(Date.now() / 1000) }`, INIT, options);
        }

    }(this);

    public skins = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async list(after?: string, size?: number, filter?: string, mode: '' | 'latest' | 'popular' | 'random' = '', options?: Partial<RequestOptions>): Promise<SkinListResponse> {
            const params = new URLSearchParams();
            if (after) {
                params.set('after', after);
            }
            if (size) {
                params.set('size', size.toString());
            }
            if (filter) {
                params.set('filter', filter);
            }
            if (mode === 'latest') {
                mode = '';
            }
            return this.api.request(`/v2/skins/${ mode }?${ params.toString() }`, INIT, options);
        }

        /**
         * Asks whether a search term is blocked, without running the search.
         * Returns null when the answer is unknown: request failed, invalid filter (400), or an older API without
         * the endpoint.
         */
        public async checkSearch(filter: string): Promise<boolean | null> {
            try {
                const response = await this.api.request<'blocked', boolean, MineSkinResponse<'blocked', boolean>>(`/v2/skins/search/check?filter=${ encodeURIComponent(filter) }`, INIT, {silent: true});
                return typeof response?.blocked === 'boolean' ? response.blocked : null;
            } catch (e) {
                console.warn('Search check failed', e);
                return null;
            }
        }

        public async get(uuid: string, options?: Partial<RequestOptions>): Promise<SkinResponse> {
            return this.api.request(`/v2/skins/${ uuid }`, INIT, options);
        }

        public async getUser(uuid: string): Promise<GenerateResponse<'user', SkinUser>> {
            return this.api.request(`/v2/skins/${ uuid }/user`, INIT, {silent: true});
        }

        public async update(uuid: string, data: { name?: string; visibility?: SkinVisibility2; }) {
            return this.api.request(`/v2/skins/${ uuid }`, {
                ...INIT,
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }

        public async delete(uuid: string) {
            return this.api.request(`/v2/skins/${ uuid }`, {
                ...INIT,
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
        }

        public async trackView(uuid: string, turnstileToken: string) {
            return this.api.request(`/v2/skins/${ uuid }/interactions/views`, {
                ...INIT,
                method: 'POST',
                headers: {
                    'Turnstile-Token': turnstileToken,
                    'Content-Type': 'application/json'
                }
            })
        }

        public async likeSkin(uuid: string, turnstileToken: string) {
            return this.api.request(`/v2/skins/${ uuid }/interactions/views`, {
                ...INIT,
                method: 'POST',
                headers: {
                    'Turnstile-Token': turnstileToken,
                    'Content-Type': 'application/json'
                }
            })
        }

        public async getMeta(uuid: string, options?: Partial<RequestOptions>) {
            return this.api.request(`/v2/skins/${ uuid }/meta`, INIT, options);
        }

        public async listSimilar(uuid: string) {
            return this.api.request(`/v2/skins/${ uuid }/similar`, {
                ...INIT
            }, {silent: true});
        }

        public async getTags(uuid: string) {
            return this.api.request(`/v2/skins/${ uuid }/tags`, {
                ...INIT,
                credentials: 'include'
            });
        }

        public async voteTag(uuid: string, tag: string, vote: TagVoteType, turnstileToken: string) {
            return this.api.request(`/v2/skins/${ uuid }/tags`, {
                ...INIT,
                method: 'POST',
                headers: {
                    'Turnstile-Token': turnstileToken,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({tag, vote})
            })
        }

        public async reportSkin(uuid: string, reason: string, turnstileToken: string) {
            return this.api.request(`/v2/skins/${ uuid }/report`, {
                ...INIT,
                method: 'POST',
                headers: {
                    'Turnstile-Token': turnstileToken,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({reason})
            })
        }

    }(this);

    public collections = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async get(uuid: string): Promise<CollectionResponse> {
            return this.api.request(`/v2/collections/${ uuid }`, {
                ...INIT,
                credentials: 'include'
            }, {silent: true});
        }

        public async create(data: { name: string; visibility?: SkinVisibility2; }): Promise<CollectionResponse> {
            return this.api.request(`/v2/collections`, {
                ...INIT,
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }

        public async update(uuid: string, data: { name?: string; visibility?: SkinVisibility2; }): Promise<CollectionResponse> {
            return this.api.request(`/v2/collections/${ uuid }`, {
                ...INIT,
                method: 'PATCH',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        }

        public async delete(uuid: string) {
            return this.api.request(`/v2/collections/${ uuid }`, {
                ...INIT,
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
        }

        public async skins(uuid: string, after?: string, size?: number): Promise<CollectionSkinListResponse> {
            const params = new URLSearchParams();
            if (after) {
                params.set('after', after);
            }
            if (size) {
                params.set('size', size.toString());
            }
            return this.api.request(`/v2/collections/${ uuid }/skins?${ params.toString() }`, {
                ...INIT,
                credentials: 'include'
            });
        }

        public async addSkin(uuid: string, skin: string): Promise<MineSkinResponse<'added', boolean>> {
            return this.api.request(`/v2/collections/${ uuid }/skins`, {
                ...INIT,
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({skin})
            });
        }

        public async removeSkin(uuid: string, skin: string): Promise<MineSkinResponse<'removed', boolean>> {
            return this.api.request(`/v2/collections/${ uuid }/skins/${ skin }`, {
                ...INIT,
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
        }

    }(this);

    public capes = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async list(): Promise<CapeListResponse> {
            return this.api.request(`/v2/capes`, INIT);
        }
    }(this);

    public validate = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async name(name: string): Promise<UserValidation> {
            //TODO: update this route
            if (!name) {
                return {
                    valid: false
                };
            }
            return fetch(`${ this.api.BASE }/validate/name/${ name }`, INIT)
                .then(res => res.json());
        }

        public async uuid(uuid: string): Promise<UserValidation> {
            //TODO: update this route
            if (!uuid) {
                return {
                    valid: false
                };
            }
            return fetch(`${ this.api.BASE }/validate/uuid/${ uuid }`, INIT)
                .then(res => res.json());
        }

    }(this);

    public util = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async randomName(seed: string): Promise<string> {
            //TODO: update this route
            return fetch(`${ this.api.BASE }/random-name?seed=${ seed }`, INIT)
                .then(res => res.json())
                .then(res => res.name);
        }

    }(this);

    public me = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async get(options?: Partial<RequestOptions>) {
            return fetch(`${ this.api.BASE }/v2/me`, {
                credentials: 'include'
            }).catch(err => {
                console.error('API error', err);
            });
        }

        public async client() {
            return this.api.request(`/v2/me/client`, {
                credentials: 'include'
            }, {silent: true});
        }

        public async apikey() {
            return this.api.request(`/v2/me/apikey`, {
                credentials: 'include'
            }, {silent: true});
        }

        public async capes(): Promise<UserCapeListResponse> {
            return this.api.request(`/v2/me/capes`, {
                credentials: 'include'
            }, {silent: true});
        }

        public async collections(): Promise<CollectionListResponse> {
            return this.api.request(`/v2/me/collections`, {
                ...INIT,
                credentials: 'include'
            }, {silent: true});
        }

        public async skins(after?: string, size?: number, filter?: string): Promise<SkinListResponse> {
            const params = new URLSearchParams();
            if (after) {
                params.set('after', after);
            }
            if (size) {
                params.set('size', size.toString());
            }
            if (filter) {
                params.set('filter', filter);
            }
            return this.api.request(`/v2/me/skins?${ params.toString() }`, {
                ...INIT,
                credentials: 'include'
            });
        }

        public async linkAnonymous(anonId: string): Promise<MineSkinResponse<'misc', { linked: number }>> {
            return this.api.request(`/v2/me/link-anonymous`, {
                ...INIT,
                method: 'POST',
                credentials: 'include',
                body: JSON.stringify({ anonId })
            });
        }

    }(this);

    public stats = new class {

        constructor(readonly api: MineSkinAPI) {
        }

        public async get(): Promise<any> {
            return fetch(`${ this.api.BASE }/v2/stats`).then(res => res.json());
        }

    }(this);

    private async request<K extends string, B, T extends MineSkinResponse<K, B>>(path: string, init: RequestInit, options?: Partial<RequestOptions>): Promise<T> {
        const baseInit = {
            ...INIT
        };
        if (this.authed) {
            baseInit.credentials = init?.credentials ?? 'include';
        }

        const merged: RequestInit = {
            ...baseInit,
            ...init
        };
        if (options?.timeout) {
            merged.signal ??= AbortSignal.timeout(options.timeout);
        }
        if (!this.authed && (path.startsWith('/v2/generate') || path.startsWith('/v2/queue'))) {
            try {
                const skinStore = useSkinStore();
                merged.headers = {
                    ...(merged.headers as Record<string, string> | undefined),
                    'MineSkin-Anon-Id': skinStore.ensureAnonId()
                };
            } catch (e) {
                console.warn('Failed to attach anon id', e);
            }
        }

        return fetch(`${ this.BASE }${ path }`, merged)
            .then(res => this.handleResponse(res, options));
    }

    private async handleResponse<K extends string, B, T extends MineSkinResponse<K, B>>(res: Response, options?: Partial<RequestOptions>): Promise<T> {
        const json: MineSkinResponse<K, B> = res.status !== 204 ? await res.json() : null;
        if (json?.errors?.length > 0) {
            for (let error of json.errors) {
                console.error('API error', error);
                if (options?.silent) continue;
                if (res.ok) continue; // ignore error messages if response is ok
                this.nuxtApp.$notify({
                    text: error.message,
                    color: 'error'
                })
            }
        }
        if (json?.warnings?.length > 0) {
            for (let warning of json.warnings) {
                console.warn('API warning', warning);
                //if(options?.silent) continue;
                // this.nuxtApp.$notify({
                //     text: warning.message,
                //     color: 'warning'
                // })
            }
        }
        if (json?.messages?.length > 0) {
            for (let message of json.messages) {
                console.info('API message', message);
                if (options?.silent) continue;
                this.nuxtApp.$notify({
                    text: message.message,
                    color: 'info'
                })
            }
        }

        if (json) {
            json.httpStatus = res.status;
        }
        return json as T;
    }

}

export interface RequestOptions {
    silent: boolean;
    /** Milliseconds after which the request is aborted. */
    timeout: number;
}