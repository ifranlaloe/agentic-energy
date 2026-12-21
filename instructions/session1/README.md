# AI-enabled Software Delivery – Session 1 workshop

Facilitator repository for the **Work differently with AI** hands-on session. Participants change a fictional energy portal, Northwind Energy, together with an AI coding agent.

## Repository structure

| Path | Contents |
|---|---|
| `workshop/exercise1/` | Baseline Northwind app, no offer comparison |
| `workshop/exercise2/` | Comparison feature built, plus `docs/` context for the agent |
| `FACILITATOR.md` | Delivery guide and recovery scenarios |
| `setup-environment.ps1`, `setup-environment.sh` | Per-user installers for Node.js, Git and VS Code (Windows, macOS) |
| `uninstall-environment.ps1` | Reverses what the Windows setup installed |
| `scripts/` | Helpers shared by the setup scripts |
| `calculator/` | Smoke-test app that verifies the environment |
| `tests/` | Tests for the setup scripts |

*Northwind Energy is a fictional product created for workshop purposes only.*

## Exercises

| Exercise | Participants | Start with |
|---|---|---|
| [1](../../workshop/exercise1/README.md) | Ask the agent to build the plan comparison | `npm run dev` |
| [2](../../workshop/exercise2/README.md) | Have the agent read `docs/`, plan, then build | `npm run dev` |

## Facilitator quick start

1. Clone or download this repository.
2. [Set up](#environment-setup) participant machines.
3. Read [`FACILITATOR.md`](../../FACILITATOR.md) for the delivery and recovery guide.
4. Share `workshop/exercise1/` and `workshop/exercise2/` with participants (e.g. as a zip).
5. Participants open **one folder** in VS Code and run `npm install` once.

## Environment setup

Both scripts install per-user, need no admin rights, WSL, Docker or `sudo`, and change no system-wide settings. They install only what is missing, record what they installed, and reuse a working existing installation.

| | Windows | macOS |
|---|---|---|
| Script | `setup-environment.ps1` | `setup-environment.sh` |
| Architectures | x64, ARM64 | Apple Silicon, Intel |
| Node.js 24 LTS | Under `%LOCALAPPDATA%\AI-Development-Course` | Under `~/Library/Application Support/AI-Development-Course`. A version manager install (nvm, fnm, asdf, Volta) is reused |
| Git | Git for Windows with Git Credential Manager | A working `git` is reused, otherwise installed with Homebrew |
| VS Code | User Setup | `/Applications` |
| Download checks | Node and Git: SHA-256. VS Code: Microsoft signature | Node: SHA-256. VS Code: Apple code signature and Gatekeeper |
| Uninstall | `uninstall-environment.ps1` | [By hand](#undo-the-macos-setup) |
| Tests | `tests/windows-setup.tests.ps1` | `tests/macos-setup.tests.sh` |

Existing installs must be Node.js 22.12+ LTS (or a newer even-numbered release) and VS Code 1.116+. Update older ones through IT. TypeScript, testing and linting tools are project dependencies, so setup installs no npm packages globally.

Setup does not install Claude Code. Install it and sign in separately, and sign in to VS Code with your own GitHub account.

### 1. Check what is installed

Download this repository as a ZIP and extract it, keeping `scripts/` beside the setup scripts. Open a terminal in the extracted folder: **64-bit Windows PowerShell** (not as administrator) or **Terminal** on macOS.

```bash
node --version
npm --version
git --version
code --version
```

On Windows PowerShell use `npm.cmd`, because `npm` may run `npm.ps1`, which some execution policies block. A `command not found` or "not recognized" error means the tool is not installed.

On macOS, a dialog asking to install the command line developer tools means Git is not really installed. Accept it, or run `xcode-select --install` and wait for it to finish.

### 2. Run setup

Windows:

```powershell
.\setup-environment.ps1
```

If PowerShell blocks the script and **your IT policy allows it**, run this first in the same window. It expires when you close the window and cannot override an IT-enforced policy:

```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
```

macOS, never with `sudo`:

```bash
chmod +x ./setup-environment.sh
./setup-environment.sh
```

If macOS setup reports that Git is unavailable and you have no Homebrew, run `xcode-select --install` and set up again. If `/Applications` is not writable, ask IT to install VS Code 1.116+.

Then open a new terminal and repeat the checks from step 1.

**Check with IT first:** the device must reach these hosts, including their download CDNs, and be allowed to run the downloaded programs. For certificate or proxy errors, ask IT to configure the corporate certificate chain. Do not disable TLS verification.

| Platform | Hosts |
|---|---|
| Windows | `nodejs.org`, `github.com`, `update.code.visualstudio.com`, `registry.npmjs.org` |
| macOS | `nodejs.org`, `update.code.visualstudio.com`, `registry.npmjs.org` |

### 3. Try the calculator

[`calculator/`](../../calculator/) is a plain TypeScript browser app. It proves that npm can install packages, TypeScript can compile, tests can run and a local app opens in a browser. From a new terminal:

```bash
cd calculator
npm ci
npm test
npm run build
npm run dev
```

Open the address Vite prints (normally `http://127.0.0.1:5173/`) and try `0.1 + 0.2 =`. **Esc** clears. Digits, operators, **Enter** and **Backspace** work from the keyboard. The app listens on your computer only.

## Uninstall

### Windows

Close VS Code and any apps using Git or Node.js. From Windows PowerShell (not as administrator) in the extracted repository:

```powershell
.\uninstall-environment.ps1
```

It asks y/N for each Node.js, Git and VS Code component before removing any, and only offers components that setup recorded as installed. Each removed app takes its user PATH entry with it. Apps setup did not install, personal projects, VS Code settings and extensions are untouched. Afterwards it deletes leftover `%TEMP%\ai-course-<random-id>` download folders, and the receipt directory and `%LOCALAPPDATA%\AI-Development-Course` once they are empty.

### Undo the macOS setup

There is no macOS uninstaller. Setup writes one JSON receipt per component to `~/Library/Application Support/AI-Development-Course/setup-receipts/`:

```bash
cat ~/Library/Application\ Support/AI-Development-Course/setup-receipts/*.json
```

A receipt names the `InstallPath` it created, the `PathEntry` it added and the `ProfilePath` it edited. `Installed: false` means the software was already there and setup only added it to your PATH, so leave the software alone. A component with no receipt was not touched.

Close VS Code and any apps using Git or Node.js, then:

1. Delete this marker block from the profile named in the receipt. Nothing outside it was changed:
   ```sh
   # >>> ai-development-course >>>
   export PATH="...:$PATH"
   # <<< ai-development-course <<<
   ```
2. For a receipt with `Installed: true`, delete its `InstallPath`: the Node.js directory under `~/Library/Application Support/AI-Development-Course`, or `/Applications/Visual Studio Code.app`.
3. Delete the receipt, then `~/Library/Application Support/AI-Development-Course` once it is empty.

Git installed with Homebrew has no receipt. Remove it with `brew uninstall git`.

## Tests

The tests stub downloads and sandbox their state, so they install nothing:

```bash
/bin/bash tests/macos-setup.tests.sh
```

```powershell
.\tests\windows-setup.tests.ps1
```
