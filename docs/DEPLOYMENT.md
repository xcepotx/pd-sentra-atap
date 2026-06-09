# Deployment Notes

## Backend

App root:

/data/pd-sentra-atap/app/pd-sentra-atap

Start backend:

docker compose up -d --build

Health check:

curl -k https://pd-sentra-atap.contentfactory.click/api/health

## Frontend

Production frontend path:

/var/www/pd-sentra-atap

Nginx site:

/etc/nginx/sites-available/pd-sentra-atap

Reload Nginx:

sudo nginx -t
sudo systemctl reload nginx

## Security Reminder

The `.env` file must stay on the server only and must not be committed.
