#!/usr/bin/env bash
set -euo pipefail

DOMAIN="${DOMAIN:-pd-sentra-atap.contentfactory.click}"
API_BASE="${API_BASE:-https://$DOMAIN/api}"
APP_PROD="${APP_PROD:-/var/www/pd-sentra-atap}"
API_PORT="${API_PORT:-8735}"

PASS=0
FAIL=0
CREATED_PRODUCT_ID=""
CREATED_LEAD_ID=""
TOKEN=""

ok() {
  PASS=$((PASS+1))
  echo "✅ $1"
}

bad() {
  FAIL=$((FAIL+1))
  echo "❌ $1"
}

section() {
  echo
  echo "===== $1 ====="
}

json_get() {
  python3 - "$1" "$2" <<'PY'
import json, sys
raw = sys.argv[1]
key = sys.argv[2]
try:
    data = json.loads(raw)
    value = data
    for part in key.split("."):
        if isinstance(value, list):
            value = value[int(part)]
        else:
            value = value.get(part)
    if value is None:
        sys.exit(2)
    print(value)
except Exception:
    sys.exit(1)
PY
}

cleanup() {
  echo
  echo "===== CLEANUP ====="

  if [ -n "${CREATED_LEAD_ID:-}" ] && [ -n "${TOKEN:-}" ]; then
    curl -k -sS -X DELETE "$API_BASE/admin/leads/$CREATED_LEAD_ID" \
      -H "Authorization: Bearer $TOKEN" >/dev/null || true
    echo "Cleaned lead: $CREATED_LEAD_ID"
  fi

  if [ -n "${CREATED_PRODUCT_ID:-}" ] && [ -n "${TOKEN:-}" ]; then
    curl -k -sS -X DELETE "$API_BASE/admin/products/$CREATED_PRODUCT_ID" \
      -H "Authorization: Bearer $TOKEN" >/dev/null || true
    echo "Cleaned product: $CREATED_PRODUCT_ID"
  fi
}
trap cleanup EXIT

section "1. STATIC / NGINX / LOCAL CHECK"

if sudo nginx -t >/tmp/pd_nginx_test.log 2>&1; then
  ok "Nginx config valid"
else
  cat /tmp/pd_nginx_test.log
  bad "Nginx config invalid"
  exit 1
fi

if [ -f "$APP_PROD/app.js" ]; then
  if command -v node >/dev/null 2>&1; then
    if node --check "$APP_PROD/app.js" >/tmp/pd_js_check.log 2>&1; then
      ok "Frontend app.js syntax valid"
    else
      cat /tmp/pd_js_check.log
      bad "Frontend app.js syntax invalid"
      exit 1
    fi
  else
    echo "⚠️ node not found, skip JS syntax check"
  fi
else
  bad "Frontend app.js not found at $APP_PROD/app.js"
  exit 1
fi

LOCAL_HEALTH="$(curl -sS "http://127.0.0.1:$API_PORT/api/health" || true)"
echo "$LOCAL_HEALTH" | python3 -m json.tool || true
if echo "$LOCAL_HEALTH" | grep -q "PD Sentra Atap Backend"; then
  ok "Local backend points to PD Sentra Atap Backend"
else
  bad "Local backend health is not PD Sentra Atap Backend"
  exit 1
fi

section "2. DOMAIN API ROUTING"

DOMAIN_HEALTH="$(curl -k -sS "$API_BASE/health" || true)"
echo "$DOMAIN_HEALTH" | python3 -m json.tool || true

if echo "$DOMAIN_HEALTH" | grep -q "PD Sentra Atap Backend"; then
  ok "HTTPS API points to PD Sentra Atap Backend"
else
  bad "HTTPS API is not PD Sentra Atap Backend"
  echo "Got:"
  echo "$DOMAIN_HEALTH"
  exit 1
fi

section "3. PUBLIC API"

SETTINGS="$(curl -k -sS "$API_BASE/public/settings")"
echo "$SETTINGS" | python3 -m json.tool | head -80
if echo "$SETTINGS" | grep -q "PD Sentra Atap"; then
  ok "Public settings available"
else
  bad "Public settings missing expected store name"
  exit 1
fi

PRODUCTS="$(curl -k -sS "$API_BASE/public/products")"
echo "$PRODUCTS" | python3 -m json.tool | head -80
PRODUCT_COUNT="$(python3 - <<PY
import json
data=json.loads('''$PRODUCTS''')
print(len(data))
PY
)"
if [ "$PRODUCT_COUNT" -ge 1 ]; then
  ok "Public products available: $PRODUCT_COUNT"
else
  bad "Public products empty"
  exit 1
fi

section "4. ADMIN AUTH"

LOGIN_RESPONSE="$(curl -k -sS -X POST "$API_BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"SentraAtap2026"}')"

echo "$LOGIN_RESPONSE" | python3 -m json.tool || true
TOKEN="$(json_get "$LOGIN_RESPONSE" "token" || true)"

if [ -n "$TOKEN" ]; then
  ok "Admin login returns token"
else
  bad "Admin login failed"
  exit 1
fi

section "5. ADMIN PRODUCT CRUD"

STAMP="$(date +%Y%m%d%H%M%S)"
PRODUCT_PAYLOAD="$(cat <<JSON
{
  "brand": "SmokeTest",
  "name": "Genteng Test API $STAMP",
  "category": "Genteng Beton",
  "color": "Charcoal",
  "price": "Rp 0 - Smoke Test",
  "size": "33 x 42 cm",
  "coverage": "10 pcs/m²",
  "tilesPerM2": "10",
  "description": "Produk dummy untuk smoke test API production.",
  "image": "",
  "active": true
}
JSON
)"

CREATE_PRODUCT="$(curl -k -sS -X POST "$API_BASE/admin/products" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "$PRODUCT_PAYLOAD")"

echo "$CREATE_PRODUCT" | python3 -m json.tool || true
CREATED_PRODUCT_ID="$(json_get "$CREATE_PRODUCT" "id" || true)"

if [ -n "$CREATED_PRODUCT_ID" ]; then
  ok "Product created with id $CREATED_PRODUCT_ID"
else
  bad "Product creation failed"
  exit 1
fi

UPDATE_PRODUCT_PAYLOAD="$(cat <<JSON
{
  "brand": "SmokeTest",
  "name": "Genteng Test API $STAMP Updated",
  "category": "Genteng Beton",
  "color": "Grey",
  "price": "Rp 1 - Smoke Test",
  "size": "33 x 42 cm",
  "coverage": "10 pcs/m²",
  "tilesPerM2": "10",
  "description": "Produk dummy updated untuk smoke test API production.",
  "image": "",
  "active": true
}
JSON
)"

UPDATE_PRODUCT="$(curl -k -sS -X PATCH "$API_BASE/admin/products/$CREATED_PRODUCT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "$UPDATE_PRODUCT_PAYLOAD")"

echo "$UPDATE_PRODUCT" | python3 -m json.tool || true
if echo "$UPDATE_PRODUCT" | grep -q "Updated"; then
  ok "Product update works"
else
  bad "Product update failed"
  exit 1
fi

PUBLIC_PRODUCTS_AFTER_CREATE="$(curl -k -sS "$API_BASE/public/products")"
if echo "$PUBLIC_PRODUCTS_AFTER_CREATE" | grep -q "Genteng Test API $STAMP Updated"; then
  ok "Created product appears in public API"
else
  bad "Created product not visible in public API"
  exit 1
fi

section "6. PUBLIC LEAD CREATE + ADMIN LEAD MANAGE"

LEAD_PAYLOAD="$(cat <<JSON
{
  "customerName": "Smoke Test Customer",
  "customerWhatsapp": "081234567890",
  "projectLocation": "Jakarta Timur",
  "productId": $CREATED_PRODUCT_ID,
  "area": "123",
  "needType": "Renovasi atap",
  "urgency": "Butuh bulan ini",
  "attachmentName": "",
  "notes": "Lead dummy dari automatic smoke test.",
  "message": "Halo PD Sentra Atap, ini lead smoke test otomatis."
}
JSON
)"

CREATE_LEAD="$(curl -k -sS -X POST "$API_BASE/public/leads" \
  -H "Content-Type: application/json" \
  -d "$LEAD_PAYLOAD")"

echo "$CREATE_LEAD" | python3 -m json.tool || true
CREATED_LEAD_ID="$(json_get "$CREATE_LEAD" "id" || true)"

if [ -n "$CREATED_LEAD_ID" ]; then
  ok "Public lead created with id $CREATED_LEAD_ID"
else
  bad "Public lead creation failed"
  exit 1
fi

ADMIN_LEADS="$(curl -k -sS "$API_BASE/admin/leads" \
  -H "Authorization: Bearer $TOKEN")"

if echo "$ADMIN_LEADS" | grep -q "Smoke Test Customer"; then
  ok "Created lead appears in admin leads"
else
  bad "Created lead not found in admin leads"
  exit 1
fi

UPDATE_LEAD="$(curl -k -sS -X PATCH "$API_BASE/admin/leads/$CREATED_LEAD_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"Dihubungi"}')"

echo "$UPDATE_LEAD" | python3 -m json.tool || true
if echo "$UPDATE_LEAD" | grep -q "Dihubungi"; then
  ok "Lead status update works"
else
  bad "Lead status update failed"
  exit 1
fi

section "7. PAGE CHECK"

if curl -k -I "https://$DOMAIN/" | head | grep -qE "HTTP/.* 200|HTTP/.* 301|HTTP/.* 302"; then
  ok "Public page reachable"
else
  bad "Public page not reachable"
  exit 1
fi

if curl -k -I "https://$DOMAIN/admin.html" | head | grep -qE "HTTP/.* 200|HTTP/.* 301|HTTP/.* 302"; then
  ok "Admin page reachable"
else
  bad "Admin page not reachable"
  exit 1
fi

section "RESULT"
echo "PASS=$PASS"
echo "FAIL=$FAIL"

if [ "$FAIL" -eq 0 ]; then
  echo "🎉 ALL P2 SMOKE TESTS PASSED"
else
  echo "Some tests failed."
  exit 1
fi
