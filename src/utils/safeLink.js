// Links typed by users. Only web addresses may be opened, never "javascript:..." and the like.
const safeLink = (link) => (/^https?:\/\//i.test((link || '').trim()) ? link.trim() : undefined);

export default safeLink;
