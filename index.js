const express = require('express');
const multer = require('multer');
const he = require('he'); // For decoding HTML entities
const sanitizeHtml = require('sanitize-html');
const app = express();
const upload = multer();
app.use(express.urlencoded({ extended: true }));

const EXPECTED_FIELDS = [
  'job_title',
  'job_description',
  'job_requirements',
  'employment_conditions',
  'application_procedure'
];

// Decode HTML entities, strip HTML tags, and normalize spacing
function stripHtmlAndDecode(input) {
  const decoded = he.decode(input || '');
  const stripped = sanitizeHtml(decoded, {
    allowedTags: [],
    allowedAttributes: {}
  });
  return stripped.replace(/\s+/g, ' ').trim();
}

app.post('/clean', upload.none(), (req, res) => {
  try {
    const cleaned = {};

    for (const field of EXPECTED_FIELDS) {
      const raw = req.body?.[field] || '';
      cleaned[field] = stripHtmlAndDecode(raw);
    }

    res.json({ cleaned });
  } catch (err) {
    console.error('💥 Error while processing /clean:', err);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

app.listen(3000, () => {
  console.log('🧹 HTML decoder and stripper running on port 3000');
});
