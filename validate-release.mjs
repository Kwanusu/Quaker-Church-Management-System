export function validateRelease(env, routes) {
  const domain = env.VITE_TENANT_BASE_DOMAIN
  if (!domain || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain) || domain === 'yourdomain.com') {
    throw new Error('Set VITE_TENANT_BASE_DOMAIN to the deployed domain')
  }
  // The checked-in Wrangler file uses full-line comments.
  const config = JSON.parse(routes.replace(/^\s*\/\/.*$/gm, ''))
  for (const prefix of ['', '*.']) {
    if (!config.routes?.some(route => route.pattern === prefix + domain + '/*' && route.zone_name === domain)) {
      throw new Error('Update both wrangler.jsonc routes to match VITE_TENANT_BASE_DOMAIN')
    }
  }
  const api = env.VITE_API_URL?.replace(/\/$/, '')
  if (!URL.canParse(api) || !api.startsWith('https://') || new URL(api).origin !== api ||
      ['localhost', '127.0.0.1', '[::1]', domain].includes(new URL(api).hostname)) {
    throw new Error('Set VITE_API_URL to the separate HTTPS API origin')
  }
}
