# Google Login – Node.js + React (Beginner Guide)

Is project me **backend (Node.js + Express)** aur **frontend (React)** dono me Google login ka simple setup hai.

---

## Pehle ye karo: Google Cloud Console se Client ID banao

1. **Google Cloud Console** kholo: https://console.cloud.google.com/
2. **New Project** banao (ya existing select karo).
3. Left menu se **APIs & Services** → **Credentials** pe jao.
4. **OAuth consent screen** pehle set karna hoga:
   - **Configure Consent Screen** pe click karo.
   - **External** choose karo → Create.
   - App name, email bharo → Save.
5. Wapas **Credentials** pe jao → **Create Credentials** → **OAuth client ID**.
6. Application type: **Web application**.
7. **Authorized redirect URIs** me ye add karo (exact same):
   ```
   http://localhost:5000/auth/google/callback
   ```
8. **Create** karo → **Client ID** aur **Client Secret** copy karke save karo.

---

## Backend chalana (Node.js)

```bash
cd backend
npm install
```

`.env` file banao (`.env.example` copy karke):

```bash
copy .env.example .env
```

`.env` me apni values daalo:

```
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
SESSION_SECRET=koi_bhi_random_string
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Server start karo:

```bash
npm start
```

Backend: **http://localhost:5000**

---

## Frontend chalana (React)

Naya terminal me:

```bash
cd frontend
npm install
npm run dev
```

Frontend: **http://localhost:5173**

---

## Kaise use karein

1. Browser me **http://localhost:5173** kholo.
2. **Sign in with Google** pe click karo.
3. Google account se login karo.
4. Login ke baad tumhara name/email dikhega; **Logout** se session khatam.

---

## Flow (samajhne ke liye)

1. User **Sign in with Google** click karta hai → frontend use **http://localhost:5000/auth/google** par bhej deta hai.
2. Backend use **Google** par redirect karta hai (OAuth).
3. User Google pe login karta hai → Google **http://localhost:5000/auth/google/callback** par wapas bhejta hai.
4. Backend user ki profile save karta hai, session/cookie set karta hai, aur **http://localhost:5173?loggedin=1** par redirect karta hai.
5. React app **/auth/me** call karke user info leti hai (cookie ki wajah se session milta hai).

---

## Agar error aaye

- **redirect_uri_mismatch**: Google Console me **Authorized redirect URI** bilkul `http://localhost:5000/auth/google/callback` hona chahiye.
- **CORS / cookie issue**: Backend me `FRONTEND_URL=http://localhost:5173` set ho, aur frontend me API calls `http://localhost:5000` ki taraf ho (jo diya hua hai).

Ab tum Google login Node.js aur React me use kar sakte ho.
