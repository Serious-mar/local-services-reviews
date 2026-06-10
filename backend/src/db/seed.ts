import { pool } from "./pool.js";

const seedPlaces = [
  {
    name: "Pierogarnia Pod Lipą",
    category: "restaurant",
    city: "Kraków",
    address: "ul. Długa 10",
    description: "Domowe pierogi, sezonowe menu i szybka obsługa."
  },
  {
    name: "Serwis Rowerowy Koło",
    category: "service",
    city: "Kraków",
    address: "al. Pokoju 5",
    description: "Przeglądy, naprawy, wymiana części i serwis hamulców."
  },
  {
    name: "Sklep Eko Koszyk",
    category: "shop",
    city: "Wrocław",
    address: "ul. Zielona 3",
    description: "Produkty bio, lokalne pieczywo i warzywa od rolników."
  },
  {
    name: "Punkt Widokowy Panorama",
    category: "attraction",
    city: "Wrocław",
    address: "Bulwar 1",
    description: "Bezpłatna atrakcja z pięknym widokiem na miasto."
  }
];

async function main() {
  const existing = await pool.query("SELECT COUNT(*)::int AS c FROM places");
  if ((existing.rows[0]?.c ?? 0) > 0) {
    // eslint-disable-next-line no-console
    console.log("[db] seed skipped (already has data)");
    return;
  }

  for (const p of seedPlaces) {
    const res = await pool.query<{ id: string }>(
      `
      INSERT INTO places (name, category, city, address, description)
      VALUES ($1,$2,$3,$4,$5)
      RETURNING id
      `,
      [p.name, p.category, p.city, p.address, p.description]
    );
    const placeId = res.rows[0]!.id;

    await pool.query(
      `
      INSERT INTO reviews (place_id, author_name, rating, comment)
      VALUES
        ($1,'Ania',5,'Super miejsce, polecam!'),
        ($1,'Bartek',4,'Bardzo dobrze, ale czasem kolejki.'),
        ($1,'Kasia',5,'Świetna jakość i miła obsługa.')
      `,
      [placeId]
    );
  }

  // eslint-disable-next-line no-console
  console.log("[db] seed done");
}

main()
  .then(async () => pool.end())
  .catch(async (err) => {
    // eslint-disable-next-line no-console
    console.error("[db] seed failed", err);
    await pool.end();
    process.exitCode = 1;
  });

