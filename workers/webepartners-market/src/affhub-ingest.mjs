// Protected AFF HUB -> NAPRAWNIK MARKET staging ingestion.
// This module is only called behind the existing MARKET_ADMIN_TOKEN gate.
const MAX_BODY_BYTES = 512 * 1024;
const MAX_BATCH = 100;
const clean = (v, max=500) => String(v ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0,max);
function httpsUrl(value, required=false) {
  if (!value && !required) return null;
  try {
    const u = new URL(String(value));
    if (u.protocol !== "https:" || u.username || u.password || u.hash || (u.port && u.port !== "443")) return null;
    return u.href;
  } catch { return null; }
}
export async function handleAffHubImport(request, env, isWorkshopProduct) {
  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BODY_BYTES) return Response.json({error:"Payload too large"}, {status:413});
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return Response.json({error:"Payload too large"}, {status:413});
  let payload;
  try { payload = JSON.parse(raw); } catch { return Response.json({error:"Invalid JSON"}, {status:400}); }
  const offers = Array.isArray(payload) ? payload : payload?.offers;
  if (!Array.isArray(offers) || offers.length === 0 || offers.length > MAX_BATCH) {
    return Response.json({error:"offers must contain 1–100 items"}, {status:400});
  }
  let imported=0, rejected=0;
  const seen = new Set();
  const statements=[];
  for (const offer of offers) {
    const program=clean(offer?.program || offer?.network || "AFF HUB",120);
    const externalId=clean(offer?.external_id || offer?.id || offer?.sku,180);
    const title=clean(offer?.title || offer?.name,300);
    const description=clean(offer?.description,2000);
    const brand=clean(offer?.brand,200);
    const category=clean(offer?.category || "inne",100);
    const productUrl=httpsUrl(offer?.product_url || offer?.affiliate_url || offer?.url,true);
    const imageUrl=httpsUrl(offer?.image_url || offer?.image,false);
    const currency=clean(offer?.currency || "PLN",3).toUpperCase();
    const price=offer?.price == null || offer.price === "" ? null : Number(String(offer.price).replace(",","."));
    const dedupeKey=program+"\u0000"+externalId;
    if (!externalId || !title || !productUrl || !/^[A-Z]{3}$/.test(currency) ||
        (price !== null && (!Number.isFinite(price) || price <= 0 || price > 10000000)) ||
        !isWorkshopProduct(title,category,description) || seen.has(dedupeKey)) {
      rejected++; continue;
    }
    seen.add(dedupeKey);
    statements.push(env.DB.prepare(`INSERT INTO market_products
      (program,external_id,title,description,brand,category,price,currency,product_url,image_url,is_workshop,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,datetime('now'))
      ON CONFLICT(program,external_id) DO UPDATE SET
      title=excluded.title,description=excluded.description,brand=excluded.brand,
      category=excluded.category,price=excluded.price,currency=excluded.currency,
      product_url=excluded.product_url,image_url=excluded.image_url,is_workshop=1,updated_at=datetime('now')`)
      .bind(program,externalId,title,description,brand,category,price,currency,productUrl,imageUrl));
  }
  for(let i=0;i<statements.length;i+=50) await env.DB.batch(statements.slice(i,i+50));
  imported=statements.length;
  return Response.json({ok:true,received:offers.length,imported,rejected,source:"AFF HUB",environment:"staging"});
}
