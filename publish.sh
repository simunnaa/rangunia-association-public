#!/usr/bin/env bash
# macOS Bash 3.2 compatible. With no arguments, perform only an offline check.
set -euo pipefail
export LC_ALL=C
unset CDPATH GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_COMMON_DIR GIT_OBJECT_DIRECTORY GIT_ALTERNATE_OBJECT_DIRECTORIES
unset GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME GIT_COMMITTER_EMAIL
export GH_HOST=github.com
owner=simunnaa
name=rangunia-association-public
slug="$owner/$name"
url="https://github.com/$slug"
remote="$url.git"
homepage="https://rangunia-association.onrender.com/"
description="Student and alumni directories, an Admission Help Desk and association management for Rangunia, Bangladesh. Built with React, Express and MongoDB."
root=$(cd -P "$(dirname "$0")" && pwd)
manifest="$root/files.sha256"
mode=${1:---check}
fail() { printf '%s\n' "$*" >&2; exit 1; }
case "$mode" in --check|--publish|--push-empty) ;; *) fail 'Use --check, --publish or --push-empty.' ;; esac
[ "$#" -le 1 ] || fail 'This script accepts one option.'
command -v git >/dev/null || fail 'Install Git first.'
command -v shasum >/dev/null || fail 'Install shasum first.'
[ -d "$root/$name" ] && [ ! -L "$root/$name" ] || fail 'Extract the entire ZIP into a new directory.'
cd -P "$root/$name"
if [ -e .git ] || [ -L .git ] || git rev-parse --git-dir >/dev/null 2>&1; then
  fail 'This folder is already in Git. Extract a fresh copy outside your existing repositories.'
fi
[ -f "$manifest" ] || fail 'Missing file list. Extract the complete ZIP.'
files=()
while read -r digest p; do
  [[ "$digest" =~ ^[0-9a-f]{64}$ ]] || fail 'Invalid manifest.'
  case "$p" in
    ""|/*|*..*|*//*|*[^a-zA-Z0-9_./-]*|.git/*|*/.git/*) fail 'Unexpected path in file list.' ;;
  esac
  [ -f "$p" ] || fail "Missing project file $p"
  element="$p"
  while :; do
    [ ! -L "$element" ] || fail "Unexpected symbolic link in $p."
    case "$element" in */*) element=${element%/*} ;; *) break ;; esac
  done
  files+=("$p")
done < "$manifest"
[ "${#files[@]}" -gt 30 ] || fail 'Incomplete file list.'
shasum -a 256 -c "$manifest" >/dev/null || fail 'A prepared file changed. Extract a fresh copy.'
printf 'Verified %d files for %s. Only these files will be staged.\n' "${#files[@]}" "$slug"
[ "$mode" != --check ] || exit 0

email="$owner@users.noreply.github.com"
if [ "$mode" = --publish ]; then
  command -v gh >/dev/null || fail 'Install GitHub CLI with brew install gh or use the manual instructions in START-HERE.md.'
  if ! gh auth status --hostname github.com >/dev/null 2>&1; then
    gh auth login --hostname github.com --web --git-protocol https --scopes workflow
  fi
  active=$(gh api user --jq .login)
  [ "$active" = "$owner" ] || fail "Expected $owner, signed in as $active. Switch GitHub accounts before publishing."
  uidnum=$(gh api user --jq .id)
  [[ "$uidnum" =~ ^[0-9]+$ ]] || fail 'Could not verify your GitHub user ID.'
  email="$uidnum+$owner@users.noreply.github.com"
  if gh repo view "$slug" --json name >/dev/null 2>&1; then
    fail 'The target already exists. No changes made. Use --push-empty only if you created it and it is empty.'
  fi
else
  printf 'Checking the manually created repository %s\n' "$url"
  refs=$(git ls-remote "$remote") || fail 'Cannot reach the repository. Check your GitHub sign-in and repository name.'
  [ -z "$refs" ] || fail 'The destination already contains Git references. Stopping without pushing.'
fi

git init -q
git symbolic-ref HEAD refs/heads/main
git config --local user.name "$owner"
git config --local user.email "$email"
git config --local core.autocrlf false
git remote add origin "$remote"
[ "$(git remote get-url --push --all origin)" = "$remote" ] || fail 'The push URL was rewritten by local Git settings. No upload.'
git add -- "${files[@]}"
[ "$(git ls-files | sort)" = "$(printf '%s\n' "${files[@]}" | sort)" ] || fail 'Staged file list mismatch. No upload.'
git commit -q -m "Publish the Rangunia association portal and Admission Help Desk"
[ "$(git rev-list --count HEAD)" = 1 ] || fail 'Unexpected commit history.'
[ "$(git ls-tree -r --name-only HEAD | sort)" = "$(printf '%s\n' "${files[@]}" | sort)" ] || fail 'Unexpected files in the commit.'
# Verify the committed contents again, after any local Git filters or hooks.
while read -r digest p; do
  actual=$(git cat-file blob "HEAD:$p" | shasum -a 256 | awk '{print $1}')
  [ "$actual" = "$digest" ] || fail "Git changed $p. No upload."
done < "$manifest"
if [ "$mode" = --publish ]; then
  gh repo create "$slug" --public --homepage "$homepage" --description "$description" || fail 'Could not create a new public repository. Nothing was pushed.'
  git config --local credential.https://github.com.helper ""
  git config --local --add credential.https://github.com.helper '!gh auth git-credential'
fi
[ "$(git remote get-url --push --all origin)" = "$remote" ] || fail 'The destination changed. No upload.'
refs=$(git ls-remote origin) || fail 'Cannot inspect the new remote. Check START-HERE.md for recovery.'
[ -z "$refs" ] || fail 'The target is no longer empty. No upload.'
git -c push.followTags=false push --set-upstream origin main:refs/heads/main || fail 'Push did not finish. See START-HERE.md for recovery.'
remote_tip=$(git ls-remote origin refs/heads/main | awk '{print $1}')
[ "$remote_tip" = "$(git rev-parse HEAD)" ] || fail "Check $url to confirm the latest commit."
printf 'Verified the public copy at %s\nYour local Git checkout is %s\n' "$url" "$PWD"
