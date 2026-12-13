#!/usr/bin/env bash
set -euo pipefail
base=http://127.0.0.1:19880
if [[ -e e2e/fixtures/auth/owner.json ]]; then
  echo "Run this test in a clean working directory." >&2
  exit 1
fi
dir=$(mktemp -d)
server="netstar-community-${BASHPID}"
dashboard="netstar-dashboard-${BASHPID}"
cleanup() {
  docker rm -f "$dashboard" "$server" >/dev/null 2>&1 || true
  rm -f "$dir/config.yaml" e2e/fixtures/auth/owner.json
  rmdir "$dir"
}
trap cleanup EXIT

docker build -f docker/Dockerfile -t "$dashboard" .
umask 077
cat > "$dir/config.yaml" <<EOF
server:
  listenAddress: "0.0.0.0:8080"
  exposedAddress: "$base"
  metricsPort: 9090
  healthcheckAddress: "127.0.0.1:9092"
  disableAnonymousMetrics: true
  disableGeoliteUpdate: true
  logFile: console
  stunPorts: [3478]
  dataDir: /tmp/netstar
  authSecret: $(openssl rand -base64 32)
  auth:
    issuer: $base/oauth2
    dashboardRedirectURIs:
      - "$base/nb-auth"
      - "$base/nb-silent-auth"
  store:
    engine: sqlite
    encryptionKey: $(openssl rand -base64 32)
EOF
docker run -d --rm --name "$server" -v "$dir/config.yaml:/etc/netbird/config.yaml:ro" \
  --tmpfs /tmp/netstar -e NB_DISABLE_GEOLOCATION=true -p 127.0.0.1:19880:80 netbirdio/netbird-server:0.85.0
docker run -d --rm --name "$dashboard" --network container:"$server" \
  -e NETBIRD_MGMT_API_ENDPOINT="$base" -e NETBIRD_MGMT_GRPC_API_ENDPOINT="$base" \
  -e AUTH_AUTHORITY="$base/oauth2" -e AUTH_CLIENT_ID=netbird-dashboard -e AUTH_AUDIENCE=netbird-dashboard \
  -e USE_AUTH0=false -e 'AUTH_SUPPORTED_SCOPES=openid profile email groups' \
  -e AUTH_REDIRECT_URI=/nb-auth -e AUTH_SILENT_REDIRECT_URI=/nb-silent-auth \
  "$dashboard"
for attempt in {1..45}; do
  if docker logs "$dashboard" 2>&1 | grep -F 'Reloaded nginx to apply updated CSP configuration' >/dev/null; then break; fi
  if [[ $attempt == 45 ]]; then
    echo "Dashboard did not finish configuring nginx." >&2
    exit 1
  fi
  sleep 1
done
docker exec -i "$dashboard" sh <<'EOF'
set -e
sed -i '/^    root \/usr\/share\/nginx\/html;/a\    location ~ ^/(api|oauth2)/ { proxy_pass http://127.0.0.1:8080; proxy_set_header Host $http_host; }' /etc/nginx/http.d/default.conf
nginx -t
nginx -s reload
EOF
export NETBIRD_E2E_BASE_URL="$base" NETBIRD_E2E_EDITION=community
export NETBIRD_E2E_OWNER_EMAIL=admin@example.invalid
NETBIRD_E2E_OWNER_PASSWORD="$(openssl rand -hex 22)!1A"
export NETBIRD_E2E_OWNER_PASSWORD
curl --retry 15 --retry-delay 2 --retry-all-errors -fsS "$base/api/instance" | jq -e '.setup_required == true'
jq -n '{name:"Admin", email:env.NETBIRD_E2E_OWNER_EMAIL, password:env.NETBIRD_E2E_OWNER_PASSWORD}' |
  curl -fsS -H 'Content-Type: application/json' --data-binary @- "$base/api/setup" > /dev/null
npx playwright test --config=e2e/playwright.config.ts --workers=1 --retries=0 --reporter=line \
  access-control-groups.spec.ts dashboard-language.spec.ts selfhost-community.spec.ts selfhost-traffic-stream.spec.ts \
  control-center-draft.spec.ts control-center-draft-shortcuts.spec.ts team-local-password.spec.ts
