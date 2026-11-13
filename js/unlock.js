/* ==========================================================================
 * 完整数据集解锁
 *
 * 站点公开的只有最近 7 天。完整数据集放在 data/full.enc，AES-256-GCM 加密，
 * 口令从不出现在任何代码或文件里 —— 只在访客手动输入时存在于他自己的浏览器里。
 *
 * 为什么这样能防住扒站
 * --------------------
 * 这是纯静态托管，没有服务端，凡是发布的文件谁都能按 URL 下载。所以
 * 「藏起来」是没用的（密钥写在 JS 里，扒下来就解了）。这里的做法是
 * **公开的那份本来就只有 7 天**，完整那份是密文 —— 扒走 data/full.enc
 * 得到的是 218 KB 随机字节。
 *
 * 诚实的边界
 * ----------
 * 1. 密文他能永久保存，可以离线慢慢跑字典。所以口令必须够长，
 *    发布脚本默认生成 24 位随机串（约 143 bit 熵）。PBKDF2 60 万轮
 *    只是把他每次尝试的成本乘一个常数，真正顶用的是口令本身的熵。
 * 2. 解锁之后数据就在这个浏览器里了，他要存下来无法阻止。
 *    这道闸拦的是**匿名批量抓取**，不是拿到授权的人。
 *
 * 解密流程（与 工具/发布数据.py 严格对应）
 * ----------------------------------------
 *   口令 ──PBKDF2-SHA256（轮数与盐从文件头读）──► 256 位密钥
 *   密文 ──AES-256-GCM 解密──► gzip 字节 ──DecompressionStream──► JSON
 *
 * 口令错误不需要单独判断：GCM 自带认证标签，密钥不对时 decrypt 直接抛错。
 *
 * 对外句柄：window.Unlock = { isUnlocked(), unlock(pass), lock() }
 * ========================================================================== */

(function () {
    'use strict';

    var ENC_URL = 'data/full.enc?v=20261113-password118';
    var MAGIC = 'BFERSENC';

    /* 口令**不做任何持久化**。
     *
     * 早先版本存进 sessionStorage，刷新不用重输，图省事。但那等于把口令留在
     * 浏览器里：同一台机器上的下一个人按 F5 就直接看到完整数据，
     * 而他从没输入过任何东西。在共用电脑、投屏演示、借给学生看的场景下，
     * 「关掉页面就等于锁上」是唯一说得清的规则。
     *
     * 代价是每次刷新都要重输，以及每次都要重跑一遍 PBKDF2 六十万轮（一两秒）。
     * 这个代价是有意付的。 */

    var unlocked = false;
    var busy = false;

    function t(k) { return window.Lang ? Lang.t(k) : k; }

    function esc(s) {
        return String(s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    /* --- 环境能力检查 -----------------------------------------------------
     * Web Crypto 要求安全上下文（HTTPS 或 localhost）；DecompressionStream
     * 是 Chrome 80+/Firefox 113+/Safari 16.4+。缺哪个都要**明说**，
     * 而不是让访客对着一个输入不进去的框猜自己哪里做错了。 */
    function capability() {
        if (!window.isSecureContext || !window.crypto || !crypto.subtle) {
            return 'insecure';
        }
        if (typeof DecompressionStream === 'undefined') { return 'nogzip'; }
        return 'ok';
    }

    /* --- 解密 ------------------------------------------------------------- */

    async function deriveKey(pass, salt, iters) {
        var base = await crypto.subtle.importKey(
            'raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
        return crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt: salt, iterations: iters, hash: 'SHA-256' },
            base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    }

    async function gunzip(buf) {
        var ds = new DecompressionStream('gzip');
        var stream = new Blob([buf]).stream().pipeThrough(ds);
        return new Response(stream).text();
    }

    async function fetchAndDecrypt(pass) {
        /* 走正常缓存协商，**不能**用 force-cache。
         *
         * force-cache 的语义是「只要本地有副本就用，过期也用，永不回源」。
         * 结果是：一个解锁过的浏览器会把当时那份密文一直用下去 ——
         * 数据更新后再解锁，解出来的还是旧数据。实测过：服务器换成新密文，
         * 同一浏览器再解锁仍拿到旧的（07-31 而非 08-03），换个空缓存的浏览器才对。
         *
         * 也不能用默认策略：默认只在缓存「过期」后才回源，而在新鲜期内
         * 同样不问服务器。实测默认策略下这个 bug 依旧复现。
         *
         * 'no-cache' 才是要的语义 —— 它不是不缓存，而是**每次都先校验**：
         * 带 ETag 问一句，没变则 304、零字节，省流量的目的一样达到；
         * 变了就拿新的。这个文件是数据本体，宁可每次多一个往返，
         * 也不能让人解出一份过期的数据还以为是最新的。 */
        var res = await fetch(ENC_URL, { cache: 'no-cache' });
        if (!res.ok) { throw new Error('fetch ' + res.status); }
        var buf = new Uint8Array(await res.arrayBuffer());

        /* 文件头：magic(8) version(1) iters(u32 小端) salt(16) iv(12) */
        var magic = new TextDecoder().decode(buf.slice(0, 8));
        if (magic !== MAGIC) { throw new Error('bad magic: ' + magic); }
        var view = new DataView(buf.buffer, buf.byteOffset);
        var version = view.getUint8(8);
        if (version !== 1) { throw new Error('unsupported version ' + version); }
        var iters = view.getUint32(9, true);
        var salt = buf.slice(13, 29);
        var iv = buf.slice(29, 41);
        var body = buf.slice(41);

        var key = await deriveKey(pass, salt, iters);
        /* 口令不对时这里抛 OperationError —— GCM 的认证标签对不上。
         * 不需要我们自己比对什么，也没有「部分解开」这种中间状态。 */
        var packed = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv }, key, body);

        return JSON.parse(await gunzip(packed));
    }

    /* --- 把解开的数据接进页面 --------------------------------------------- */

    function apply(full) {
        window.OBS_META = full.meta;
        window.OBS_FD = full.fd;
        window.OBS_RAD = full.rad;
        window.ENV_META = full.envMeta;
        window.ENV_VARS = full.envVars;
        window.ENV_DATA = full.env;

        /* 两张图都要重建：setData 只换得了当前序列的点，
         * 换不掉「哪些树有数据」「时间轴到哪一天」。 */
        if (window.SiteChart && SiteChart.reload) { SiteChart.reload(); }
        if (window.EnvChart && EnvChart.reload) { EnvChart.reload(); }
        /* 下拉框里「本批无数据」的标注要按新数据重算 */
        document.dispatchEvent(new CustomEvent('lazy:chart'));
    }

    /* --- 提示条 ------------------------------------------------------------ */

    function fmtDate(ms) {
        var off = (window.OBS_META && OBS_META.timezoneOffsetMin) || 480;
        var d = new Date(ms + off * 60000);
        function p(n) { return (n < 10 ? '0' : '') + n; }
        return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate());
    }

    function fmtNum(n) {
        return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    function paint() {
        var box = document.getElementById('unlockBar');
        if (!box) { return; }

        var meta = window.OBS_META || {};

        if (unlocked) {
            var span = (meta.full && meta.full.span) || meta.span || [0, 0];
            box.className = 'unlock-bar is-unlocked';
            box.innerHTML =
                '<div class="ub-text">' +
                    '<strong>' + esc(t('unlock.doneTitle')) + '</strong> ' +
                    esc(t('unlock.doneBody')
                        .replace('{from}', fmtDate(span[0]))
                        .replace('{to}', fmtDate(span[1]))
                        .replace('{points}', fmtNum(meta.points || 0))) +
                '</div>' +
                '<button type="button" class="ub-btn ub-ghost" id="unlockLock">' +
                    esc(t('unlock.relock')) + '</button>';
            document.getElementById('unlockLock')
                    .addEventListener('click', function () { lock(); });
            return;
        }

        var pub = meta.public || {};
        box.className = 'unlock-bar';
        box.innerHTML =
            '<div class="ub-text">' +
                '<strong>' + esc(t('unlock.title').replace('{days}', pub.days || 7)) +
                '</strong> ' +
                /* 锁定状态下**不提**完整数据集有多大 —— 见 i18n 的 unlock.body 说明 */
                esc(t('unlock.body')) +
            '</div>' +
            '<form class="ub-form" id="unlockForm" autocomplete="off">' +
                '<input type="password" class="ub-input" id="unlockInput"' +
                    ' placeholder="' + esc(t('unlock.placeholder')) + '"' +
                    ' autocomplete="new-password" readonly spellcheck="false" />' +
                '<button type="submit" class="ub-btn" id="unlockGo">' +
                    esc(t('unlock.go')) + '</button>' +
            '</form>' +
            '<p class="ub-msg" id="unlockMsg" role="status"></p>';

        var input = document.getElementById('unlockInput');
        function enableInput() { input.readOnly = false; }
        input.addEventListener('pointerdown', enableInput, {once: true});
        input.addEventListener('keydown', enableInput, {once: true});
        document.getElementById('unlockForm')
                .addEventListener('submit', function (e) {
            e.preventDefault();
            unlock(document.getElementById('unlockInput').value);
        });
    }

    function say(text, kind) {
        var el = document.getElementById('unlockMsg');
        if (!el) { return; }
        el.textContent = text;
        el.className = 'ub-msg' + (kind ? ' ub-' + kind : '');
    }

    /* --- 主流程 ------------------------------------------------------------ */

    async function unlock(pass, quiet) {
        if (busy || unlocked) { return false; }
        pass = (pass || '').trim();
        if (!pass) { say(t('unlock.empty'), 'err'); return false; }

        var cap = capability();
        if (cap !== 'ok') {
            say(t(cap === 'insecure' ? 'unlock.insecure' : 'unlock.nogzip'), 'err');
            return false;
        }

        busy = true;
        var go = document.getElementById('unlockGo');
        if (go) { go.disabled = true; }
        /* PBKDF2 60 万轮要跑一两秒，必须给反馈，否则看着像点了没反应 */
        if (!quiet) { say(t('unlock.working'), 'busy'); }

        try {
            var full = await fetchAndDecrypt(pass);
            unlocked = true;
            apply(full);
            paint();
            return true;
        } catch (err) {
            /* 分清「口令错」和「文件没取到」——
             * 两者的处置完全不同，混成一句话会让人白试很多次。 */
            var net = /fetch|magic|version/i.test(String(err && err.message));
            if (!quiet) { say(t(net ? 'unlock.failFetch' : 'unlock.failPass'), 'err'); }
            return false;
        } finally {
            busy = false;
            var g = document.getElementById('unlockGo');
            if (g) { g.disabled = false; }
        }
    }

    function lock() {
        /* 内存里的完整数据没法「收回」—— 已经在这个页面里了。
         * 干脆重新载入页面，回到只有公开窗口的干净状态。 */
        location.reload();
    }

    function init() {
        /* 提示条挂在图表区下方，由 index.html 里的 #unlockBar 占位 */
        paint();
        if (window.Lang) { Lang.onChange(paint); }

        /* 这里**故意什么都不恢复**：每次载入页面都从锁定状态开始。
         * 见文件顶部关于不做持久化的说明。 */

        window.Unlock = {
            isUnlocked: function () { return unlocked; },
            unlock: unlock,
            lock: lock
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
}());
