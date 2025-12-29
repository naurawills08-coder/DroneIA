const { spawn } = require("child_process");
const path = require("path");

const yoloDir = path.join(__dirname, "yolo-backend");

// Utiliser Python du venv
const pythonPath = path.join(__dirname, ".venv", "Scripts", "python.exe");

const uvicorn = spawn(pythonPath, ["-m", "uvicorn", "main:app", "--reload", "--port", "5000"], {
  cwd: yoloDir,
  stdio: "inherit",
  shell: true
});

uvicorn.on("spawn", () => {
  console.log("Serveur YOLO démarré, lancement de Next.js...");
  const next = spawn("npm", ["run", "next-dev"], { stdio: "inherit", shell: true });
});
