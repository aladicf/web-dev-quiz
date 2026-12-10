import type { Topic } from '../types';

export const gitCicd: Topic = {
  slug: 'git-cicd',
  title: 'Git, CI/CD and deployment',
  blurb:
    'Merge vs rebase, undoing mistakes, conflicts, pull requests and branching, CI pipelines, preview deployments, releases and rollbacks, secrets, and Docker basics.',
  questions: [
    // --- Git --------------------------------------------------------------------------
    {
      id: 'git-merge-vs-rebase-1',
      prompt: 'What is the difference between `git merge main` and `git rebase main` on your feature branch?',
      options: [
        { text: 'Merge adds a merge commit that joins both histories; rebase replays your commits on top of `main` as new commits', why: 'Correct. Merge keeps history as it happened; rebase rewrites your commits into a straight line.' },
        { text: 'Merge copies only the latest commit from `main`, while rebase copies every commit from `main` into your branch', why: 'Both bring in all of the new commits from `main`. They differ in how the resulting history looks.' },
        { text: 'Rebase deletes your branch and creates a fresh one from `main`, so any local changes you made are lost', why: 'Rebase keeps your changes; it re-applies them on the new base, with new commit IDs.' },
        { text: 'They produce the same history, and rebase is simply the newer command that replaced merge in recent Git versions', why: 'Both are current, and the histories they produce look different.' },
      ],
      answer: 0,
      explanation:
        '**Merge** creates a commit with two parents. Nothing is rewritten, so it is always safe, but the history gets "merge bubbles". **Rebase** takes your commits, sets them aside, moves your branch to the tip of `main`, and replays them one by one as new commits, which gives a linear history that is easy to read and bisect. Conflicts can come up once with merge, or once per replayed commit with rebase. A common workflow: rebase your own branch to keep it current, then merge the pull request.',
      example: {
        lang: 'text',
        code: `Before:        A---B---C  main
                    \\
                     D---E  feature

After merge:   A---B---C-------M  feature (M has two parents)
                    \\         /
                     D-------E

After rebase:  A---B---C---D'---E'  feature (D' and E' are new commits)`,
      },
      sayIt: 'Merge joins two histories with a merge commit and rewrites nothing; rebase replays your commits on top of the new base as new commits.',
      docs: { title: 'Atlassian: Merging vs rebasing', url: 'https://www.atlassian.com/git/tutorials/merging-vs-rebasing' },
    },
    {
      id: 'git-rebase-1',
      prompt: 'What is the key rule about rebasing?',
      options: [
        { text: 'Never rebase a branch that others are also using, because it rewrites commit history', why: 'Correct. Rebased commits get new IDs, so collaborators\' copies diverge.' },
        { text: 'Rebase only on `main`, never on feature branches, so the shared history stays linear', why: 'It is the opposite: rebasing your own feature branch onto the latest `main` is common; rewriting shared `main` is dangerous.' },
        { text: 'Rebase deletes your commits, so always make a backup branch before you run it', why: 'Rebase replays your commits on top of a new base; it does not delete your changes.' },
        { text: 'Rebase and merge always produce identical history, so it does not matter which you use', why: 'Merge keeps history as it happened and adds a merge commit; rebase creates a linear history.' },
      ],
      answer: 0,
      explanation:
        'Rebased commits are new commits with new IDs. If a teammate built on the old ones, their history and yours now disagree, and they end up with duplicated commits and confusing conflicts. So rebase only work that nobody else has: your local commits, or your own feature branch. Shared branches like `main` only ever move forward with merges or reverts.',
      sayIt: 'Never rebase a branch other people use, because rebasing rewrites commits and their copies would no longer match.',
      docs: { title: 'Pro Git: Rebasing', url: 'https://git-scm.com/book/en/v2/Git-Branching-Rebasing' },
    },
    {
      id: 'git-force-push-1',
      prompt: 'You rebased your own feature branch, and now `git push` is rejected. What is the safe way to push?',
      options: [
        { text: '`git push --force-with-lease`, which overwrites the remote only if nobody else pushed to it since you fetched', why: 'Correct. A rebase rewrites commits, so a force push is needed, and the lease protects others\' work.' },
        { text: '`git push --force`, because it is the same as `--force-with-lease` but shorter to type and a little faster', why: '`--force` overwrites the remote no matter what, so a teammate\'s new commits can be silently lost.' },
        { text: '`git pull` first and then push, since the rejection only means that your local copy is slightly out of date', why: 'Pulling merges the old, pre-rebase commits back in, which duplicates every commit you rebased.' },
        { text: 'Delete the branch on the remote, then push it again under the same name as if it were a brand new branch', why: 'That has the same risk as `--force` and also closes any open pull request for the branch.' },
      ],
      answer: 0,
      explanation:
        'After a rebase, your local branch and the remote one have different commits, so a normal push is refused. `--force-with-lease` checks that the remote is still where you last saw it; if someone pushed in the meantime, it refuses, and you can fetch and look first. Only ever force push branches that you own, never `main` or other shared branches.',
      sayIt: 'After rebasing your own branch, push with --force-with-lease, which refuses to overwrite commits someone else pushed.',
      docs: { title: 'Git docs: git push', url: 'https://git-scm.com/docs/git-push' },
    },
    {
      id: 'git-revert-1',
      prompt: 'A bad commit has already been pushed to the shared `main` branch. What is the safe way to undo it?',
      options: [
        { text: '`git revert <commit>`, which creates a new commit that undoes it', why: 'Correct. History is preserved and nobody else\'s copy breaks.' },
        { text: '`git reset --hard HEAD~1`, then force push the branch to the remote', why: 'This rewrites shared history and can destroy others\' work. Avoid on shared branches.' },
        { text: 'Delete the repository on the server and re-clone it from a teammate', why: 'Drastic and it does not remove the commit from the remote.' },
        { text: '`git stash`, which removes the commit from `main` and saves it for later', why: 'Stash saves your uncommitted local changes; it does not undo commits.' },
      ],
      answer: 0,
      explanation:
        '`revert` is safe because it only adds history. `reset` moves the branch pointer and rewrites history, which is fine locally but dangerous on anything shared. Other basics to know: clone, switch/checkout, add, commit, push, pull, stash and resolving merge conflicts.',
      docs: { title: 'Git docs: git revert', url: 'https://git-scm.com/docs/git-revert' },
    },
    {
      id: 'git-conflict-1',
      prompt: 'Git reports a merge conflict in `Header.tsx`. What does that mean, and how do you resolve it?',
      options: [
        { text: 'Both branches changed the same lines; edit the file to combine both intents, remove the markers, test, then commit', why: 'Correct. Git cannot guess which change wins, so you decide, then check that the result still works.' },
        { text: 'The file is corrupted, so the safest fix is to delete it and restore the old version from the `main` branch', why: 'Nothing is corrupted. Throwing one side away loses someone\'s work.' },
        { text: 'Always keep your own version of the file, since your branch contains the newest and therefore the correct changes', why: 'The other branch has real changes too. Picking a side blindly undoes someone else\'s work.' },
        { text: 'Git has made a mistake, and running the same merge command a second time usually makes the conflict go away', why: 'The conflict is real: two changes to the same lines. Rerunning gives the same result.' },
      ],
      answer: 0,
      explanation:
        'Git marks the conflict with `<<<<<<<`, `=======` and `>>>>>>>`: your side above, theirs below. Often the right answer keeps parts of both. After editing, run the app or tests, because a conflict-free file can still be broken. Then `git add` the file and continue (`git commit`, or `git rebase --continue` during a rebase). Small, short-lived branches that you update often have far fewer conflicts.',
      example: {
        lang: 'text',
        code: `<<<<<<< HEAD
<h1 className="title">Dashboard</h1>
=======
<h1 className="page-title">Overview</h1>
>>>>>>> feature/rename-page`,
      },
      sayIt: 'A conflict means both branches changed the same lines; combine the intent of both, remove the markers, test, and commit.',
      docs: { title: 'GitHub docs: About merge conflicts', url: 'https://docs.github.com/en/pull-requests/reference/merge-conflicts' },
    },
    {
      id: 'git-bisect-1',
      prompt: 'A bug appeared somewhere in the last 200 commits, and you do not know which one. Which Git tool finds it quickly?',
      options: [
        { text: '`git bisect`, which binary-searches the commits while you mark each one as good or bad', why: 'Correct. About 8 checks narrow 200 commits down to one.' },
        { text: '`git blame` on every file, to read through who last changed each of the lines in the repo', why: 'Blame shows who changed a line, not which commit introduced a bug, and you would need to know the file first.' },
        { text: '`git log`, then read each of the 200 commit diffs one at a time from the newest to the oldest', why: 'That works eventually, but it is far slower than a binary search.' },
        { text: '`git stash` repeatedly, which removes one commit at a time until the bug finally disappears', why: 'Stash saves uncommitted changes; it does not step through commits.' },
      ],
      answer: 0,
      explanation:
        'Start with `git bisect start`, mark the current commit `git bisect bad` and a known working one `git bisect good <commit>`. Git checks out the middle commit; you test and mark it, and it halves the range each time. With `git bisect run <test command>` it can even run a script for you. This is one more reason for small commits that each build: the culprit is then a small, readable change.',
      sayIt: 'git bisect binary-searches commit history, marking commits good or bad, to find the one that introduced a bug.',
      docs: { title: 'Git docs: git bisect', url: 'https://git-scm.com/docs/git-bisect' },
    },
    {
      id: 'git-pr-1',
      prompt: 'Which makes a good pull request?',
      options: [
        { text: 'Small and focused, with what and why, screenshots for UI changes, a linked ticket, and a self-review', why: 'Correct. Small PRs get faster, better reviews.' },
        { text: 'One huge PR with a week of work, so that reviewers can see every change at the same time', why: 'Large PRs get shallow reviews and are risky to merge.' },
        { text: 'A PR titled "fixes" with no description, since reviewers can read the diff for themselves', why: 'Reviewers need context about what changed and why.' },
        { text: 'A PR that mixes a feature, a refactor and formatting changes, so everything ships together', why: 'Mixing concerns hides the important changes and makes reverting hard.' },
      ],
      answer: 0,
      explanation:
        'Code review: as the author, respond openly and fix feedback; as a reviewer, be specific and kind, and check readability, edge cases, accessibility and tests. Reviews exist for shared ownership and learning, not gatekeeping. Commit messages should be clear and imperative, like "Add responsive navigation menu".',
      docs: { title: 'Google engineering practices: Small CLs', url: 'https://google.github.io/eng-practices/review/developer/small-cls.html' },
    },
    {
      id: 'git-squash-1',
      prompt: 'What does "squash and merge" do with a pull request?',
      options: [
        { text: 'It combines all of the PR\'s commits into one new commit on `main`, which keeps the history one commit per change', why: 'Correct. `main` stays tidy, and reverting the whole change is a single `git revert`.' },
        { text: 'It deletes the commits from the pull request and keeps only the final description of the change on `main`', why: 'The code changes all land on `main`; they are just combined into one commit.' },
        { text: 'It merges the branch without running CI, which makes squashing the fastest option for small changes', why: 'The merge method has nothing to do with whether CI runs.' },
        { text: 'It rebases every commit of the PR onto `main` one at a time, keeping each of the separate commit messages', why: 'That describes "rebase and merge". Squash produces a single commit.' },
      ],
      answer: 0,
      explanation:
        'GitHub offers three methods: **merge commit** (keeps every commit plus a merge commit), **squash and merge** (one commit per PR), and **rebase and merge** (each commit replayed onto `main`, no merge commit). Squash is popular because work-in-progress commits like "fix typo" disappear, and the PR title becomes a clear commit message. The trade-off: the detailed steps are lost on `main`, and the squashed branch should not be reused afterwards.',
      sayIt: 'Squash and merge combines all of a pull request\'s commits into one commit on main, so main has one clean commit per change.',
      docs: { title: 'GitHub docs: About merge methods', url: 'https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github' },
    },
    {
      id: 'git-trunk-1',
      prompt: 'What is trunk-based development?',
      options: [
        { text: 'Everyone merges small, short-lived branches into `main` often, keeping `main` always releasable', why: 'Correct. Branches live for hours or a day or two, so conflicts and surprises stay small.' },
        { text: 'All work happens on one long-running `develop` branch, which is merged into `main` once per release', why: 'That is closer to Git Flow, a workflow with long-lived branches.' },
        { text: 'Each developer keeps a personal branch for months and merges it only when the feature is complete', why: 'Long-lived branches are what trunk-based development avoids, because they drift and conflict.' },
        { text: 'Nobody uses branches at all, and every developer pushes each commit directly to `main` with no review', why: 'Short-lived branches with pull requests and CI are normal in trunk-based development.' },
      ],
      answer: 0,
      explanation:
        'Long-lived branches drift away from `main`, and merging them is painful and risky. Trunk-based development keeps changes small and integrates them continuously, with CI checking each one. Unfinished features are merged but hidden behind **feature flags**, so deploying code and releasing a feature become separate steps.',
      sayIt: 'Trunk-based development means merging small, short-lived branches into main often, with unfinished work hidden behind feature flags.',
      docs: { title: 'Trunk Based Development', url: 'https://trunkbaseddevelopment.com/' },
    },

    // --- CI/CD ------------------------------------------------------------------------
    {
      id: 'cicd-1',
      prompt: 'What typically runs in CI on every pull request?',
      options: [
        { text: 'Install dependencies, then lint, type-check, run the tests and build, so problems show up before merging', why: 'Correct. Problems are caught before merge, automatically.' },
        { text: 'A deploy of the branch straight to production, so the team can see the change working with real users', why: 'That is CD after merge. PRs usually get a preview deployment, not production.' },
        { text: 'A manual checklist that a team lead goes through by hand before approving each pull request for merge', why: 'CI is automated by definition. Human review happens alongside it, not instead of it.' },
        { text: 'Only a build of the app, because linting, type checks and tests are things each developer runs locally', why: 'Local checks get skipped or run on different versions. CI runs them the same way for everyone.' },
      ],
      answer: 0,
      explanation:
        'CI (continuous integration) verifies every change. CD (continuous delivery/deployment) automatically deploys merged changes. Typical environments: local, preview/staging (often one preview URL per PR), and production. After launch: error tracking (for example Sentry), analytics, performance monitoring, and a known way to roll back.',
      docs: { title: 'Martin Fowler: Continuous Integration', url: 'https://martinfowler.com/articles/continuousIntegration.html' },
    },
    {
      id: 'lint-1',
      prompt: 'What is the difference between ESLint and Prettier?',
      options: [
        { text: 'ESLint finds problems and risky patterns; Prettier only formats code', why: 'Correct. They complement each other.' },
        { text: 'They do exactly the same thing, so a project only ever needs one of them', why: 'ESLint understands code quality (unused variables, hook rules); Prettier only handles layout and style.' },
        { text: 'Prettier finds bugs and risky patterns, while ESLint only formats code', why: 'This is reversed.' },
        { text: 'ESLint is only for TypeScript files, and Prettier is only for JavaScript', why: 'ESLint works with JavaScript and TypeScript (via typescript-eslint).' },
      ],
      answer: 0,
      explanation:
        'Run them in the editor, on commit (Husky + lint-staged) and in CI together with the TypeScript type check (`tsc --noEmit`). Automated formatting means code review focuses on logic, not style debates.',
      docs: { title: 'Prettier docs: Prettier vs. linters', url: 'https://prettier.io/docs/comparison' },
    },
    {
      id: 'cicd-cd-1',
      prompt: 'What is the difference between continuous delivery and continuous deployment?',
      options: [
        { text: 'With delivery every change is ready to release and a person clicks deploy; with deployment it goes live on its own', why: 'Correct. Both keep `main` releasable; deployment also removes the manual step.' },
        { text: 'Continuous delivery is for front-end apps and continuous deployment is for back-end services and APIs', why: 'Both apply to any kind of software.' },
        { text: 'Continuous delivery means shipping once per sprint, and continuous deployment means shipping once per day', why: 'Neither is defined by a schedule. It is about whether releasing needs a manual step.' },
        { text: 'They are two names for exactly the same practice, so teams use whichever one of the two terms they prefer', why: 'They are often mixed up, but the manual approval step is the real difference.' },
      ],
      answer: 0,
      explanation:
        '**Continuous integration**: every change is merged and checked automatically. **Continuous delivery**: every passing change could go to production at any moment, with a button press. **Continuous deployment**: every passing change goes to production automatically. Many web teams do continuous deployment from `main`, which only works with good tests, monitoring and quick rollbacks.',
      sayIt: 'Continuous delivery keeps every change ready to release with a manual deploy; continuous deployment releases every passing change automatically.',
      docs: { title: 'Martin Fowler: Continuous delivery', url: 'https://martinfowler.com/bliki/ContinuousDelivery.html' },
    },
    {
      id: 'cicd-preview-1',
      prompt: 'What is a preview deployment, and why is it useful?',
      options: [
        { text: 'A temporary deployment of a pull request at its own URL, so reviewers can try the change before it is merged', why: 'Correct. Designers, testers and reviewers click through the real change, not just the diff.' },
        { text: 'A screenshot of the changed pages that the CI system posts to the pull request after each push to the branch', why: 'Some tools add screenshots, but a preview deployment is a full running copy of the app.' },
        { text: 'The production site shown to a small share of real users, so the team can watch how the change performs', why: 'That is a canary release or gradual rollout, which happens in production.' },
        { text: 'A local copy of the app on the developer\'s own machine, started with `npm run dev` to check the change', why: 'That is local development. A preview deployment is hosted and shareable.' },
      ],
      answer: 0,
      explanation:
        'Platforms like Vercel, Netlify and Railway can build each pull request and give it a unique URL, sometimes with its own database or seeded data. End-to-end tests can run against it in CI too. Keep previews away from production data and secrets, and remember they are public unless protected.',
      sayIt: 'A preview deployment is a temporary hosted copy of a pull request at its own URL, so people can try the change before merging.',
      docs: { title: 'Railway docs: Environments and PR environments', url: 'https://docs.railway.com/environments' },
    },
    {
      id: 'cicd-build-once-1',
      prompt: 'Why is it good practice to build the app once and promote the same build from staging to production?',
      options: [
        { text: 'What you tested on staging is exactly what runs in production; only the config from env vars changes', why: 'Correct. Rebuilding for production could pull in different dependencies or code.' },
        { text: 'Building takes a long time, so building once is mostly about saving a few minutes on every single deploy', why: 'It does save time, but the real reason is that production runs exactly what was tested.' },
        { text: 'Production servers cannot run a build, so the build has to happen on the staging server and be copied', why: 'Where the build runs is a detail; the point is using one tested artifact everywhere.' },
        { text: 'A separate production build would include the test files, which makes the production bundle much larger', why: 'Test files are excluded by the build setup, not by building once.' },
      ],
      answer: 0,
      explanation:
        'The Twelve-Factor App splits delivery into **build** (turn code into an artifact, such as a Docker image or a bundle), **release** (combine the artifact with an environment\'s config) and **run**. Building once means the commit, dependencies and compiled output are identical in every environment. The exception is front-end code that inlines public env vars at build time (like `NEXT_PUBLIC_`), which needs a build per environment or runtime config instead.',
      sayIt: 'Build once and promote the same artifact through environments, changing only config, so production runs exactly what was tested.',
      docs: { title: 'The Twelve-Factor App: Build, release, run', url: 'https://12factor.net/build-release-run' },
    },
    {
      id: 'cicd-rollback-1',
      prompt: 'A deploy has just broken production. What is usually the fastest safe first step?',
      options: [
        { text: 'Roll back to the previous working deployment, then find and fix the cause without time pressure', why: 'Correct. Users are back on working code in seconds, and the fix gets a proper review.' },
        { text: 'Write a quick fix directly on the production server, so that users see the repair as soon as it is saved', why: 'Untested changes on a server bypass CI and review, and get overwritten by the next deploy.' },
        { text: 'Push a hot fix straight to `main` without CI checks, because waiting for the pipeline takes too long', why: 'Skipping checks under pressure is how one incident becomes two.' },
        { text: 'Leave it until the next planned release, since rushing changes into production is always riskier', why: 'Leaving production broken hurts users the whole time; a rollback is low risk.' },
      ],
      answer: 0,
      explanation:
        'Most platforms keep previous deployments, so rolling back is one click or one command. That only works if deployments are immutable and database migrations stay compatible with the previous version of the code. After the rollback, reproduce the problem, add a test, and fix forward through the normal pipeline. Error tracking and alerts tell you quickly that a deploy went wrong.',
      sayIt: 'When a deploy breaks production, roll back to the last working deployment first, then fix the cause through the normal pipeline.',
      docs: { title: 'Railway docs: Deployment actions (rollback)', url: 'https://docs.railway.com/deployments/deployment-actions' },
    },
    {
      id: 'cicd-flags-1',
      prompt: 'What does a feature flag let a team do?',
      options: [
        { text: 'Deploy code with a feature turned off, then turn it on later for some or all users without a new deploy', why: 'Correct. Deploying code and releasing a feature become separate decisions.' },
        { text: 'Mark a feature as finished in the issue tracker, so that the rest of the team knows it is ready to be tested', why: 'That is project tracking, not a runtime switch in the code.' },
        { text: 'Block a pull request from merging until the feature it contains has passed every test in the CI pipeline', why: 'That is a required status check on the branch, not a feature flag.' },
        { text: 'Make a feature run faster by enabling extra optimizations in the build for that feature\'s code only', why: 'Flags switch behavior on and off; they do not optimize code.' },
      ],
      answer: 0,
      explanation:
        'A flag is a condition like `if (flags.newCheckout)`, read from config or a flag service at runtime. It lets you merge unfinished work, roll a feature out to 5% of users and then more, run A/B tests, and switch a broken feature off instantly. The cost: every flag is a branch in the code, so remove flags once a feature is fully released.',
      sayIt: 'A feature flag lets you deploy code switched off and turn it on later for some or all users, separating deploy from release.',
      docs: { title: 'Martin Fowler: Feature toggles', url: 'https://martinfowler.com/articles/feature-toggles.html' },
    },
    {
      id: 'secrets-1',
      prompt: 'Where should API secrets live?',
      options: [
        { text: 'In environment variables: a git-ignored `.env.local` locally, and platform settings in production', why: 'Correct. Secrets never enter the repository or the client bundle.' },
        { text: 'Committed in a `config.ts` file, so the whole team can see and update them in one place', why: 'Anything committed stays in Git history forever, even after deletion.' },
        { text: 'In a `NEXT_PUBLIC_` environment variable, so both the server and the client can read them', why: 'Those are inlined into browser JavaScript, so anyone can read them.' },
        { text: 'In localStorage, set once after login so the browser can send them with each request', why: 'Any script on the page (or the user) can read localStorage.' },
      ],
      answer: 0,
      explanation:
        'If a secret is ever committed, rotate it (issue a new one); removing it from the latest commit is not enough. Commit a `.env.example` with variable names but no values so teammates know what to set.',
      docs: { title: 'Next.js docs: Environment variables', url: 'https://nextjs.org/docs/app/guides/environment-variables' },
    },

    // --- Docker -----------------------------------------------------------------------
    {
      id: 'docker-what-1',
      prompt: 'What problem do Docker containers solve, and how do they differ from virtual machines?',
      options: [
        { text: 'They package an app with its runtime and dependencies so it runs the same anywhere; they share the host\'s kernel', why: 'Correct. No more "works on my machine", and far lighter than a VM.' },
        { text: 'They make the app\'s code run faster by compiling it to machine code, which a virtual machine cannot do', why: 'Containers do not speed up code; they make the environment the same everywhere.' },
        { text: 'They are virtual machines with a different name, each running its own complete operating system and kernel', why: 'A VM runs a full guest OS. Containers share the host kernel, so they start in seconds and use less memory.' },
        { text: 'They replace the need for a server, so an app in a container can run without any machine underneath it', why: 'Containers still run on a machine, whether yours, a server, or a cloud platform.' },
      ],
      answer: 0,
      explanation:
        'A container bundles the app, its runtime (such as a specific Node.js version), system libraries and config into one isolated unit. Because it shares the host\'s kernel instead of booting its own OS, it is small and starts quickly. The same image runs on a laptop, in CI and in production, which removes a whole class of "it worked locally" bugs.',
      sayIt: 'Containers package an app with everything it needs so it runs the same everywhere, and they share the host kernel, which makes them lighter than VMs.',
      docs: { title: 'Docker docs: What is a container?', url: 'https://docs.docker.com/learn/content/what-is-a-container/' },
    },
    {
      id: 'docker-image-1',
      prompt: 'What is the difference between a Docker image and a container?',
      options: [
        { text: 'An image is a read-only template built from a Dockerfile; a container is a running instance of that image', why: 'Correct. Like a class and its objects: one image, many containers.' },
        { text: 'An image is a screenshot of a running container, saved so that a crashed container can be restored later', why: 'Images come first and are built from a Dockerfile; containers are started from them.' },
        { text: 'A container is the file you upload to a registry, and an image is what runs on the server after the upload', why: 'It is the other way round: you push images to a registry and run containers from them.' },
        { text: 'They mean the same thing, and Docker uses both words for the packaged app depending on the command used', why: 'They are different things: the template and the running instance.' },
      ],
      answer: 0,
      explanation:
        'A **Dockerfile** is the recipe, `docker build` turns it into an **image** (layered and read-only), and `docker run` starts a **container** from it, with its own writable layer, process and network. Images are stored in a registry (Docker Hub, GitHub Container Registry). Data written inside a container is lost when it is removed, so databases use volumes.',
      sayIt: 'An image is the read-only template built from a Dockerfile, and a container is a running instance of it.',
      docs: { title: 'Docker docs: How image layers and the build cache work', url: 'https://docs.docker.com/learn/content/how-image-layers-and-the-build-cache-work/' },
    },
    {
      id: 'docker-cache-1',
      prompt: 'Why do Node.js Dockerfiles usually copy `package.json` and the lockfile and install dependencies before copying the rest of the code?',
      options: [
        { text: 'Docker caches each step, so the slow install is reused until the dependency files change', why: 'Correct. Editing your code then rebuilds only the later steps.' },
        { text: '`npm install` fails if the source code is present in the folder while it is installing packages', why: 'Install works fine with source present; the order is about caching.' },
        { text: 'It makes the final image smaller, because the files are compressed when they are copied in two steps', why: 'Splitting the copy does not compress anything. Multi-stage builds are what shrink images.' },
        { text: 'Docker requires `package.json` to be the first file copied into every image that is built for Node.js', why: 'There is no such rule; it is a performance pattern.' },
      ],
      answer: 0,
      explanation:
        'Each Dockerfile instruction creates a layer, and Docker reuses a cached layer if nothing it depends on changed. Put things that change rarely first (base image, dependency install) and things that change often last (your source). Also add a `.dockerignore` (with `node_modules`, `.git` and `.env`) and use a multi-stage build so the final image holds only the built app and production dependencies.',
      example: {
        lang: 'dockerfile',
        code: `FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci              # cached until the dependency files change
COPY . .
RUN npm run build
CMD ["node", "dist/server.js"]`,
      },
      sayIt: 'Copy the dependency files and install first, so Docker can cache that slow layer and rebuild only your code when it changes.',
      docs: { title: 'Docker docs: Build cache', url: 'https://docs.docker.com/build/cache/' },
    },
  ],
};
