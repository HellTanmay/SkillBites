
# SkillBites

In today’s modern era where technology has evolved and people started to rely more on online 
courses rather than going to colleges, we have come up with a user-friendly platform that makes 
online learning easy and engaging. This project focuses on using the latest tech to make 
personalized learning experiences. We work to make online education simple and accessible for 
everyone. This project aims to create an engaging and informative online course that helps 
learners achieve the desired learning outcomes. 


## Environment Variables

To run this project, you will need to add the following environment variables to your .env file.

### Navigate to Server folder
    cd Server
    touch .env
#### Generate keys from cloudinary.

`CLOUD_NAME` = "your cloud name"

`CLOUD_API_KEY` = "your cloud api key"

`CLOUD_API_SECRET` = "your cloud api secret" 

#### Generate keys from razorpay

`RAZORPAY_API_KEY`= "your razorpay api key"

`RAZORYPAY_API_SECRET`= "your razorpay api secret"

#### Add mongodb url here

`MONGO_URL`= "your mongodb url"

#### Create a gmail service provider pass key and add it to gmail gmail password

`GMAIL_USERNAME`= "your email"

`GMAIL_PASSWORD`="your email passkey"

`JWT_SECRET`= "your jwt secret"

Set `NODE_ENV=production` on HTTPS deployments. For a separate frontend set `FRONTEND_ORIGINS` to a comma-separated list of trusted exact origins (no trailing slash). Prefer same-site hosting because browsers can block third-party cookies.

For an initial administrator, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the server environment before running `npm run seed`. The seed command leaves existing users unchanged. Remove these variables after setup.

Session cookies use a ten-minute signed access token and a rotating random refresh credential with a fixed seven-day lifetime. MongoDB stores a digest in the sessions collection. Previous JWT refresh cookies are incompatible, so users must sign in again. Deploy the client and API together. Non-browser clients must send `X-SkillBites: 1` for state-changing requests. Run `node --test` in Server for the session tests.

### Frontend configuration

Set these in `classroom-project/.env.local` when you need to override the defaults.

```dotenv
VITE_API_URL=http://localhost:4000
VITE_RAZORPAY_API_KEY=your_public_razorpay_key
```

The API defaults to port 4000 during local development and to the frontend origin in production. Set `VITE_API_URL` at build time when deploying the API separately. The previous `REACT_APP_API_URL` and `REACT_APP_RAZORPAY_API_KEY` names still work.

## Installation

Use Node.js 24.15 or newer in the 24.x LTS line, or Node.js 26 or newer. Run these commands from the repository root.

```bash
npm ci --prefix Server
npm ci --prefix classroom-project
```

Start the API and frontend in separate terminals.

```bash
npm run dev --prefix Server
npm start --prefix classroom-project
```

Open http://localhost:3000. To test and build the frontend, run the following commands.

```bash
npm test --prefix classroom-project
npm run build --prefix classroom-project
```

Deploy `classroom-project/build` as the static site, or start the API with `npm start --prefix Server` to serve the built frontend and API together.
