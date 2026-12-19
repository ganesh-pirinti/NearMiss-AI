# Publish this ZIP as a GitHub repository

## Before starting

- Extract `NearMiss_AI_GitHub_Repository.zip`.
- Install Git if it is not already installed.
- Create a new, empty GitHub repository. A suggested name is `nearmiss-ai`.
- Copy the HTTPS URL of that new GitHub repository.

## Upload with Git

Open PowerShell / Windows Terminal in the extracted `nearmiss-ai-repository` folder and run:

```powershell
git init
git add .
git commit -m "Initial NearMiss AI prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/nearmiss-ai.git
git push -u origin main
```

Replace `https://github.com/YOUR-USERNAME/nearmiss-ai.git` with your actual repository URL. If Git says your identity is not configured, set `user.name` and `user.email` to the identity you want on your commits, then retry the commit.

## Run the application

After Node.js 20 or newer is installed, from the project folder run:

```powershell
npm install
npm run dev
```

Open the local URL Vite prints in the terminal, typically `http://localhost:5173`.

## Important

The app is currently a software UI/workflow prototype. The sample values are synthetic. Selecting a video does not upload it, analyse frames or run a near-miss detector. Keep any real CCTV/dashcam files, credentials and private information out of this repository.
