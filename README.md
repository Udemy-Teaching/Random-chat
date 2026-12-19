# Stranger Chat

Anonymous, text-only, random 1-to-1 chat (Omegle-style, no video).
No sign-up. Chats are not stored. 18+ gate, typing indicator, online count,
Next/Stop pairing, basic rate limiting.

## Run locally
npm install
npm start
# open http://localhost:3000  (open two tabs to test pairing)

## Deploy free on Render
1. Put this folder in a GitHub repo (or use Render's manual deploy).
2. render.com -> New -> Blueprint -> pick the repo (render.yaml is included),
   or New -> Web Service with build `npm install`, start `npm start`, Free plan.
3. You get a free subdomain like https://stranger-chat.onrender.com
   (free instances sleep when idle; first visit after sleep takes ~30-60s).

## Notes
- A custom domain later can be attached in Render settings (domain itself is paid).
- Add moderation/reporting before promoting publicly; random chat attracts abuse.
