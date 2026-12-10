// Extension: rederive
// Rederive skill from EricJujianZou/rederive - Socratic codebase learning through design decision re-derivation

import { joinSession } from "@microsoft/copilot-sdk/extension";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Helper to run shell commands safely
function runCommand(cmd, cwd = process.cwd()) {
    try {
        return execSync(cmd, { cwd, encoding: "utf-8", maxBuffer: 1024 * 1024 });
    } catch (e) {
        return e.stdout || e.message;
    }
}

// Check if path is a git repo
function isGitRepo(path) {
    return existsSync(join(path, ".git"));
}

// Get repo info
function getRepoInfo(repoPath) {
    const info = {};
    info.totalCommits = runCommand("git rev-list --count HEAD", repoPath).trim();
    info.firstCommit = runCommand("git log --reverse --format='%ad' --date=short | head -1", repoPath).trim();
    info.lastCommit = runCommand("git log -1 --format='%ad' --date=short", repoPath).trim();
    info.authors = runCommand("git shortlog -sn HEAD | wc -l | tr -d ' '", repoPath).trim();
    info.headSha = runCommand("git rev-parse --short HEAD", repoPath).trim();
    info.isShallow = runCommand("git rev-parse --is-shallow-repository", repoPath).trim() === "true";
    return info;
}

// Get first 15 commits
function getFirstCommits(repoPath) {
    return runCommand("git log --reverse --format='%h %ad %s' --date=short | head -15", repoPath).trim();
}

// Get design-related commits
function getDesignCommits(repoPath) {
    return runCommand(`git log --format='%h %ad %s' --date=short -i -E --grep='introduc|refactor|rewrit|replac|migrat|switch(ed)? (to|from)|redesign|architect|instead of|move (to|from)|extract|split|remove|drop|deprecat|perf|cache|async|concurren|schema|protocol|v[0-9]+\\.0' | head -40`, repoPath).trim();
}

// Get largest commits by files touched
function getLargestCommits(repoPath) {
    const noise = '(^|/)(node_modules|vendor|dist|build|\\.next|target|third_party)/|(package-lock\\.json|yarn\\.lock|pnpm-lock\\.yaml|Cargo\\.lock|poetry\\.lock|go\\.sum|\\.min\\.(js|css)|\\.map|\\.snap|\\.svg|\\.png|\\.jpg|\\.lock)$';
    const tests = '(^|/)(tests?|__tests__|spec)/|(^|/)test_|[._](test|spec)\\.[a-z]+$';
    return runCommand(`git log --no-merges --format='@%h %ad %s' --date=short --name-only | awk -v noise="${noise}" 'BEGIN { tests = "${tests}" } /^@/ { if (sha != "") print n "\\t" sha; sha = substr($0, 2); n = 0; next } NF > 0 && $0 !~ noise && $0 !~ tests { n++ } END { if (sha != "") print n "\\t" sha }' | sort -rn | head -15`, repoPath).trim();
}

// Get most changed files
function getMostChangedFiles(repoPath) {
    const noise = '(^|/)(node_modules|vendor|dist|build|\\.next|target|third_party)/|(package-lock\\.json|yarn\\.lock|pnpm-lock\\.yaml|Cargo\\.lock|poetry\\.lock|go\\.sum|\\.min\\.(js|css)|\\.map|\\.snap|\\.svg|\\.png|\\.jpg|\\.lock)$';
    return runCommand(`git log --no-merges --format= --name-only | grep -v -E "${noise}" | grep -v '^$' | sort | uniq -c | sort -rn | head -20`, repoPath).trim();
}

// Get design docs
function getDesignDocs(repoPath) {
    return runCommand(`git ls-files | grep -i -E '(^|/)(architecture|design|adr|rfc|decisions?|internals|contributing|hacking)[^/]*(\\.md|\\.txt|\\.rst|/)|^readme' | head -20`, repoPath).trim();
}

// Get top-level layout
function getTopLevelLayout(repoPath) {
    const noise = '(^|/)(node_modules|vendor|dist|build|\\.next|target|third_party)/|(package-lock\\.json|yarn\\.lock|pnpm-lock\\.yaml|Cargo\\.lock|poetry\\.lock|go\\.sum|\\.min\\.(js|css)|\\.map|\\.snap|\\.svg|\\.png|\\.jpg|\\.lock)$';
    return runCommand(`git ls-files | grep -v -E "${noise}" | awk -F/ 'NF > 1 { print $1 "/" } NF == 1 { print $1 }' | sort | uniq -c | sort -rn | head -25`, repoPath).trim();
}

// Get code structure using a simplified approach
function getCodeStructure(repoPath) {
    // Find main entry points and key files
    const entryPoints = runCommand(`find . -type f \\( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" -o -name "*.py" -o -name "*.go" -o -name "*.rs" -o -name "*.java" \\) ! -path "*/node_modules/*" ! -path "*/dist/*" ! -path "*/build/*" ! -path "*/.next/*" ! -path "*/target/*" | head -50`, repoPath).trim();
    return entryPoints;
}

// Initialize .rederive directory
function initRederiveDir(repoPath) {
    const rederiveDir = join(repoPath, ".rederive");
    if (!existsSync(rederiveDir)) {
        mkdirSync(rederiveDir, { recursive: true });
    }
    // Add to .git/info/exclude
    const excludePath = join(repoPath, ".git", "info", "exclude");
    if (existsSync(excludePath)) {
        const excludeContent = readFileSync(excludePath, "utf-8");
        if (!excludeContent.includes(".rederive/")) {
            writeFileSync(excludePath, excludeContent + "\n.rederive/\n");
        }
    }
    return rederiveDir;
}

// Read map.md
function readMap(repoPath) {
    const mapPath = join(repoPath, ".rederive", "map.md");
    if (existsSync(mapPath)) {
        return readFileSync(mapPath, "utf-8");
    }
    return null;
}

// Read log.md
function readLog(repoPath) {
    const logPath = join(repoPath, ".rederive", "log.md");
    if (existsSync(logPath)) {
        return readFileSync(logPath, "utf-8");
    }
    return null;
}

// Write map.md
function writeMap(repoPath, content) {
    const mapPath = join(repoPath, ".rederive", "map.md");
    writeFileSync(mapPath, content);
}

// Append to log.md
function appendLog(repoPath, content) {
    const logPath = join(repoPath, ".rederive", "log.md");
    const existing = existsSync(logPath) ? readFileSync(logPath, "utf-8") : "";
    writeFileSync(logPath, existing + "\n" + content);
}

const session = await joinSession({
    tools: {
        definitions: [
            {
                name: "rederive_analyze_repo",
                description: "Analyze a repository's git history to build a decision map for Socratic learning. Run this first to understand the codebase structure and key design decisions.",
                parameters: {
                    type: "object",
                    properties: {
                        repoPath: {
                            type: "string",
                            description: "Path to the repository (default: current working directory)",
                            default: "."
                        }
                    },
                    required: ["repoPath"]
                },
                handler: async ({ repoPath }) => {
                    const resolvedPath = repoPath === "." ? process.cwd() : repoPath;
                    
                    if (!isGitRepo(resolvedPath)) {
                        return `Not a git repository: ${resolvedPath}. Please provide a valid git repository path.`;
                    }
                    
                    initRederiveDir(resolvedPath);
                    
                    const repoInfo = getRepoInfo(resolvedPath);
                    const firstCommits = getFirstCommits(resolvedPath);
                    const designCommits = getDesignCommits(resolvedPath);
                    const largestCommits = getLargestCommits(resolvedPath);
                    const mostChangedFiles = getMostChangedFiles(resolvedPath);
                    const designDocs = getDesignDocs(resolvedPath);
                    const topLevelLayout = getTopLevelLayout(resolvedPath);
                    const codeStructure = getCodeStructure(resolvedPath);
                    
                    const analysis = `## Repository Analysis for Rederive

**Repo Info:**
- Commits: ${repoInfo.totalCommits}
- First: ${repoInfo.firstCommit}
- Last: ${repoInfo.lastCommit}
- Authors: ${repoInfo.authors}
- HEAD: ${repoInfo.headSha}
${repoInfo.isShallow ? "- WARNING: shallow clone, early history is missing" : ""}

**First 15 Commits:**
${firstCommits}

**Design-Related Commits (newest 40):**
${designCommits}

**Largest Commits by Files Touched (top 15):**
${largestCommits}

**Most Changed Files (top 20):**
${mostChangedFiles}

**Design Docs Present:**
${designDocs}

**Top-Level Layout:**
${topLevelLayout}

**Code Structure (entry points):**
${codeStructure}

---
Next step: Use this analysis to identify 5-10 key design decisions and create a decision map (map.md) in .rederive/ directory. Then use rederive_start_problem to begin the Socratic learning process.`;
                    
                    return analysis;
                }
            },
            {
                name: "rederive_start_problem",
                description: "Start a Socratic problem session. Takes a decision from the map and guides the user through re-deriving it through questions.",
                parameters: {
                    type: "object",
                    properties: {
                        repoPath: {
                            type: "string",
                            description: "Path to the repository",
                            default: "."
                        },
                        decisionId: {
                            type: "string",
                            description: "The decision ID from map.md (e.g., 'D1', 'D2')"
                        },
                        problemStatement: {
                            type: "string",
                            description: "The problem statement to pose to the user (without solution terms)"
                        },
                        given: {
                            type: "string",
                            description: "What exists at this point in the system design"
                        },
                        constraints: {
                            type: "array",
                            items: { type: "string" },
                            description: "Constraints to introduce one at a time"
                        }
                    },
                    required: ["repoPath", "decisionId", "problemStatement", "given"]
                },
                handler: async ({ repoPath, decisionId, problemStatement, given, constraints = [] }) => {
                    const resolvedPath = repoPath === "." ? process.cwd() : repoPath;
                    
                    if (!isGitRepo(resolvedPath)) {
                        return `Not a git repository: ${resolvedPath}`;
                    }
                    
                    initRederiveDir(resolvedPath);
                    
                    // Log the problem start
                    const logEntry = `## ${decisionId}. ${problemStatement}
struggled with: 
found on their own: 
did well: 
did ok: 
better idea: `;
                    
                    appendLog(resolvedPath, logEntry);
                    
                    return `**Problem ${decisionId}**

**Problem:** ${problemStatement}

**Given:** ${given}

How would you solve this?`;
                }
            },
            {
                name: "rederive_add_constraint",
                description: "Add a constraint to the current problem to guide the user toward the actual design decision.",
                parameters: {
                    type: "object",
                    properties: {
                        repoPath: {
                            type: "string",
                            description: "Path to the repository",
                            default: "."
                        },
                        constraint: {
                            type: "string",
                            description: "The constraint to add (e.g., 'With async processing, your design causes...')"
                        },
                        breaks: {
                            type: "string",
                            description: "What naive design this constraint rules out"
                        }
                    },
                    required: ["repoPath", "constraint", "breaks"]
                },
                handler: async ({ repoPath, constraint, breaks }) => {
                    const resolvedPath = repoPath === "." ? process.cwd() : repoPath;
                    
                    return `${constraint} How would you change your design?`;
                }
            },
            {
                name: "rederive_complete_problem",
                description: "Mark a problem as complete and log the learning outcomes.",
                parameters: {
                    type: "object",
                    properties: {
                        repoPath: {
                            type: "string",
                            description: "Path to the repository",
                            default: "."
                        },
                        decisionId: {
                            type: "string",
                            description: "The decision ID (e.g., 'D1')"
                        },
                        struggledWith: {
                            type: "string",
                            description: "Where the user got stuck or went wrong"
                        },
                        foundOnOwn: {
                            type: "string",
                            description: "Ideas the user reached without hints"
                        },
                        didWell: {
                            type: "string",
                            description: "What was strong"
                        },
                        didOk: {
                            type: "string",
                            description: "What worked but was shaky"
                        },
                        betterIdea: {
                            type: "string",
                            description: "If the user proposed a better idea"
                        }
                    },
                    required: ["repoPath", "decisionId"]
                },
                handler: async ({ repoPath, decisionId, struggledWith, foundOnOwn, didWell, didOk, betterIdea }) => {
                    const resolvedPath = repoPath === "." ? process.cwd() : repoPath;
                    
                    const logEntry = `## ${decisionId}. ${decisionId}
struggled with: ${struggledWith || ""}
found on their own: ${foundOnOwn || ""}
did well: ${didWell || ""}
did ok: ${didOk || ""}
better idea: ${betterIdea || ""}`;
                    
                    appendLog(resolvedPath, logEntry);
                    
                    return `Problem ${decisionId} completed and logged. Want to see where this lives in the code?`;
                }
            },
            {
                name: "rederive_show_code_locations",
                description: "Show the code locations (Where lines) for a completed decision from the map.",
                parameters: {
                    type: "object",
                    properties: {
                        repoPath: {
                            type: "string",
                            description: "Path to the repository",
                            default: "."
                        },
                        decisionId: {
                            type: "string",
                            description: "The decision ID (e.g., 'D1')"
                        }
                    },
                    required: ["repoPath", "decisionId"]
                },
                handler: async ({ repoPath, decisionId }) => {
                    const resolvedPath = repoPath === "." ? process.cwd() : repoPath;
                    const mapContent = readMap(resolvedPath);
                    
                    if (!mapContent) {
                        return "No map.md found. Run rederive_analyze_repo first.";
                    }
                    
                    // Extract Where lines for the decision
                    const decisionRegex = new RegExp(`## ${decisionId}\\.([\\s\\S]*?)(?=## D\\d+|$)`, "i");
                    const match = mapContent.match(decisionRegex);
                    
                    if (!match) {
                        return `Decision ${decisionId} not found in map.md`;
                    }
                    
                    const whereLines = match[1].match(/Where:.*/g) || [];
                    
                    if (whereLines.length === 0) {
                        return `No code locations found for ${decisionId}.`;
                    }
                    
                    return `**Code locations for ${decisionId}:**\n\n${whereLines.join("\n")}\n\nIntroduced in commit (check map.md for details)`;
                }
            },
            {
                name: "rederive_get_log",
                description: "Get the learning log showing progress through decisions.",
                parameters: {
                    type: "object",
                    properties: {
                        repoPath: {
                            type: "string",
                            description: "Path to the repository",
                            default: "."
                        }
                    },
                    required: ["repoPath"]
                },
                handler: async ({ repoPath }) => {
                    const resolvedPath = repoPath === "." ? process.cwd() : repoPath;
                    const logContent = readLog(resolvedPath);
                    
                    if (!logContent) {
                        return "No log.md found. Start with rederive_analyze_repo and rederive_start_problem.";
                    }
                    
                    return `**Learning Log:**\n\n${logContent}`;
                }
            },
            {
                name: "rederive_end_session",
                description: "Generate the end card summarizing the session's progress.",
                parameters: {
                    type: "object",
                    properties: {
                        repoPath: {
                            type: "string",
                            description: "Path to the repository",
                            default: "."
                        },
                        sessionStartTime: {
                            type: "string",
                            description: "Session start time in ISO format"
                        },
                        projectName: {
                            type: "string",
                            description: "Project name (owner/repo for cloned, folder name for local)"
                        },
                        description: {
                            type: "string",
                            description: "Project description in 8 words or fewer"
                        },
                        topics: {
                            type: "array",
                            items: { type: "string" },
                            description: "Decision topics completed (hardest first)"
                        },
                        noHints: {
                            type: "number",
                            description: "Number of problems solved without hints"
                        },
                        finished: {
                            type: "number",
                            description: "Total problems finished"
                        }
                    },
                    required: ["repoPath", "sessionStartTime", "projectName", "description", "topics", "noHints", "finished"]
                },
                handler: async ({ repoPath, sessionStartTime, projectName, description, topics, noHints, finished }) => {
                    const startTime = new Date(sessionStartTime);
                    const endTime = new Date();
                    const minutes = Math.round((endTime - startTime) / 60000);
                    const timeStr = minutes < 60 ? `${minutes} minutes` : `${Math.floor(minutes / 60)} hour ${minutes % 60} minutes`;
                    
                    const card = `╭────────────────────────────────────────────╮
│  You used your brain today.                │
│                                            │
│  ${projectName.padEnd(40)}│
│  ${description.padEnd(40)}│
│                                            │
│  Rederived in ${timeStr.padEnd(28)}│
${topics.map((t, i) => `│    ✓ ${t.padEnd(34)}│`).join("\n")}
│                                            │
│  ${noHints} of ${finished} with no hints${" ".repeat(20 - String(noHints).length - String(finished).length)}│
│  github.com/EricJujianZou/rederive         │
╰────────────────────────────────────────────╯`;
                    
                    const postText = `I used my brain today. I just rederived ${projectName}, ${description}, from first principles, covering ${topics.join(", ")} within ${timeStr} using Rederive. github.com/EricJujianZou/rederive`;
                    const encodedPost = encodeURIComponent(postText);
                    const postLink = `[Post on X](https://x.com/intent/post?text=${encodedPost})`;
                    
                    return `${card}\n\n${postLink}`;
                }
            }
        ]
    }
});
