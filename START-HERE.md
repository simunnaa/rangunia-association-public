# Publish the Rangunia website on GitHub

**New destination** · [simunnaa/rangunia-association-public](https://github.com/simunnaa/rangunia-association-public)

Keep this extracted folder separate from your existing production checkout. Publish only the 54 files inside `rangunia-association-public`. This guide, the publisher and its file list sit outside the repository. The ZIP contains no production Git history, member records, real login details, environment files with secrets or MongoDB backups.

## Recommended on macOS

Save the ZIP in Downloads. Run the following block in Terminal. The first line creates a new folder, so a previous extraction or another project will stay intact.

```sh
work=$(mktemp -d "$HOME/Downloads/Rangunia-Git.XXXXXX") &&
unzip -q "$HOME/Downloads/Rangunia-Public.zip" -d "$work" &&
cd "$work/Rangunia-Public" &&
bash publish.sh --publish
```

The automatic method needs Git and [GitHub CLI](https://cli.github.com/). If you use Homebrew, install the CLI once with `brew install gh`. The script opens browser sign-in if required. Sign in to **simunnaa**. Allow access to workflows so GitHub can receive the included test workflow. No MongoDB or Render credentials are required.

The program verifies the file list, checks the account, creates a fresh commit with a GitHub noreply address and creates a **public** repository. It sets the description and homepage and pushes only `main`. It checks the remote commit before reporting success. Stop if the account or destination is unfamiliar. To check the files without publishing anything, run `bash publish.sh --check` inside this folder.

## Alternative using Git and the website

If you already push over HTTPS and do not use GitHub CLI, use this method instead of the automatic method.

1. Open [New repository](https://github.com/new?name=rangunia-association-public&visibility=public) as `simunnaa`. Choose **Public** and the exact name `rangunia-association-public`. Leave the README, .gitignore and license options unselected.
2. In a fresh extraction, open Terminal in the folder containing `publish.sh` and run `bash publish.sh --push-empty`. This option uses your existing Git HTTPS credentials and checks that the destination has no Git references.
3. Add the suggested description and website below in the GitHub About panel.

## After the push

- Open the repository and confirm that `README.md`, `package.json`, `app/`, `server/` and the remaining project files are at the top level. Check **Actions → Association checks**.
- Keep Render attached to your original production repository. Publishing this copy does not require a Blueprint sync or an Atlas change.
- The repository is a snapshot. Update it separately using reviewed source changes. Do not mirror the production repository or its history.
- For a local demo, run `cd rangunia-association-public` followed by `npm ci --include=dev` and `npm run demo`. The demo uses fictional data and a temporary administrator password. The production startup command never loads these example records.

## If publishing stops

- **Existing repository** · Check the destination on GitHub. If your commit is already visible, you are done. If the destination has any other history, leave it intact. If you created an empty repository, run the manual option from a fresh extraction.
- **Workflow permission** · With GitHub CLI, run `gh auth refresh --hostname github.com --scopes workflow`. If creation succeeded but the new repository remains empty, open the original extracted `rangunia-association-public` directory. Verify `git remote -v` shows only `https://github.com/simunnaa/rangunia-association-public.git`, check that `git ls-remote origin` succeeds with no output, then run `git push -u origin main`.
- **Changed files or existing Git folder** · Use a new extraction outside your other projects. The script will not overwrite old history or force-push.
- **Wrong account** · Use `gh auth switch --hostname github.com --user simunnaa` if that account is already registered in the CLI. Otherwise run `gh auth login --hostname github.com --web --git-protocol https --scopes workflow`.

## GitHub About

**Description** · Student and alumni directories, an Admission Help Desk and association management for Rangunia, Bangladesh. Built with React, Express and MongoDB.

**Website** · https://rangunia-association.onrender.com/

**Suggested topics** · `react`, `vite`, `nodejs`, `express`, `mongodb`, `bangladesh`, `student-community`, `alumni`, `university-admissions`, `rangunia`

The project keeps its existing photo and font credits. No software license has been added on your behalf.

[GitHub CLI repository creation](https://cli.github.com/manual/gh_repo_create) · [Browser sign-in](https://cli.github.com/manual/gh_auth_login) · [GitHub email privacy](https://docs.github.com/en/account-and-profile/reference/email-addresses-reference)
