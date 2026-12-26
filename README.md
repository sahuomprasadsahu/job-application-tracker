# Job Application Tracker

A MERN app to track job applications and the exact resume sent for each one.

![Dashboard](docs/dashboard.png)
## Code0 usage
I tried to use Code0 for this project but could not complete the activities.
- **Day 1:** I asked Code0 to inspect my repository, but the usage limit was exceeded.
- **Day 2:** OpenRouter asked for API charges, so I could not continue.

Because of this, no code here was reviewed or changed by Code0, and the 3-5 Code0
activities are not documented.

The starter code was built with the help of another AI assistant (Claude).
## Features
- Email and password accounts; each user sees only their own records and resumes
- Add, view, edit, delete applications; status tracking
- Search by company or role, filter by status, dashboard counts
- Resume upload, download and replace (PDF/DOCX, max 5 MB)

## Tech
React (Vite), Node.js, Express, MongoDB, Mongoose, Multer, bcryptjs, JSON Web Tokens

## Architecture
React (5173) -> REST + Bearer token -> Express (5000) -> Mongoose -> MongoDB
                                                      -> server/uploads (resume files)

## Run
Needs Node 20+ and MongoDB (local Community Server or a free Atlas cluster).

    cd server
    npm install
    copy .env.example .env      # macOS/Linux: cp
    # put a random JWT_SECRET (and your MONGO_URI) in .env
    npm run dev

In a second terminal:

    cd client
    npm install
    npm run dev                 # open http://localhost:5173

Tests (server must be running): `cd server && npm test`

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Get a token |
| GET, POST | /api/applications | List (?search=&status=), create |
| GET | /api/applications/stats | Counts |
| GET, PUT, DELETE | /api/applications/:id | One record |
| GET, PUT | /api/applications/:id/resume | Download, replace |

## Security
- Passwords stored only as bcrypt hashes
- Every query filters by the logged-in user; another user's ID returns 404
- Resumes are not served publicly; file content is checked and names are randomised
- Login rate limit; secrets only in `.env` (not committed)

## Who can see what
App users see only their own data. Whoever runs the server and database (the developer)
can technically read stored records and resume files, but not passwords. Data is not
encrypted at rest.

## Changes from the SRS v1.1
Login and multiple users (listed there as a future enhancement) are now included.

## Known limitations
- No password reset or email verification
- Token is kept in sessionStorage (readable by scripts if the site had an XSS bug)
- Resumes are on local disk; hosting needs persistent or object storage
- No pagination
