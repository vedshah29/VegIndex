const PHOTO_NAME_RE = /^places\/[A-Za-z0-9_.-]+\/photos\/[A-Za-z0-9_.-]+$/;

module.exports = async function handler(req, res) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return res.status(404).end();
  }

  const photoName = typeof req.query.name === "string" ? req.query.name.trim() : "";
  if (!PHOTO_NAME_RE.test(photoName) || photoName.includes("..")) {
    return res.status(400).json({ error: "Invalid photo reference" });
  }

  try {
    const mediaUrl = `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=800&key=${encodeURIComponent(
      apiKey
    )}`;
    const upstream = await fetch(mediaUrl, { redirect: "follow" });

    if (!upstream.ok) {
      return res.status(upstream.status).end();
    }

    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await upstream.arrayBuffer();

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=604800, s-maxage=604800, immutable");
    return res.status(200).send(Buffer.from(arrayBuffer));
  } catch {
    return res.status(502).end();
  }
};
