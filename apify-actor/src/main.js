// AdBanana Fashion Photoshoot (Apify Actor).
// Calls the AdBanana API with the user's own key (a secret input), makes a photoshoot or pictures from words,
// waits for the pictures and saves one dataset item per picture. AdBanana credits are spent on the user's own
// AdBanana account; the Actor's own pay-per-event charge ("picture-delivered") is separate and small.
import { Actor, log } from 'apify';

const API = 'https://api.adbanana.co/v1';
const TERMINAL_SHOOT = new Set(['completed', 'completed_with_errors', 'failed']);
const TERMINAL_PICTURE = new Set(['completed', 'failed', 'cancelled']);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await Actor.init();

const input = (await Actor.getInput()) ?? {};
const apiKey = String(input.apiKey || '').trim();
if (!/^ab_(live|test)_/.test(apiKey)) {
    // No key: finish cleanly with a setup guide instead of failing, so a first look (and Apify's daily
    // default-input check) shows what to do next. Nothing is made or charged.
    const keysUrl = 'https://adbanana.co/settings?tab=developers&ref=apify';
    log.warning(`No AdBanana API key given. Create one at ${keysUrl} and add it to the input to make pictures.`);
    await Actor.pushData({
        status: 'needs_api_key',
        message: 'Add your AdBanana API key to make on-model photoshoots. Nothing was made or charged on this run.',
        appUrl: keysUrl,
        steps: [
            'Sign up free at https://adbanana.co/?ref=apify',
            'Open Settings → Developers and create an API key (ab_live_…, or ab_test_… to try without spending)',
            'Paste it into the "AdBanana API key" input and run again',
        ],
        docs: 'https://adbanana.co/developers?ref=apify',
    });
    await Actor.setValue('OUTPUT', { status: 'needs_api_key', keysUrl });
    await Actor.exit('No API key given: saved a setup guide to the dataset. Nothing was made or charged.');
}
const testMode = apiKey.startsWith('ab_test_');
const runId = Actor.getEnv().actorRunId || `local-${Date.now()}`;
const deadline = Date.now() + Math.min(120, Math.max(1, Number(input.timeoutMinutes) || 30)) * 60_000;

/** One API call. Never logs the key. `spendKey` adds Idempotency-Key and the cap for requests that spend. */
async function api(method, path, { body, spendKey, okStatuses = [] } = {}) {
    const headers = { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (spendKey) {
        // Built from the Apify run ID, so a restarted or migrated run never starts the same paid work twice.
        headers['Idempotency-Key'] = `apify-${runId}-${spendKey}`.slice(0, 120);
        if (Number(input.maxCredits) > 0) headers['AdBanana-Max-Credits'] = String(input.maxCredits);
    }
    for (let attempt = 1; ; attempt++) {
        const res = await fetch(`${API}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
        const text = await res.text();
        let data;
        try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
        if (res.ok || okStatuses.includes(res.status)) return { status: res.status, data };
        // 429 and 409 request_in_progress are safe to retry with the same Idempotency-Key.
        const code = data?.error?.code;
        if ((res.status === 429 || code === 'request_in_progress' || res.status >= 500) && attempt < 5) {
            const wait = Number(res.headers.get('retry-after')) || 5 * attempt;
            log.warning(`AdBanana answered ${res.status}; retrying in ${wait}s`);
            await sleep(wait * 1000);
            continue;
        }
        const message = data?.error?.message || (typeof data?.error === 'string' ? data.error : '') || `AdBanana answered ${res.status}`;
        throw new Error(`${method} ${path}: ${message}${code ? ` (${code})` : ''}`);
    }
}

/** Save a picture to the dataset and charge the Actor's pay-per-event fee for it. */
async function deliver(item) {
    await Actor.pushData(item);
    if (item.status === 'completed' && !testMode) {
        await Actor.charge({ eventName: 'picture-delivered' });
    }
}

async function photoshoot() {
    const productIds = [...(input.productIds || [])].map(String).filter(Boolean);
    for (const url of input.productUrls || []) {
        if (!url || url.includes('store.example')) continue;
        // 409 = already in the catalogue; the answer still carries the product.
        const { data } = await api('POST', '/products/import-url', { body: { url }, okStatuses: [409] });
        if (data?.product?.id) {
            productIds.push(data.product.id);
            log.info(`Product ready: ${data.product.title || data.product.id}`);
        }
    }
    if (!productIds.length) throw new Error('Give at least one product page link or AdBanana product ID.');

    // Photoshoots come in 2K and 4K; 1K is for pictures from words only.
    if (input.size === '1K' || input.size === '8K') log.info(`Photoshoots come in 2K or 4K; using 2K instead of ${input.size}.`);
    const size = ['2K', '4K'].includes(input.size) ? input.size : '2K';
    const { data: shoot } = await api('POST', '/photoshoots', {
        body: {
            name: input.photoshootName || 'Apify photoshoot',
            productIds: [...new Set(productIds)],
            kitId: input.kitId || undefined,
            size,
            background: input.background || undefined,
            customPrompt: input.note || undefined,
            previewOnly: input.previewOnly === true,
        },
    });
    if (!shoot?.id) throw new Error('AdBanana did not return a photoshoot.');
    log.info(`Photoshoot ${shoot.id} created; starting it at ${size}.`);

    const { data: started } = await api('POST', `/photoshoots/${encodeURIComponent(shoot.id)}/generate`, { body: {}, spendKey: 'photoshoot' });
    if (started?.test_mode) {
        await Actor.pushData({ testMode: true, photoshootId: shoot.id, answer: started });
        log.info('Test key: nothing was made or charged. Use an ab_live_ key to make pictures.');
        return;
    }

    let status = 'queued';
    while (Date.now() < deadline) {
        const { data } = await api('GET', `/photoshoots/${encodeURIComponent(shoot.id)}`);
        status = data?.status || status;
        log.info(`Photoshoot ${status}: ${data?.generatedImages ?? 0} of ${data?.totalImages ?? '?'} pictures`);
        if (TERMINAL_SHOOT.has(status)) break;
        await sleep(45_000);
    }

    const { data: pictures } = await api('GET', `/photoshoots/${encodeURIComponent(shoot.id)}/images`);
    for (const p of pictures?.images || []) {
        const url = p.originalFullUrl || p.imageUrl;
        if (!url) continue;
        await deliver({
            pictureUrl: url,
            previewUrl: p.imageUrl || null,
            status: 'completed',
            size,
            photoshootId: shoot.id,
            pictureId: p.id,
            productId: p.productId || null,
            appUrl: `https://adbanana.co/photoshoots/${shoot.id}`,
        });
    }
    if (!TERMINAL_SHOOT.has(status)) log.warning(`Stopped waiting; the photoshoot is still ${status}. Its other pictures will appear in your AdBanana account.`);
}

async function generate() {
    const prompt = String(input.prompt || '').trim();
    if (!prompt) throw new Error('Describe what to make.');
    const size = ['1K', '2K', '4K', '8K'].includes(input.size) ? input.size : '2K';
    const { data } = await api('POST', '/generate', {
        spendKey: 'generate',
        body: {
            prompt,
            resolution: size,
            aspectRatio: input.aspectRatio || '4:5',
            outputs: Math.min(10, Math.max(1, Number(input.outputs) || 1)),
            referenceImages: (input.referenceImageUrls || []).slice(0, 10).map((url) => ({ url, source: 'url' })),
        },
    });
    if (data?.test_mode) {
        await Actor.pushData({ testMode: true, answer: data });
        log.info('Test key: nothing was made or charged. Use an ab_live_ key to make pictures.');
        return;
    }
    const pending = new Map((data?.assets || (data?.asset ? [data.asset] : [])).map((a) => [a.id, a]));
    log.info(`Started ${pending.size} picture(s).`);
    while (pending.size && Date.now() < deadline) {
        await sleep(20_000);
        for (const id of [...pending.keys()]) {
            const { data: one } = await api('GET', `/generate/assets/${encodeURIComponent(id)}`);
            const asset = one?.asset || one;
            if (!TERMINAL_PICTURE.has(asset?.status)) continue;
            pending.delete(id);
            await deliver({
                pictureUrl: asset.originalFullUrl || asset.imageUrl || null,
                previewUrl: asset.imageUrl || null,
                status: asset.status,
                size: asset.resolution || size,
                pictureId: asset.id,
                runId: asset.runId || null,
                appUrl: 'https://adbanana.co/generate',
            });
        }
    }
    if (pending.size) log.warning(`Stopped waiting; ${pending.size} picture(s) are still being made in your AdBanana account.`);
}

try {
    if (input.mode === 'generate') await generate();
    else await photoshoot();
    await Actor.exit();
} catch (error) {
    await Actor.fail(error.message);
}
