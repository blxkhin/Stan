#!/usr/bin/env bash
set -euo pipefail

cd /repo

export STAN_STATE_DIR="/tmp/stan-test"
export STAN_CONFIG_PATH="${STAN_STATE_DIR}/stan.json"

echo "==> Build"
pnpm build

echo "==> Seed state"
mkdir -p "${STAN_STATE_DIR}/credentials"
mkdir -p "${STAN_STATE_DIR}/agents/main/sessions"
echo '{}' >"${STAN_CONFIG_PATH}"
echo 'creds' >"${STAN_STATE_DIR}/credentials/marker.txt"
echo 'session' >"${STAN_STATE_DIR}/agents/main/sessions/sessions.json"

echo "==> Reset (config+creds+sessions)"
pnpm stan reset --scope config+creds+sessions --yes --non-interactive

test ! -f "${STAN_CONFIG_PATH}"
test ! -d "${STAN_STATE_DIR}/credentials"
test ! -d "${STAN_STATE_DIR}/agents/main/sessions"

echo "==> Recreate minimal config"
mkdir -p "${STAN_STATE_DIR}/credentials"
echo '{}' >"${STAN_CONFIG_PATH}"

echo "==> Uninstall (state only)"
pnpm stan uninstall --state --yes --non-interactive

test ! -d "${STAN_STATE_DIR}"

echo "OK"
