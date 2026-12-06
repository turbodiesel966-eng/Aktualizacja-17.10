import { handleAffHubImport } from "./affhub-ingest.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { parseFeed, feedConfig, isWorkshopProduct, sanitizeFtsQuery } from "./index.mjs";

test("parses common JSON product feeds with an HTTPS affiliate URL", () => {
  const feed = { program: "Example partner", category: "narzedzia" };
  const rows = parseFeed(JSON.stringify([
    {
      id: "tool-1",
      title: "Klucz dynamometryczny",
      description: "Zakres 20–200 Nm do motocykla",
      brand: "Example",
      link: "https://shop.example/product/tool-1",
      image_url: "https://shop.example/images/tool-1.jpg",
      price: "129,90",
      currency: "PLN"
    }
  ]), feed, "application/json");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].external_id, "tool-1");
  assert.equal(rows[0].title, "Klucz dynamometryczny");
  assert.equal(rows[0].price, 129.9);
  assert.equal(rows[0].program, "Example partner");
  assert.equal(rows[0].is_workshop, 1);
});

test("parses XML product/item feeds from the supplied response body", () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <products><product>
      <id>part-7</id>
      <name>Świeca zapłonowa motocykl</name>
      <description><![CDATA[Świeca do silnika 4T skuter]]></description>
      <brand>Example</brand>
      <link>https://shop.example/part-7</link>
      <image_link>https://shop.example/images/part-7.jpg</image_link>
      <price>19.99 PLN</price>
      <currency>PLN</currency>
    </product></products>`;
  const rows = parseFeed(xml, { program: "Example partner", category: "czesci" }, "application/xml");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].external_id, "part-7");
  assert.equal(rows[0].title, "Świeca zapłonowa motocykl");
  assert.equal(rows[0].description, "Świeca do silnika 4T skuter");
  assert.equal(rows[0].product_url, "https://shop.example/part-7");
  assert.equal(rows[0].is_workshop, 1);
});

test("isWorkshopProduct correctly identifies workshop and motorcycle scope", () => {
  assert.equal(isWorkshopProduct("Klucz płasko-oczkowy", "narzędzia i sprzęt warsztatowy", "stal crv"), 1);
  assert.equal(isWorkshopProduct("Gaźnik Dellorto 21mm", "części", "tuning skutera"), 1);
  assert.equal(isWorkshopProduct("Olej silnikowy Motul 10W40 4T", "płyny", "do motocykli"), 1);
  assert.equal(isWorkshopProduct("Filtr oleju HifloFiltro", "części", "quad atv"), 1);
  assert.equal(isWorkshopProduct("Kosiarka elektryczna ogrodowa", "ogród", "zielony trawnik"), 0);
});

test("excludes garden-only and car-only products while retaining explicit motorcycle fit", () => {
  assert.equal(isWorkshopProduct("Kosiarka elektryczna ogrodowa", "ogród", "do trawnika"), 0);
  assert.equal(isWorkshopProduct("Gaźnik do kosy spalinowej", "części do urządzeń ogrodowych", "silnik 2T"), 0);
  assert.equal(isWorkshopProduct("Dywaniki samochodowe gumowe", "akcesoria samochodowe", ""), 0);
  assert.equal(isWorkshopProduct("Gaźnik benzynowy do podkaszarki DEMON", "części", "2T"), 0);
  assert.equal(isWorkshopProduct("Głowica kompletna silnika", "części", ""), 0);
  assert.equal(isWorkshopProduct("Klucz dynamometryczny 20–200 Nm", "narzędzia i sprzęt warsztatowy", ""), 1);
  assert.equal(isWorkshopProduct("Filtr oleju", "części", "do quada ATV"), 1);

  assert.equal(isWorkshopProduct("Podnośnik motocyklowy", "akcesoria samochodowe", "do motocykla"), 1);
  assert.equal(isWorkshopProduct("Regulator napięcia 12V", "elektronika i diagnostyka", "do skutera 4T"), 1);
  assert.equal(isWorkshopProduct("Głowica kompletna silnika", "części", ""), 0);
  assert.equal(isWorkshopProduct("Filtr oleju", "części", ""), 0);
  assert.equal(isWorkshopProduct("Zestaw kluczy warsztatowych", "narzędzia i sprzęt warsztatowy", "uniwersalny"), 1);
  assert.equal(isWorkshopProduct("Akcesoria samochodowe - kamera cofania", "akcesoria samochodowe", "do auta"), 0);
  assert.equal(isWorkshopProduct("Prostownik samochodowy 12V", "akcesoria samochodowe", "do auta"), 0);
  assert.equal(isWorkshopProduct("Akumulator AGM 12V 120Ah", "Akcesoria Off-Road", "do systemów zasilania awaryjnego"), 0);
  assert.equal(isWorkshopProduct("Akumulator AGM 12V", "Części motocyklowe", ""), 1);
  assert.equal(isWorkshopProduct("Akumulator AGM 12V 120Ah", "Przetwornice napięcia > Akumulatory", "do systemów zasilania awaryjnego"), 0);
  assert.equal(isWorkshopProduct("Koszulka t-shirt Rally-Raid Toyota Gazoo Racing", "Koszulki t-shirt/Męskie", "kolekcja off-road W2RC"), 0);
  assert.equal(isWorkshopProduct("Fotel Sparco EVO QRT", "Fotele/Z homologacją FIA", "fotel rajdowy off-road"), 0);
  assert.equal(isWorkshopProduct("Akumulator AGM 12V 120Ah", "Przetwornice napięcia > Akumulatory", "do UPS"), 0);
  assert.equal(isWorkshopProduct("Frez tarnik do drewna", "Narzędzia i sprzęt warsztatowy > Frezy", "do szlifowania drewna"), 0);
  assert.equal(isWorkshopProduct("Spinki samochodowe", "akcesoria samochodowe", "zastosowanie również przy motocyklach i quadach"), 1);
  assert.equal(isWorkshopProduct("Zestaw do synchronizacji regulacji gaźników spalinowych", "Dom i ogród", "narzędzie mechanika"), 1);
});
test("sanitizeFtsQuery produces safe FTS5 prefix tokens", () => {
  assert.equal(sanitizeFtsQuery("multimetr"), '"multimetr"*');
  assert.equal(sanitizeFtsQuery('klucz 1/2"'), '"klucz"* AND "1"* AND "2"*');
  assert.equal(sanitizeFtsQuery(""), "");
  assert.equal(sanitizeFtsQuery("   "), "");
});

test("rejects feed URLs outside the exact HTTPS hostname allowlist", async () => {
  await assert.rejects(
    feedConfig({ FEED_CONFIG: JSON.stringify([{ program: "Bad", url: "https://evil.example/feed" }]), FEED_ALLOWED_HOSTS: "feed.example" }),
    /allowlisted HTTPS hostname/
  );
});

test("rejects feed URLs with credentials, custom ports or non-HTTPS schemes", async () => {
  for (const url of [
    "http://feed.example/products.xml",
    "https://user:pass@feed.example/products.xml",
    "https://feed.example:8443/products.xml"
  ]) {
    await assert.rejects(
      feedConfig({ FEED_CONFIG: JSON.stringify([{ program: "Bad", url }]), FEED_ALLOWED_HOSTS: "feed.example" })
    );
  }
});

test("accepts one exact allowlisted HTTPS feed URL", async () => {
  const feeds = await feedConfig({
    FEED_CONFIG: JSON.stringify([{ program: "Good", url: "https://feed.example/data.xml", category: "czesci" }]),
    FEED_ALLOWED_HOSTS: "feed.example"
  });
  assert.equal(feeds.length, 1);
  assert.equal(feeds[0].program, "Good");
});


test("AFF HUB staging import accepts motorcycle offers and rejects irrelevant products", async () => {
  const writes = [];
  const db = {
    prepare(sql) {
      return { bind(...args) { return { sql, args }; } };
    },
    async batch(items) { writes.push(...items); return { success: true }; }
  };
  const request = new Request("https://market-staging.example/admin/affhub-import", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ offers: [
      { program: "AFF HUB / Tooles", external_id: "spark-1", title: "Świeca zapłonowa do motocykla", category: "części", price: "29,90", currency: "PLN", product_url: "https://partner.example/click?id=1" },
      { program: "AFF HUB / sklep", external_id: "mower-1", title: "Kosiarka elektryczna", category: "ogród", price: 499, currency: "PLN", product_url: "https://partner.example/mower" },
      { program: "AFF HUB / sklep", external_id: "bad-1", title: "Filtr oleju do skutera", category: "części", price: 19, currency: "PLN", product_url: "http://insecure.example/item" }
    ] })
  });
  const response = await handleAffHubImport(request, { DB: db }, isWorkshopProduct);
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.equal(result.imported, 1);
  assert.equal(result.rejected, 2);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].args[1], "spark-1");
});

test("AFF HUB staging import enforces batch size and HTTPS URLs", async () => {
  const request = new Request("https://market-staging.example/admin/affhub-import", {
    method: "POST", body: JSON.stringify({ offers: Array.from({length:101},(_,i)=>({id:String(i)})) })
  });
  const response = await handleAffHubImport(request, { DB: { prepare() { throw new Error("must not write"); } } }, isWorkshopProduct);
  assert.equal(response.status, 400);
});
