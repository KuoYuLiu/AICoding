#!/usr/bin/env bash
# Installs a self-hosted Judge0 CE 1.13.1 behind Caddy (automatic HTTPS) on a fresh Ubuntu 22.04 server.
#
# Run as root, twice:
#   1st run: switches the kernel to cgroup v1 (Judge0 1.13's sandbox needs it) and reboots.
#   2nd run: installs Docker, Judge0 and Caddy.
#
#   JUDGE0_DOMAIN=judge0.example.com JUDGE0_AUTHN_TOKEN=... bash setup.sh
#
# JUDGE0_AUTHN_TOKEN is what the platform sends as X-Auth-Token (Vercel's JUDGE0_API_KEY).
# Keep port 2358 closed to the internet (cloud firewall: allow only 22, 80, 443); Caddy proxies HTTPS to it.
set -euo pipefail

: "${JUDGE0_DOMAIN:?set JUDGE0_DOMAIN}"
: "${JUDGE0_AUTHN_TOKEN:?set JUDGE0_AUTHN_TOKEN}"
JUDGE0_VERSION=1.13.1

if [ ! -d /sys/fs/cgroup/memory ]; then
  echo "Switching to cgroup v1 and rebooting; run this script again afterwards."
  sed -i 's/^GRUB_CMDLINE_LINUX="\(.*\)"/GRUB_CMDLINE_LINUX="\1 systemd.unified_cgroup_hierarchy=0"/' /etc/default/grub
  update-grub
  reboot
  exit 0
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y ca-certificates curl unzip debian-keyring debian-archive-keyring apt-transport-https gnupg

# Docker (official repository)
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
# Caddy (official repository)
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list
apt-get update -y
apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin caddy

# Judge0
mkdir -p /opt/judge0 && cd /opt/judge0
if [ ! -f judge0.conf ]; then
  curl -fsSL -o judge0.zip "https://github.com/judge0/judge0/releases/download/v${JUDGE0_VERSION}/judge0-v${JUDGE0_VERSION}.zip"
  unzip -o -q judge0.zip && cp -r "judge0-v${JUDGE0_VERSION}/." . && rm -rf judge0.zip "judge0-v${JUDGE0_VERSION}"
fi
set_conf() { sed -i "s|^$1=.*|$1=$2|" judge0.conf; }
# Database passwords are generated once; running the script again keeps them, so the existing database still opens.
grep -q '^REDIS_PASSWORD=.\+' judge0.conf || set_conf REDIS_PASSWORD "$(openssl rand -hex 24)"
grep -q '^POSTGRES_PASSWORD=.\+' judge0.conf || set_conf POSTGRES_PASSWORD "$(openssl rand -hex 24)"
set_conf AUTHN_HEADER X-Auth-Token
set_conf AUTHN_TOKEN "$JUDGE0_AUTHN_TOKEN"
# The Judge0 containers run as uid 1000 and must be able to read the config.
chown 1000:0 judge0.conf && chmod 600 judge0.conf
# Listen on localhost only; Caddy is the public entry point.
sed -i 's|"2358:2358"|"127.0.0.1:2358:2358"|; s|- 2358:2358|- "127.0.0.1:2358:2358"|' docker-compose.yml
docker compose up -d db redis
sleep 10
docker compose up -d

# Caddy: HTTPS for the Judge0 API
cat > /etc/caddy/Caddyfile <<CADDY
${JUDGE0_DOMAIN} {
  reverse_proxy 127.0.0.1:2358
}
CADDY
systemctl reload caddy || systemctl restart caddy

echo "Judge0 is starting. Check with: curl -s -H 'X-Auth-Token: ...' https://${JUDGE0_DOMAIN}/about"
