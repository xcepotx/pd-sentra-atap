import json
import ssl
import urllib.request
from datetime import datetime, timedelta, timezone

API_BASE = "https://pd-sentra-atap.contentfactory.click/api"
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "SentraAtap2026"

ctx = ssl._create_unverified_context()


def request_json(path, method="GET", payload=None, token=None):
    data = None
    headers = {"Content-Type": "application/json"}

    if token:
        headers["Authorization"] = f"Bearer {token}"

    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")

    req = urllib.request.Request(
        API_BASE + path,
        data=data,
        headers=headers,
        method=method,
    )

    with urllib.request.urlopen(req, context=ctx, timeout=20) as res:
        raw = res.read().decode("utf-8")
        return json.loads(raw) if raw else None


def product_label(product):
    if not product:
        return "Konsultasi umum"
    return f"{product.get('brand', '-') } - {product.get('name', '-')}"


def pick_product(products, keyword):
    keyword = keyword.lower()
    for p in products:
        text = f"{p.get('brand','')} {p.get('name','')} {p.get('category','')}".lower()
        if keyword in text:
            return p
    return products[0] if products else None


def build_message(lead, product):
    return "\n".join([
        "Halo PD Sentra Atap, saya mau minta penawaran genteng.",
        "",
        f"Nama: {lead['customerName']}",
        f"No. WhatsApp: {lead['customerWhatsapp']}",
        f"Lokasi proyek: {lead['projectLocation']}",
        f"Produk pilihan: {product_label(product)}",
        f"Estimasi luas: {lead['area']} m²",
        f"Kebutuhan: {lead['needType']}",
        f"Target pembelian: {lead['urgency']}",
        f"Lampiran: {lead.get('attachmentName') or '-'}",
        "",
        f"Catatan: {lead['notes']}",
        "",
        "Mohon dibantu cek stok, harga terbaru, kebutuhan aksesoris/nok, dan estimasi pengiriman."
    ])


def main():
    print("===== 1. HEALTH CHECK =====")
    health = request_json("/health")
    print(json.dumps(health, ensure_ascii=False, indent=2))

    if "PD Sentra Atap Backend" not in json.dumps(health, ensure_ascii=False):
        raise SystemExit("STOP: API belum mengarah ke PD Sentra Atap Backend.")

    print("\n===== 2. LOGIN ADMIN =====")
    login = request_json("/auth/login", method="POST", payload={
        "username": ADMIN_USERNAME,
        "password": ADMIN_PASSWORD,
    })
    token = login["token"]
    print("TOKEN_OK=true")

    print("\n===== 3. LOAD PRODUCTS =====")
    products = request_json("/public/products")
    print(f"PRODUCT_COUNT={len(products)}")

    p_beton = pick_product(products, "beton")
    p_keramik = pick_product(products, "keramik")
    p_tanah = pick_product(products, "tanah")
    p_metal = pick_product(products, "metal")
    p_nok = pick_product(products, "nok")

    existing = request_json("/admin/leads", token=token)
    existing_names = {lead.get("customerName") or lead.get("customer_name") for lead in existing}
    print(f"EXISTING_LEAD_COUNT={len(existing)}")

    now = datetime.now(timezone.utc)

    dummy_data = [
        {
            "customerName": "Bapak Hendra Wijaya",
            "customerWhatsapp": "081284650123",
            "projectLocation": "Cipinang Cempedak, Jakarta Timur",
            "product": p_beton,
            "area": "120",
            "needType": "Renovasi atap",
            "urgency": "Butuh bulan ini",
            "attachmentName": "foto-rangka-atap-hendra.jpg",
            "notes": "Ingin genteng warna hitam/charcoal. Mohon bantu hitungkan kebutuhan genteng utama, nok, dan estimasi pengiriman.",
            "status": "Baru",
            "minutesAgo": 35,
        },
        {
            "customerName": "Ibu Rina Maharani",
            "customerWhatsapp": "081298773455",
            "projectLocation": "Jatinegara, Jakarta Timur",
            "product": p_keramik,
            "area": "85",
            "needType": "Bangun baru",
            "urgency": "Siap beli jika cocok",
            "attachmentName": "denah-rumah-rina.pdf",
            "notes": "Mencari genteng keramik warna natural/brown untuk rumah 2 lantai. Ingin opsi yang terlihat premium.",
            "status": "Dihubungi",
            "minutesAgo": 90,
        },
        {
            "customerName": "Pak Agus Santoso",
            "customerWhatsapp": "085712340998",
            "projectLocation": "Bekasi Timur",
            "product": p_tanah,
            "area": "150",
            "needType": "Bangun baru",
            "urgency": "Butuh minggu ini",
            "attachmentName": "",
            "notes": "Butuh rekomendasi genteng tanah liat dan estimasi ongkos kirim ke Bekasi.",
            "status": "Baru",
            "minutesAgo": 180,
        },
        {
            "customerName": "CV Maju Bangun",
            "customerWhatsapp": "081377880221",
            "projectLocation": "Depok",
            "product": p_metal,
            "area": "240",
            "needType": "Tambah stok proyek",
            "urgency": "Butuh minggu ini",
            "attachmentName": "site-plan-proyek-depok.pdf",
            "notes": "Untuk proyek renovasi cepat, pertimbangkan genteng metal ringan dan aksesoris lengkap.",
            "status": "Deal",
            "minutesAgo": 360,
        },
        {
            "customerName": "Ibu Maya Lestari",
            "customerWhatsapp": "082112221909",
            "projectLocation": "Rawamangun, Jakarta Timur",
            "product": p_nok,
            "area": "60",
            "needType": "Konsultasi pilihan genteng",
            "urgency": "Masih survei",
            "attachmentName": "foto-atap-lama-maya.jpg",
            "notes": "Ingin konsultasi penggantian nok dan beberapa genteng yang pecah.",
            "status": "Baru",
            "minutesAgo": 720,
        },
        {
            "customerName": "Pak Dimas Pratama",
            "customerWhatsapp": "081315557701",
            "projectLocation": "Pondok Gede, Bekasi",
            "product": p_beton,
            "area": "98",
            "needType": "Renovasi atap",
            "urgency": "Butuh bulan ini",
            "attachmentName": "sketsa-ukuran-atap.jpg",
            "notes": "Tertarik genteng beton flat. Ingin dibantu bandingkan warna grey dan charcoal.",
            "status": "Dihubungi",
            "minutesAgo": 960,
        },
        {
            "customerName": "Ibu Sari Permata",
            "customerWhatsapp": "087887772110",
            "projectLocation": "Cakung, Jakarta Timur",
            "product": p_keramik,
            "area": "130",
            "needType": "Bangun baru",
            "urgency": "Masih survei",
            "attachmentName": "",
            "notes": "Mau cari genteng yang tahan lama dan warna tidak cepat pudar. Mohon rekomendasi brand.",
            "status": "Baru",
            "minutesAgo": 1440,
        },
        {
            "customerName": "Pak Yusuf Rahman",
            "customerWhatsapp": "081211987654",
            "projectLocation": "Tambun Selatan",
            "product": p_tanah,
            "area": "75",
            "needType": "Konsultasi pilihan genteng",
            "urgency": "Siap beli jika cocok",
            "attachmentName": "foto-rumah-yusuf.jpg",
            "notes": "Rumah konsep tropis. Mencari genteng natural terracotta dan informasi kebutuhan nok.",
            "status": "Batal",
            "minutesAgo": 2160,
        },
    ]

    print("\n===== 4. CREATE DUMMY LEADS =====")
    created = []
    skipped = []

    for item in dummy_data:
        if item["customerName"] in existing_names:
            skipped.append(item["customerName"])
            continue

        product = item["product"]
        lead_payload = {
            "customerName": item["customerName"],
            "customerWhatsapp": item["customerWhatsapp"],
            "projectLocation": item["projectLocation"],
            "productId": product["id"] if product else None,
            "area": item["area"],
            "needType": item["needType"],
            "urgency": item["urgency"],
            "attachmentName": item["attachmentName"],
            "notes": item["notes"],
        }
        lead_payload["message"] = build_message(lead_payload, product)

        lead = request_json("/public/leads", method="POST", payload=lead_payload)
        created.append(lead)

        if item["status"] != "Baru":
            lead = request_json(
                f"/admin/leads/{lead['id']}",
                method="PATCH",
                payload={"status": item["status"]},
                token=token,
            )

        print(f"CREATED lead_id={lead['id']} name={item['customerName']} status={item['status']}")

    if skipped:
        print("\nSKIPPED existing leads:")
        for name in skipped:
            print("-", name)

    print("\n===== 5. FINAL LEAD COUNT =====")
    final_leads = request_json("/admin/leads", token=token)
    print(f"FINAL_LEAD_COUNT={len(final_leads)}")

    status_count = {}
    for lead in final_leads:
        status = lead.get("status", "Baru")
        status_count[status] = status_count.get(status, 0) + 1

    print(json.dumps(status_count, ensure_ascii=False, indent=2))
    print("\n✅ Dummy leads selesai dibuat.")


if __name__ == "__main__":
    main()
