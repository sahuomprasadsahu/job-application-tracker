# Testing
`server/tests/api.test.js` covers register/login, wrong password, query injection, user isolation,
CRUD, search, filter, stats, resume upload/replace/download, bad type, oversize and missing fields.

It passed on 26 Dec 2026 against FerretDB (MongoDB-compatible), not real MongoDB.
Run `npm test` on real MongoDB and note the result here.

## Manual checks on your machine
- [ ] npm test passes on real MongoDB
- [ ] Register two accounts; the second sees no records from the first
- [ ] Upload a real DOCX and download it; it opens
- [ ] Restart the server; data is still there
