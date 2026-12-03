module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200).json({
    mapsApiKey: process.env.GOOGLE_MAPS_API_KEY || "",
    placesEnabled: Boolean(process.env.GOOGLE_PLACES_API_KEY)
  });
};
