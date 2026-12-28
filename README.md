<div align="center">

# WorkNest

**A job portal for candidates, employers and admins**

![React 18](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white) ![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white) ![Django 5.2](https://img.shields.io/badge/Django-5.2-092E20?logo=django&logoColor=white) ![PostgreSQL database](https://img.shields.io/badge/PostgreSQL-database-4169E1?logo=postgresql&logoColor=white) ![Stripe payments](https://img.shields.io/badge/Stripe-payments-635BFF?logo=stripe&logoColor=white)

[Watch the demo](https://cdn.jsdelivr.net/gh/Jasln1414/JOBNEST-FRONTEND@2256aebb3b73016371e56916ba865da5c2b7db03/docs/worknest-demo.mp4) · [Read the guide (PDF)](docs/worknest-guide.pdf) · [Backend code](https://github.com/Jasln1414/JOBNEST-BACKEND-API)

[![Moving preview of WorkNest](docs/demo-preview.gif)](https://cdn.jsdelivr.net/gh/Jasln1414/JOBNEST-FRONTEND@2256aebb3b73016371e56916ba865da5c2b7db03/docs/worknest-demo.mp4)

</div>

Candidates find jobs, check their resume, apply and follow every step. Employers post jobs with questions, chat, interview
and decide. This repository is the website; the API is in [JOBNEST-BACKEND-API](https://github.com/Jasln1414/JOBNEST-BACKEND-API).

The demo video (3:33) uses sample data only.

## How it fits together

```mermaid
flowchart LR
  W["Website (React)"] -->|REST API| D["Backend (Django)"]
  W <-->|Live chat| D
  D --> P[(PostgreSQL)]
  D --> S[Stripe payments]
  D --> G[Google sign-in and email codes]
  W --> Z[ZEGOCLOUD video]
```

## Features

**Candidates**
- Sign up with an email code or with Google
- Search by title, skill, company or location, and find jobs near you with the distance
- Save jobs, apply, answer the employer's questions and follow each application: status, meaning, next step and full history
- Resume check: match score, missing skills, tips and practice interview questions
- Free and paid plans, in rupees or dollars, paid with Stripe in a small box on the page

**Employers**
- Company profile, job posts with screening questions (written, choose one, choose several, yes/no, number), and plans paid with Stripe
- See applicants by stage, with their resumes and answers; shortlist, accept or reject them
- Live chat and video interviews

**Admins**
- Approve employers, manage candidates, jobs and plans, and read the sales report

Every page works on phones, tablets and computers, in five colour themes.

| Resume check | Jobs near me |
| --- | --- |
| ![Resume check](docs/resume-check.jpg) | ![Jobs near me](docs/jobs-near-me.jpg) |

| Plans in rupees or dollars | Payment with Stripe |
| --- | --- |
| ![Plans in rupees or dollars](docs/plans.jpg) | ![Payment with Stripe](docs/payment.jpg) |

| Live chat | Admin dashboard |
| --- | --- |
| ![Live chat](docs/chat.jpg) | ![Admin dashboard](docs/admin.jpg) |

| Application status |
| --- |
| ![Application status](docs/application-status.jpg) |

## Run it

You need Node.js 20 or newer, and the [backend](https://github.com/Jasln1414/JOBNEST-BACKEND-API) running on port 8000.

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`

If the backend has another address, put it in a file named `.env.local`:

```
VITE_API_BASEURL=http://127.0.0.1:8000
```

For Google sign-in, add the website's address to "Authorized JavaScript origins" of your client ID in the Google Cloud Console.

`npm run build` makes the files for a real server. `npm run lint` checks the code.

## Built with

React 18, Vite, Redux Toolkit, React Router, Axios, Ant Design and ZEGOCLOUD (video).
