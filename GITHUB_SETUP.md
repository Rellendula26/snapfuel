# Push SnapFuel to GitHub

Run these in Terminal from the project folder.

## 1. One-time: create repo on GitHub

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `snapfuel`
3. **Do not** add README, .gitignore, or license (you already have them)
4. Click **Create repository**

## 2. Initialize git and push

```bash
cd ~/Desktop/snapfuel

git init
git add .
git commit -m "Initial commit: SnapFuel MVP"

git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/snapfuel.git

git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username (e.g. `Rellendula26`).

## 3. If GitHub asks you to log in

Use a **Personal Access Token** as the password, or SSH:

```bash
git remote set-url origin git@github.com:YOUR_USERNAME/snapfuel.git
git push -u origin main
```

## Important

- `.env.local` is **not** pushed (in `.gitignore`) — add secrets in Vercel later
- Never commit API keys to GitHub
