import { defineStore, storeToRefs } from "pinia";
import type { JobInfo } from "@mineskin/types";
import type { JobWithMeta } from "~/types/JobWithMeta";
import { useAuthStore } from "~/stores/auth";
import type { GenerateJobResponse } from "~/types/GenerateJobResponse";
import { useLazyAsyncData } from "nuxt/app";
import type { JobListResponse } from "~/types/JobListResponse";
import { sleep } from "~/util/misc";
import { useSkinStore } from "~/stores/skins";
import type { WrappedJob } from "~/types/WrappedJob";
import type { JobResponse } from "~/types/JobResponse";
import { isCompletedJobRes } from "~/types/CompletedJob";
import { useGenerateStore } from "~/stores/generate";
import type { FileJson } from "~/util/file";
import type { RateLimitInfo } from "~/types/misc";
import { jobSourceName } from "~/util/job";

export const useQueueStore = defineStore('queue', () => {
    /**@deprecated**/
    const jobMap = ref<Record<string, JobWithMeta>>({});
    const wrappedJobMap = ref<Record<string, WrappedJob>>({});

    const rateLimitMinute = reactive<RateLimitInfo>({
        limit: 0,
        remaining: 0,
        used: 0,
        reset: 0,
    });
    const rateLimitHour = reactive<RateLimitInfo>({
        limit: 0,
        remaining: 0,
        used: 0,
        reset: 0,
    });

    const jobsDrawer = ref(false);

    let updateTimer: any;

    const localePath = useLocalePath();
    const {$mineskin, $notify, $i18n} = useNuxtApp();

    const router = useRouter();
    const authStore = useAuthStore();
    const skinStore = useSkinStore();
    const generateStore = useGenerateStore();
    const {
        uploadFiles,
        urls,
        users,

        generating
    } = storeToRefs(generateStore);

    const jobsSorted = ref<WrappedJob[]>([]);
    const maxPollingJobs = 8;
    const maxPollAttempts = 41;
    const jobLifetime = 2 * 24 * 60 * 60 * 1000;
    const inFlight = new Set<string>();
    // Keep retry budgets across row remounts, but start fresh on a page reload.
    const pollAttempts = new Map<string, number>();
    const isPending = ({job}: WrappedJob) => job.status === 'waiting' || job.status === 'processing';
    const expiresAt = ({job}: WrappedJob) => job.timestamp + jobLifetime;
    const canPoll = (id: string) => !!wrappedJobMap.value[id] && (pollAttempts.get(id) ?? 0) < maxPollAttempts;

    const lastJobSubmit = ref(0);

    const {
        data: lazyJobList,
        refresh: refreshLazyJobList
    } = useLazyAsyncData<JobListResponse>('job-list', async () => {
        return await $mineskin.queue.list({silent: true});
    }, {
        immediate: false,
        server: false,
        default: () => {
            return {
                success: true,
                jobs: Object.values(jobMap.value),
            } as unknown as JobListResponse;
        }
    });

    const addJob = (job: WrappedJob) => {
        console.debug('addJob', job);
        let existing: WrappedJob | undefined;
        if (job.job.id) {
            existing = wrappedJobMap.value[job.job.id];
            if (!existing) {
                //TODO: remove
                const legacyExisting: JobWithMeta | undefined = jobMap.value[job.job.id];
                if (legacyExisting) {
                    existing = {
                        source: {
                            type: 'unknown',
                            content: '',
                            name: legacyExisting.originalName || 'unknown'
                        },
                        job: legacyExisting,
                        check: {
                            last: legacyExisting.lastStatusCheck,
                            count: 0
                        }
                    };
                }
            }
        }
        if (existing) {
            job = {
                ...existing,
                ...job
            };
        }

        wrappedJobMap.value[job.job.id] = job;
        jobMap.value[job.job.id] = job.job as JobWithMeta; //TODO: remove

        console.debug(jobsSorted.value.length);
        //checkJobStatusChange(job, existing);
        updateSortedJobs();

        if (!existing && (job.job.status !== 'waiting' && job.job.status !== 'processing')) {
            // trigger status check for e.g. duplicate skins
            checkJobStatusChange(job);
        }
    }

    const updateJob = (job: JobInfo, jobRes?: JobResponse): WrappedJob | undefined => {
        console.debug('updateJob', job);
        if (!job.id) return;
        let wrappedJob = wrappedJobMap.value[job.id];
        if (!wrappedJob) {
            console.debug('job to update not found', job.id);
            return;
        }
        const prevJob = {...{}, ...wrappedJob};
        wrappedJob.job = {
            ...wrappedJob.job,
            ...job
        };

        if (jobRes) {
            if (jobRes.links && 'image' in jobRes.links) {
                wrappedJob.image = 'https://api.mineskin.org' + jobRes.links.image;
            }
            if (isCompletedJobRes(jobRes)) {
                wrappedJob.skin = jobRes.skin;
            }
            if (wrappedJob.job.status === 'failed' && jobRes.errors?.length) {
                // keep the reason around, so the job list can still show it after the toast is gone
                wrappedJob.error = jobRes.errors.map(error => error.message).filter(message => !!message).join(' ') || undefined;
            }
        }

        if (isPending(prevJob) !== isPending(wrappedJob)) {
            updateSortedJobs();
        }
        checkJobStatusChange(wrappedJob, prevJob);
        return wrappedJob;
    }

    const removeJobId = (jobId: string) => {
        delete jobMap.value[jobId];
        delete wrappedJobMap.value[jobId];
        pollAttempts.delete(jobId);
    }

    const removeJob = (job: JobInfo) => {
        removeJobId(job.id);
    }

    const refreshJobList = async () => {
        if (authStore.authed) {
            await refreshLazyJobList();
            // const response = await $mineskin.queue.list({silent: true});
            const response = lazyJobList.value;
            if (response?.success) {
                for (const job of response.jobs) {
                    // addJob(job as JobWithMeta);
                    updateJob(job);
                }
            }
        }

        // if (!updateTimer) {
        //     updateTimer = setInterval(() => {
        //         updatePendingJobs();
        //     }, 1600);
        // }
        updateSortedJobs();
    }

    const pruneExpiredJobs = () => {
        const now = Date.now();
        return Object.values(wrappedJobMap.value).filter(job => {
            if (expiresAt(job) <= now) {
                removeJobId(job.job.id);
                return false;
            }
            return true;
        });
    }

    const updateSortedJobs = () => {
        const jobs = pruneExpiredJobs();

        // Each mounted row polls one job. Keep active pollers, then fill free slots
        // with waiting work before showing recent history.
        const visible = new Set(jobsSorted.value.map(({job}) => job.id));
        const priority = (entry: WrappedJob) => {
            if (!isPending(entry) || !canPoll(entry.job.id)) return 0;
            return visible.has(entry.job.id) ? 2 : 1;
        };
        const newestFirst = (a: WrappedJob, b: WrappedJob) => b.job.timestamp - a.job.timestamp;
        jobsSorted.value = jobs.sort((a, b) => priority(b) - priority(a) || newestFirst(a, b))
            .slice(0, maxPollingJobs)
            .sort(newestFirst);
    }

    // A row can unmount while its request is still in flight.
    const startPoll = (id: string) => {
        if (!canPoll(id) || inFlight.has(id) || inFlight.size >= maxPollingJobs) return 0;
        inFlight.add(id);
        const attempts = (pollAttempts.get(id) ?? 0) + 1;
        pollAttempts.set(id, attempts);
        return attempts;
    }

    const finishPoll = (id: string) => {
        inFlight.delete(id);
        if (!canPoll(id)) updateSortedJobs();
    }

    // const updatePendingJobs = async () => {
    //     const list = Object.values(jobMap.value);
    //     for (const job of list) {
    //         if (Date.now() - job.timestamp > 1000 * 60 * 60 * 24 * 2) {
    //             removeJobId(job.id);
    //             continue;
    //         }
    //         if (job.id === 'unknown') continue;
    //         if (job.status === 'waiting' || job.status === 'processing') {
    //             if (Date.now() - job.lastStatusCheck < 1800 * job.statusCheckCount) {
    //                 continue;
    //             }
    //             if (job.statusCheckCount > 10) {
    //                 continue;
    //             }
    //
    //             job.statusCheckCount++;
    //             job.lastStatusCheck = Date.now();
    //
    //             const response: GenerateJobResponse = await $mineskin.queue.get(job.id, {silent: true});
    //             if (response.success) {
    //                 addJob(response.job as JobWithMeta);
    //                 if (response.job.status === 'failed') {
    //                     for (let error of response.errors) {
    //                         $notify({
    //                             text: error.message,
    //                             color: 'error',
    //                             timeout: 2200
    //                         });
    //                     }
    //                 }
    //             } else {
    //                 job.statusCheckCount++;
    //             }
    //         }
    //     }
    //     updateSortedJobs();
    // }

    const checkJobStatusChange = (wrappedNow: WrappedJob, wrappedPrev?: WrappedJob) => {
        console.debug('checkJobStatusChange', wrappedNow, wrappedPrev);
        const now = wrappedNow.job;
        const prev = wrappedPrev?.job;
        if (prev?.status === now.status) return;
        console.debug(`${ now.id } ${ prev?.status } -> ${ now.status }`);
        // only finished jobs get a toast - progress is already visible below the inputs and in the job list
        const name = jobSourceName(wrappedNow);
        if (now.status === 'completed') {
            $notify({
                text: name ? $i18n.t('Generated {name}', {name}) : $i18n.t('Skin generated'),
                color: 'success',
                // long enough to actually reach the "View" button
                timeout: 5000,
                actionLabel: now.result ? $i18n.t('View') : undefined,
                actionLink: now.result ? `/skins/${ now.result }` : undefined
            });
        } else if (now.status === 'failed') {
            const text = name ? $i18n.t('Failed to generate {name}', {name}) : $i18n.t('Failed to generate skin');
            $notify({
                text: wrappedNow.error ? `${ text }: ${ wrappedNow.error }` : text,
                color: 'error',
                // give users enough time to actually read why generation failed
                timeout: 8000
            });
        }
        if (now.status === 'completed' && now.result) {
            skinStore.addSkin(now.result);
            setTimeout(() => {
                if (!hasPendingJobs.value) {
                    generating.value = false;
                }
            }, 100);
            // setTimeout(() => {
            //     if (!hasPendingJobs.value && now.timestamp > Date.now() - 1000 * 60) {
            //         router.push(localePath(`/skins/${ now.result }`));
            //     }
            // }, 500);
            // setTimeout(() => {
            //     if (wrappedNow.source.type === 'file') {
            //         uploadFiles.value = uploadFiles.value.filter(file => file.name !== (wrappedNow.source.content as FileJson).name);
            //     }
            //     if (wrappedNow.source.type === 'url') {
            //         urls.value = urls.value.filter(url => url !== wrappedNow.source.content as string);
            //     }
            //     if (wrappedNow.source.type === 'user') {
            //         users.value = users.value.filter(user => user !== wrappedNow.source.content as string);
            //     }
            // }, 1000);
        }
    }

    const jobCount = computed(() => {
        return Object.keys(wrappedJobMap.value).length;
    });
    const pendingJobs = computed(() => Object.values(wrappedJobMap.value).filter(isPending));
    const pendingJobCount = computed(() => {
        const now = Date.now();
        return pendingJobs.value.filter(job => expiresAt(job) > now).length;
    });

    const hasPendingJobs = computed(() => pendingJobCount.value > 0);

    // Restored jobs can expire before the first queue response or after polling stops.
    if (process.client) {
        const nextExpiry = computed(() => pendingJobs.value.reduce((next, job) => Math.min(next, expiresAt(job)), Infinity));
        watch(nextExpiry, (expiry, _, onCleanup) => {
            if (!Number.isFinite(expiry)) return;
            const timer = setTimeout(() => {
                // Let the initial queue refresh select the first rows before polling starts.
                if (jobsSorted.value.length) updateSortedJobs();
                else pruneExpiredJobs();
            }, Math.max(0, expiry - Date.now()));
            onCleanup(() => clearTimeout(timer));
        });
    }

    return {
        jobMap,
        wrappedJobMap,
        jobsSorted,
        rateLimitMinute,
        rateLimitHour,
        addJob,
        updateJob,
        canPoll,
        startPoll,
        finishPoll,
        removeJobId,
        removeJob,
        refreshJobList,
        // updatePendingJobs,
        updateSortedJobs,
        jobCount,
        pendingJobCount,
        hasPendingJobs,
        jobsDrawer,
        lastJobSubmit
    }
}, {
    persist: {
        storage: piniaPluginPersistedstate.localStorage(),
        pick: ['jobMap', 'wrappedJobMap', 'rateLimitMinute', 'rateLimitHour']
    }
})
