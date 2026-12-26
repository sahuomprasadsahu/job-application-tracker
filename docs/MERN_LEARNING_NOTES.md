# MERN seekho, isi project se

## 4 hisse
- MongoDB: database. Data "documents" (JSON jaisa) mein rehta hai.
- Express: Node par chalne wala server framework; URL ko function se jodta hai.
- React: screen banata hai; state badalti hai to screen khud update hoti hai.
- Node: JavaScript ko browser ke bahar chalata hai.

## File structure: kaunsi file kya karti hai
server/
- index.js ............ start: .env padhta hai, DB connect, port par sunta hai
- app.js .............. Express app: cors, json, routes, error handler
- config/db.js ........ MongoDB connection
- models/User.js ...... user ka shape: email, passwordHash
- models/Application.js application ka shape + validation + owner (user)
- routes/authRoutes.js  /register, /login + rate limit
- routes/applicationRoutes.js  URL -> controller function
- middleware/auth.js .. token check, req.userId set karta hai
- middleware/upload.js  Multer, 5 MB limit
- middleware/errorHandler.js  har error ka ek jaisa JSON jawab
- controllers/authController.js  register, login
- controllers/applicationController.js  CRUD, stats, resume
- utils/files.js ...... PDF/DOCX check, file save/delete
- tests/api.test.js ... automatic tests
- uploads/ ............ resume files (git mein nahi jaati)
- .env ................ secrets (git mein nahi jaati)

client/src/
- main.jsx ............ React ko page se jodta hai
- App.jsx ............. logged in? Dashboard : Login page
- services/api.js ..... saari backend calls, token lagana
- pages/AuthPage.jsx .. login / register form
- pages/DashboardPage.jsx  data load karta hai, components ko deta hai
- components/Stats.jsx  5 count cards
- components/ApplicationForm.jsx  add / edit form
- components/ApplicationList.jsx  list
- components/ApplicationCard.jsx  ek record aur uske buttons
- index.css ........... design

## Ek request ka safar ("Add" button)
ApplicationForm -> DashboardPage -> api.js (token + FormData) -> applicationRoutes
-> auth.js -> upload.js -> controller create() -> Model validate -> files.js -> MongoDB
-> JSON wapas -> list reload -> screen update

## Login kaise kaam karta hai
1. Register: password ka bcrypt hash save hota hai, password nahi.
2. Login: hash compare; sahi ho to server JWT token deta hai (1 din).
3. Har request mein token jaata hai; auth.js use verify karta hai.
4. Har query mein { user: req.userId } hai, isliye dusre ka data nahi dikhta.

## Project-based lessons (har ek: padho, todo, theek karo)
1. Server: index.js, app.js. Try: ek GET /api/health route banao.
2. Database: db.js, models. Try: maxlength 5 karo, error dekho.
3. CRUD: routes, controller. Try: Thunder Client se POST bhejo.
4. Auth: authController, auth.js. Try: token badlo, 401 dekho.
5. Isolation: list() se user filter hatao, npm test fail hote dekho, wapas lagao.
6. React state: AuthPage.jsx. Try: "show password" checkbox banao.
7. Props aur useEffect: DashboardPage -> ApplicationList -> Card.
8. File upload: upload.js, files.js. Try: .txt ko .pdf naam dekar upload karo.

## Interview sawaal
- Hashing aur encryption mein farq? Hash wapas password nahi banta.
- 401 vs 404? Login nahi hai vs record (aapke liye) maujood nahi.
- /stats route /:id se upar kyun? Warna "stats" ko ID samjha jayega.
- Multer memory storage kyun? Disk par likhne se pehle file check ho.
- CORS kya hai? Browser ka rule: dusre origin ki API ko server ki permission chahiye.
