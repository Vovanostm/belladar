#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [[ -f "${ROOT}/.env.deploy" ]]; then
	set -a
	# shellcheck disable=SC1091
	source "${ROOT}/.env.deploy"
	set +a
fi
DEPLOY_USER="${DEPLOY_USER:-vovanostm}"
DEPLOY_HOST="${DEPLOY_HOST:-}"
RDS="${DEPLOY_REMOTE_SUBDIR:-belledar}"
SSH_OPTS=(-o BatchMode=yes -o ConnectTimeout=15)
RSYNC_BASE=(-az --human-readable)
RSYNC_MIRROR=(-az --delete --human-readable)
if [[ "${DEPLOY_RSYNC_DELETE:-1}" != "1" ]]; then
	RSYNC_MIRROR=(-az --human-readable)
fi

RSYNC_EXCLUDES=(
	--exclude node_modules
	--exclude build
	--exclude .svelte-kit
	--exclude playwright-report
	--exclude test-results
	--exclude .env
	--exclude .env.*
)

usage() {
	echo "Usage: DEPLOY_HOST=<ip-or-host> $0 <command>"
	echo "Commands: sync | status | up | full (sync+up+status)"
	echo "Env: DEPLOY_USER, DEPLOY_REMOTE_SUBDIR (default belledar), DEPLOY_RSYNC_DELETE=0 to skip --delete"
	echo "Syncs docker-compose.yml and docker-compose.local-otel-ports.yaml when present"
	echo "Example: DEPLOY_HOST=203.0.113.10 $0 full"
	exit "${1:-0}"
}

require_host() {
	if [[ -z "$DEPLOY_HOST" ]]; then
		echo "DEPLOY_HOST is required" >&2
		usage 1
	fi
}

ssh_r() {
	ssh "${SSH_OPTS[@]}" "${DEPLOY_USER}@${DEPLOY_HOST}" "$@"
}

do_sync() {
	require_host
	local dest="${DEPLOY_USER}@${DEPLOY_HOST}:~/${RDS}/"
	echo "rsync -> ${DEPLOY_USER}@${DEPLOY_HOST}:~/${RDS}/"
	rsync "${RSYNC_BASE[@]}" "${ROOT}/docker-compose.yml" "$dest"
	if [[ -f "${ROOT}/docker-compose.local-otel-ports.yaml" ]]; then
		rsync "${RSYNC_BASE[@]}" "${ROOT}/docker-compose.local-otel-ports.yaml" "$dest"
	fi
	rsync "${RSYNC_MIRROR[@]}" "${ROOT}/observability/" "${dest}observability/"
	rsync "${RSYNC_MIRROR[@]}" "${RSYNC_EXCLUDES[@]}" "${ROOT}/app/" "${dest}app/"
}

do_status() {
	require_host
	ssh_r "cd ~/${RDS} && docker compose ps"
	local g w i
	for i in $(seq 1 15); do
		g=$(ssh "${SSH_OPTS[@]}" "${DEPLOY_USER}@${DEPLOY_HOST}" \
			"curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:8092/api/health" || echo 000)
		w=$(ssh "${SSH_OPTS[@]}" "${DEPLOY_USER}@${DEPLOY_HOST}" \
			"curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:8091/" || echo 000)
		echo "health try ${i} grafana:${g} web:${w}"
		[[ "${g}" == 200 ]] && [[ "${w}" == 200 ]] && return 0
		sleep 4
	done
	return 1
}

do_up() {
	require_host
	ssh_r "cd ~/${RDS} && docker compose up -d --build"
}

CMD="${1:-}"
case "$CMD" in
	sync) do_sync ;;
	status) do_status ;;
	up) do_up ;;
	full)
		do_sync
		do_up
		do_status
		;;
	help | -h | --help) usage 0 ;;
	*) usage 1 ;;
esac
