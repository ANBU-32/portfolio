function usableProjectUrl(value) {
    if (typeof value !== "string" || !value.trim() || value.trim() === "#") {
        return null;
    }

    try {
        const url = new URL(value.trim());
        return ["http:", "https:"].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

export function renderProjectLinks(project) {
    const links = [
        { url: project.github, label: "GitHub", className: "github-btn" },
        { url: project.live, label: "Live Demo", className: "live-btn" }
    ].flatMap(({ url, label, className }) => {
        const safeUrl = usableProjectUrl(url);
        return safeUrl
            ? [`<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="${className}">${label}</a>`]
            : [];
    });

    return links.length ? `<div class="project-links">${links.join("")}</div>` : "";
}
