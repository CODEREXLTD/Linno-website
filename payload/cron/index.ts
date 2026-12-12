interface Env {
  CMS_URL: string
  CRON_SECRET: string
}

export default {
  async scheduled(_event: unknown, env: Env, ctx: { waitUntil(p: Promise<unknown>): void }) {
    ctx.waitUntil(
      fetch(`${env.CMS_URL}/api/payload-jobs/run`, {
        headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
      }).then(async (res) => {
        if (!res.ok) console.error('Job queue run failed', res.status, await res.text())
      }),
    )
  },
}
