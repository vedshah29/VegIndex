module.exports = async function handler(req, res) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return res.status(200).json({ found: false, reason: "missing_key" });
  }

  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (!query || query.length > 200) {
    return res.status(400).json({ found: false, error: "Invalid query" });
  }

  try {
    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.photos,places.rating,places.userRatingCount,places.currentOpeningHours,places.googleMapsUri"
      },
      body: JSON.stringify({
        textQuery: query,
        maxResultCount: 1
      })
    });

    if (!response.ok) {
      let detail = "";
      try {
        const errJson = await response.json();
        detail = errJson && errJson.error && errJson.error.message ? errJson.error.message : "";
      } catch {}
      return res.status(200).json({ found: false, status: response.status, detail });
    }

    const data = await response.json();
    const place = Array.isArray(data.places) ? data.places[0] : null;
    if (!place) {
      return res.status(200).json({ found: false });
    }

    const firstPhoto = Array.isArray(place.photos) && place.photos.length > 0 ? place.photos[0] : null;
    const photoName = firstPhoto && firstPhoto.name ? firstPhoto.name : null;

    res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
    return res.status(200).json({
      found: true,
      placeId: place.id || null,
      rating: typeof place.rating === "number" ? place.rating : null,
      userRatingCount: typeof place.userRatingCount === "number" ? place.userRatingCount : null,
      openNow:
        place.currentOpeningHours && typeof place.currentOpeningHours.openNow === "boolean"
          ? place.currentOpeningHours.openNow
          : null,
      weekdayDescriptions:
        place.currentOpeningHours && Array.isArray(place.currentOpeningHours.weekdayDescriptions)
          ? place.currentOpeningHours.weekdayDescriptions
          : null,
      googleMapsUri: place.googleMapsUri || null,
      photoUrl: photoName ? `/api/place-photo?name=${encodeURIComponent(photoName)}` : null
    });
  } catch (err) {
    return res.status(200).json({ found: false, error: "lookup_failed" });
  }
};
