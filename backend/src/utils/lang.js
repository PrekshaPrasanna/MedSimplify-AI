export function getLanguage(req) {
  const code = req.query.lang || req.headers["x-app-language"] || "en";
  const map = {
    "en": "English",
    "hi": "Hindi",
    "kn": "Kannada"
  };
  return map[code] || "English";
}
