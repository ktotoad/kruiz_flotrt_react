#!/bin/sh
# Certbot deploy hook: sync renewed certs into repo bind-mounts and reload nginx in Docker.
# Install: sudo ln -sf /home/kuda_ru/nginx/letsencrypt-deploy-copy-to-docker-certs.sh /etc/letsencrypt/renewal-hooks/deploy/kuda-nginx-copy.sh

set -e
case "${RENEWED_LINEAGE:-}" in
  */kuda.ru)
    ;;
  *)
    exit 0
    ;;
esac

cp "${RENEWED_LINEAGE}/fullchain.pem" /home/kuda_ru/nginx/certs/cert.pem
cp "${RENEWED_LINEAGE}/privkey.pem" /home/kuda_ru/nginx/certs/key.pem
chmod 644 /home/kuda_ru/nginx/certs/cert.pem
chmod 600 /home/kuda_ru/nginx/certs/key.pem

if docker exec kuda_nginx nginx -t 2>/dev/null; then
  docker exec kuda_nginx nginx -s reload
fi
