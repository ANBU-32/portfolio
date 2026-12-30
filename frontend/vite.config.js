import { defineConfig, loadEnv } from "vite";
import { resolveApiBaseUrl } from "./src/api/apiBaseUrl.js";

export default defineConfig(({ command, mode }) => {
    const environment = loadEnv(mode, process.cwd(), "VITE_");
    const productionBuild = command === "build" && mode === "production";

    if (productionBuild) {
        resolveApiBaseUrl({
            MODE: mode,
            PROD: true,
            VITE_API_BASE_URL: environment.VITE_API_BASE_URL
        });
    }

    return {};
});
