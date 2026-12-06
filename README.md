# CareerConnect DB (Decodelabs project 3)

An internship and placement management system built with Express and MySQL. Students register and apply, and an admin view manages internships and application status. This is the final step of the CareerConnect series from the Decodelabs full-stack internship.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white) ![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)

```mermaid
flowchart LR
  UI["public/ (HTML, CSS, JS)"] -->|fetch /api| API["Express server.js"]
  API -->|mysql2 pool| DB[(MySQL careerconnect_db)]
```

## Features
- Student registration and login, with passwords hashed using bcrypt
- Internship CRUD and application tracking (Pending / Approved / Rejected)
- Parameterised SQL queries throughout
- A single page with student, dashboard and admin panels

## Getting started
Prerequisites: Node.js 18+ and a local MySQL server.
```bash
mysql -u root -p < database/schema.sql   # creates careerconnect_db (drops it if it already exists)
npm install
npm start                                # http://localhost:3000
```
Connection settings are read from `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` and `PORT` (see `.env.example`). The app does not load `.env` files itself, so export the variables in your shell. Defaults are localhost / root / empty password.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/register`, `/api/login` | Student sign-up / sign-in |
| GET | `/api/students` | List students |
| GET / POST | `/api/internships` | List / create internships |
| PUT / DELETE | `/api/internships/:id` | Update / delete an internship |
| POST | `/api/apply` | Apply (student_id, internship_id) |
| GET | `/api/applications` | Applications joined with student and internship |
| PUT / DELETE | `/api/applications/:id` | Change status / delete |

## Roadmap
Add authentication and roles for the admin routes, escape output in the UI, and add tests.

Built by [Shreeya S](https://github.com/shreeyasriram10) during the Decodelabs internship. License: not yet specified.
