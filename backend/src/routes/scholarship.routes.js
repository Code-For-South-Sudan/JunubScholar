import { Router } from 'express';
import { parseQuery } from '../lib/validation.js';
import { scholarshipQuerySchema } from '../validators/schemas.js';
import { getPublishedScholarship, listPublishedScholarships } from '../services/scholarships.js';

export const scholarshipRouter = Router();

scholarshipRouter.get('/', async (req, res) => {
  const filters = parseQuery(scholarshipQuerySchema, req.query);
  res.json(await listPublishedScholarships(filters));
});

scholarshipRouter.get('/:slug', async (req, res) => {
  res.json({ scholarship: await getPublishedScholarship(req.params.slug) });
});
