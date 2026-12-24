/* 梨汁机 Service Worker —— 只负责两件事：接管页面 + 弹真正的系统通知（iOS 只有这条路） */
self.addEventListener('install', function () {
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(self.clients.claim());
});

/* 点通知：优先聚焦已经开着的窗口并跳进那段对话，没有窗口就新开 */
self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    var charId = '';
    try { charId = (event.notification.data && event.notification.data.charId) || ''; } catch (e) {}
    var target = './' + (charId ? ('#c=' + encodeURIComponent(charId)) : '');
    event.waitUntil((async function () {
        try {
            var all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
            for (var i = 0; i < all.length; i++) {
                var c = all[i];
                if (c.url && c.url.indexOf(self.location.origin) === 0) {
                    try {
                        await c.focus();
                        if (charId && c.postMessage) c.postMessage({ type: 'open-chat', charId: charId });
                        return;
                    } catch (e) {}
                }
            }
        } catch (e) {}
        if (self.clients.openWindow) return self.clients.openWindow(target);
    })());
});
