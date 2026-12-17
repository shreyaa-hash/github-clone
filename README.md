# GitHub Clone — Backend

<p align="center"><a href="https://github-clone-frontend-iota.vercel.app/"><strong>🌐 Live Demo</strong></a> &nbsp;•&nbsp; <a href="https://github.com/shreyaa-hash/github-clone"><strong>💻 Backend Source</strong></a> &nbsp;•&nbsp; <a href="https://github.com/shreyaa-hash/github-clone-frontend"><strong>🖥️ Frontend Source</strong></a></p>

The Node.js and Express backend for a GitHub-inspired application. It contains authentication and repository-operation controllers for workflows such as initializing repositories, adding files, committing, pushing, pulling, and reverting changes.

> The frontend is maintained separately in [github-clone-frontend](https://github.com/shreyaa-hash/github-clone-frontend).

## Features represented in the code
- Express server and API routes.
- User authentication with JWT and password hashing.
- MongoDB data access through Mongoose.
- Repository and version-control workflow controllers.
- Email support through Nodemailer.

## Tech Stack
- Node.js
- Express
- MongoDB / Mongoose
- JSON Web Tokens
- bcryptjs
- Axios
- Nodemailer

## Run Locally
1. Clone the repository:
   ```bash
   git clone https://github.com/shreyaa-hash/github-clone.git
   cd github-clone
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure the environment variables required by the application in a local `.env` file. Do not commit credentials or tokens.
4. Start the server:
   ```bash
   npm start
   ```

Check the source configuration for the exact database and environment-variable names before running the application.

## Related Repository
- [GitHub Clone Frontend](https://github.com/shreyaa-hash/github-clone-frontend)

## Live Demo
No independently verified public backend demo is available.

---
Made by [Shreya Gupta](https://github.com/shreyaa-hash).
