import { collation } from './models.js';
import { cleanText } from '../shared/student.js';

function positiveInteger(value, fallback) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return fallback;
  const number = Number(value);
  return number > 0 ? Math.min(number, Number.MAX_SAFE_INTEGER) : fallback;
}

export function paginatedList(Model, fields, defaultLimit) {
  return async (req, res) => {
    const page = positiveInteger(req.query.page, 1);
    const limit = Math.min(positiveInteger(req.query.limit, defaultLimit), 50);
    const query = cleanText(req.query.q).slice(0, 100);
    const pattern = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter = query ? { $or: fields.map((field) => ({ [field]: { $regex: pattern, $options: 'i' } })) } : {};

    const total = await Model.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const currentPage = Math.min(page, totalPages);
    const items = await Model.find(filter)
      .collation(collation)
      .sort({ nombre: 1, _id: 1 })
      .skip((currentPage - 1) * limit)
      .limit(limit)
      .lean();

    res.json({ items, pagination: { page: currentPage, limit, total, totalPages } });
  };
}
