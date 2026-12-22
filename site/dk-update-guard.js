// Digital Khata update activation guard.

globalThis.addEventListener('message', event => {
  if (
    event.data?.type !== 'DK_ACTIVATE_UPDATE' ||
    !event.ports?.[0]
  ) {
    return
  }

  const reply = event.ports[0]

  event.waitUntil((async () => {
    try {
      const windows = await globalThis.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      })

      const scope = new URL(globalThis.registration.scope)

      const appWindows = windows.filter(client => {
        const url = new URL(client.url)

        return (
          url.origin === scope.origin &&
          url.pathname.startsWith(scope.pathname)
        )
      })

      if (
        !event.source?.id ||
        !appWindows.some(client =>
          client.id === event.source.id
        ) ||
        appWindows.some(client =>
          client.id !== event.source.id
        )
      ) {
        reply.postMessage('OTHER_WINDOWS')
        return
      }

      await globalThis.skipWaiting()

      reply.postMessage('ACCEPTED')
    } catch {
      reply.postMessage('FAILED')
    }
  })())
})
