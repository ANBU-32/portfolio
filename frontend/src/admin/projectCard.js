import { safeExternalUrl, safeImageUrl } from "../utils/url.js";

function appendTextElement(documentRef, parent, tagName, className, text) {
    const element = documentRef.createElement(tagName);

    if (className) {
        element.className = className;
    }

    element.textContent = text;
    parent.appendChild(element);
    return element;
}

function appendLabeledParagraph(
    documentRef,
    parent,
    label,
    value
) {
    const paragraph = documentRef.createElement("p");
    const strong = documentRef.createElement("strong");
    strong.textContent = label;
    paragraph.appendChild(strong);
    paragraph.appendChild(documentRef.createTextNode(value));
    parent.appendChild(paragraph);
}

function appendActionLink(documentRef, actions, label, url) {
    const safeUrl = safeExternalUrl(url);

    if (!safeUrl) {
        return;
    }

    const link = documentRef.createElement("a");
    link.className = "secondary-btn";
    link.href = safeUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    actions.appendChild(link);
}

export function createProjectCard(project, documentRef) {
    const card = documentRef.createElement("div");
    card.className = "admin-card";

    const image = documentRef.createElement("img");
    image.loading = "lazy";
    image.decoding = "async";
    const safeImage = safeImageUrl(project.image);

    if (safeImage) {
        image.src = safeImage;
    }

    image.alt = project.title || "Project";
    card.appendChild(image);

    appendTextElement(
        documentRef,
        card,
        "h2",
        "",
        project.title || "Untitled project"
    );

    appendLabeledParagraph(
        documentRef,
        card,
        project.category || "Project",
        ""
    );

    appendTextElement(
        documentRef,
        card,
        "p",
        "",
        project.description || ""
    );

    appendLabeledParagraph(
        documentRef,
        card,
        "Tech:",
        ` ${project.technologies || ""}`
    );

    appendLabeledParagraph(
        documentRef,
        card,
        "Featured:",
        ` ${project.featured ? "Yes" : "No"}`
    );

    const actions = documentRef.createElement("div");
    actions.className = "actions";

    appendActionLink(documentRef, actions, "GitHub", project.githubUrl);
    appendActionLink(documentRef, actions, "Live", project.liveUrl);

    const editButton = documentRef.createElement("button");
    editButton.className = "edit-btn";
    editButton.dataset.id = project.id || "";
    editButton.textContent = "Edit";
    actions.appendChild(editButton);

    const deleteButton = documentRef.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.dataset.id = project.id || "";
    deleteButton.textContent = "Delete";
    actions.appendChild(deleteButton);

    card.appendChild(actions);
    return card;
}
