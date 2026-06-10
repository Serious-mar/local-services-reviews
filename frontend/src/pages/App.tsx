import React, { useEffect, useMemo, useState } from "react";
import {
  createReview,
  fetchPlaceDetails,
  fetchPlaces,
  type Place,
  type Review
} from "../api/client";
import { Stars } from "../components/Stars";

const categoryLabels: Record<string, string> = {
  "": "Wszystkie",
  restaurant: "Restauracje",
  shop: "Sklepy",
  service: "Usługi",
  attraction: "Atrakcje"
};

function fmtCategory(c: string) {
  return categoryLabels[c] ?? c;
}

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("pl-PL");
}

export function App() {
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [minRating, setMinRating] = useState("");

  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [reviewForm, setReviewForm] = useState({
    author_name: "",
    rating: 5,
    comment: ""
  });
  const [savingReview, setSavingReview] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const filters = useMemo(
    () => ({ q, city, category, minRating }),
    [q, city, category, minRating]
  );

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    setError(null);
    fetchPlaces(filters)
      .then((p) => {
        if (cancel) return;
        setPlaces(p);
        if (!selectedId && p.length) setSelectedId(p[0]!.id);
      })
      .catch((e: unknown) => {
        if (cancel) return;
        setError(e instanceof Error ? e.message : "Błąd pobierania.");
      })
      .finally(() => {
        if (cancel) return;
        setLoading(false);
      });
    return () => {
      cancel = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.q, filters.city, filters.category, filters.minRating]);

  useEffect(() => {
    if (!selectedId) return;
    let cancel = false;
    setSelectedPlace(null);
    setReviews([]);
    setSaveError(null);
    fetchPlaceDetails(selectedId)
      .then((d) => {
        if (cancel) return;
        setSelectedPlace(d.place);
        setReviews(d.reviews);
      })
      .catch((e: unknown) => {
        if (cancel) return;
        setError(e instanceof Error ? e.message : "Błąd pobierania.");
      });
    return () => {
      cancel = true;
    };
  }, [selectedId]);

  async function onAddReview() {
    if (!selectedId) return;
    setSavingReview(true);
    setSaveError(null);
    try {
      const created = await createReview(selectedId, reviewForm);
      setReviews((r) => [created, ...r]);
      setReviewForm({ author_name: "", rating: 5, comment: "" });
      // refresh place stats
      const d = await fetchPlaceDetails(selectedId);
      setSelectedPlace(d.place);
    } catch (e: unknown) {
      setSaveError(e instanceof Error ? e.message : "Błąd zapisu.");
    } finally {
      setSavingReview(false);
    }
  }

  return (
    <div className="container">
      <div className="topbar">
        <div className="brand">
          <div className="brandTitle">Local Services Reviews</div>
          <div className="brandSub">
            Recenzje i rekomendacje lokalnych usług (projekt chmurowy)
          </div>
        </div>
        <div className="pill">
          Backend: <span className="muted">/api</span>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <div className="cardHeader">
            <div>
              <div className="placeTitle">Wyszukiwanie i filtrowanie</div>
              <div className="muted" style={{ fontSize: 13 }}>
                Szukaj rekomendacji po nazwie/opisie, mieście, kategorii i ocenie.
              </div>
            </div>
            <div className="pill">
              Wyniki: <b style={{ color: "white" }}>{places.length}</b>
            </div>
          </div>
          <div className="cardBody">
            <div className="filters">
              <div>
                <label>Fraza</label>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="np. pierogi, serwis, widok..."
                />
              </div>
              <div>
                <label>Miasto</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="np. Kraków"
                />
              </div>
              <div>
                <label>Min. ocena</label>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(e.target.value)}
                >
                  <option value="">dowolna</option>
                  <option value="5">5</option>
                  <option value="4">4+</option>
                  <option value="3">3+</option>
                  <option value="2">2+</option>
                  <option value="1">1+</option>
                </select>
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label>Kategoria</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {Object.entries(categoryLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && <div className="error" style={{ marginTop: 12 }}>{error}</div>}
            {loading && (
              <div className="muted" style={{ marginTop: 12 }}>
                Ładowanie...
              </div>
            )}

            <div className="list" style={{ marginTop: 14 }}>
              {places.map((p) => (
                <div
                  key={p.id}
                  className="placeRow"
                  onClick={() => setSelectedId(p.id)}
                  role="button"
                  aria-label={`Wybierz ${p.name}`}
                  style={{
                    borderColor:
                      selectedId === p.id
                        ? "rgba(124, 58, 237, 0.7)"
                        : undefined
                  }}
                >
                  <div className="split" style={{ justifyContent: "space-between" }}>
                    <div className="placeTitle">{p.name}</div>
                    <div className="rating">
                      <Stars value={p.avg_rating} />{" "}
                      <span style={{ fontWeight: 800 }}>
                        {Number(p.avg_rating).toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <div className="placeMeta">
                    <span className="pill">{fmtCategory(p.category)}</span>
                    <span className="pill">{p.city}</span>
                    <span className="pill">{p.reviews_count} opinii</span>
                  </div>
                </div>
              ))}
              {!loading && places.length === 0 && (
                <div className="muted">Brak wyników dla podanych filtrów.</div>
              )}
            </div>

            <div className="footerNote">
              Tip: wpisz miasto i ustaw „Min. ocena 4+”, aby szybko znaleźć najlepsze miejsca.
            </div>
          </div>
        </div>

        <div className="card">
          <div className="cardHeader">
            <div>
              <div className="placeTitle">Szczegóły miejsca</div>
              <div className="muted" style={{ fontSize: 13 }}>
                Dodaj recenzję (1–5) i zobacz aktualizację średniej.
              </div>
            </div>
            {selectedPlace && (
              <div className="pill">
                <Stars value={selectedPlace.avg_rating} />{" "}
                <b style={{ color: "white" }}>
                  {Number(selectedPlace.avg_rating).toFixed(1)}
                </b>
              </div>
            )}
          </div>

          <div className="cardBody">
            {!selectedPlace ? (
              <div className="muted">Wybierz miejsce z listy.</div>
            ) : (
              <>
                <div className="placeTitle" style={{ marginBottom: 8 }}>
                  {selectedPlace.name}
                </div>
                <div className="placeMeta" style={{ marginBottom: 10 }}>
                  <span className="pill">{fmtCategory(selectedPlace.category)}</span>
                  <span className="pill">{selectedPlace.city}</span>
                  <span className="pill">{selectedPlace.address}</span>
                </div>
                <div className="muted" style={{ marginBottom: 14 }}>
                  {selectedPlace.description}
                </div>

                <div className="card" style={{ boxShadow: "none" }}>
                  <div className="cardHeader">
                    <div className="placeTitle">Dodaj recenzję</div>
                    <button
                      className="btn btnPrimary"
                      onClick={onAddReview}
                      disabled={savingReview}
                    >
                      {savingReview ? "Zapisywanie..." : "Zapisz"}
                    </button>
                  </div>
                  <div className="cardBody">
                    <div style={{ display: "grid", gap: 10 }}>
                      <div>
                        <label>Autor</label>
                        <input
                          value={reviewForm.author_name}
                          onChange={(e) =>
                            setReviewForm((s) => ({
                              ...s,
                              author_name: e.target.value
                            }))
                          }
                          placeholder="np. Jan"
                        />
                      </div>
                      <div className="split">
                        <div style={{ flex: 1 }}>
                          <label>Ocena</label>
                          <select
                            value={reviewForm.rating}
                            onChange={(e) =>
                              setReviewForm((s) => ({
                                ...s,
                                rating: Number(e.target.value)
                              }))
                            }
                          >
                            {[5, 4, 3, 2, 1].map((v) => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="pill" style={{ height: 34, alignSelf: "end" }}>
                          <Stars value={reviewForm.rating} />
                        </div>
                      </div>
                      <div>
                        <label>Komentarz</label>
                        <textarea
                          value={reviewForm.comment}
                          onChange={(e) =>
                            setReviewForm((s) => ({ ...s, comment: e.target.value }))
                          }
                          placeholder="Napisz krótko co Ci się podobało..."
                        />
                      </div>
                      {saveError && <div className="error">{saveError}</div>}
                      <div className="muted" style={{ fontSize: 12 }}>
                        Dane są walidowane po stronie backendu (Zod + ograniczenia w bazie).
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ height: 14 }} />
                <div className="placeTitle" style={{ marginBottom: 10 }}>
                  Recenzje ({reviews.length})
                </div>
                <div className="reviews">
                  {reviews.map((r) => (
                    <div key={r.id} className="review">
                      <div className="reviewTop">
                        <div className="split">
                          <div className="reviewAuthor">{r.author_name}</div>
                          <span className="pill">
                            <Stars value={r.rating} />{" "}
                            <b style={{ color: "white" }}>{r.rating}</b>
                          </span>
                        </div>
                        <div className="reviewDate">{fmtDate(r.created_at)}</div>
                      </div>
                      <div className="reviewComment">{r.comment}</div>
                    </div>
                  ))}
                  {reviews.length === 0 && (
                    <div className="muted">Brak recenzji. Dodaj pierwszą.</div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

