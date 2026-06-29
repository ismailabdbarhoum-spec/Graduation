/**
 * Coerce multipart/form-data values (strings) into types expected by services.
 */
function normalizeProfilePayload(body) {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const out = { ...body };

  if (typeof out.yearsOfExperience === 'string' && out.yearsOfExperience !== '') {
    out.yearsOfExperience = Number(out.yearsOfExperience);
  }

  if (typeof out.rating === 'string' && out.rating !== '') {
    out.rating = Number(out.rating);
  }

  if (typeof out.skills === 'string' && out.skills.trim() !== '') {
    const raw = out.skills.trim();
    try {
      const parsed = JSON.parse(raw);
      out.skills = Array.isArray(parsed) ? parsed : [String(parsed)];
    } catch {
      out.skills = raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  if (out.phoneWhatsapp === '') {
    out.phoneWhatsapp = null;
  }

  if (out.location === '') {
    out.location = null;
  }

  return out;
}

module.exports = normalizeProfilePayload;
