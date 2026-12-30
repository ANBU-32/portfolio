import {
    addExperience,
    addProject,
    addSkill,
    getApiErrorMessage,
    updateExperience,
    updateProject,
    updateSkill
} from "../api/api.js";
import { createSubmissionGuard } from "../utils/submission.js";

function bindManagedSubmission({
    form,
    fields,
    saveButton,
    status,
    getEditingId,
    onSuccess,
    addFn,
    updateFn,
    makePayload,
    fallback
}) {
    const submissionGuard = createSubmissionGuard();

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (!form.reportValidity()) return;

        const payload = makePayload(fields);
        await submissionGuard(async () => {
            saveButton.disabled = true;
            saveButton.textContent = "Saving...";
            status.textContent = "";
            try {
                const editingId = getEditingId();
                if (editingId) {
                    await updateFn(editingId, payload);
                } else {
                    await addFn(payload);
                }
                await onSuccess();
            } catch (error) {
                status.textContent = getApiErrorMessage(error, fallback);
            } finally {
                saveButton.disabled = false;
                saveButton.textContent = "Save";
            }
        });
    });
}

export function bindProjectFormSubmission({
    form, fields, saveButton, status,
    getEditingId = () => null,
    onSuccess = async () => {},
    addProjectFn = addProject,
    updateProjectFn = updateProject
}) {
    bindManagedSubmission({
        form, fields, saveButton, status, getEditingId, onSuccess,
        addFn: addProjectFn, updateFn: updateProjectFn,
        makePayload: values => ({
            title: values.title.value.trim(),
            description: values.description.value.trim(),
            category: values.category.value.trim(),
            image: values.image.value.trim(),
            githubUrl: values.githubUrl.value.trim(),
            liveUrl: values.liveUrl.value.trim(),
            technologies: values.technologies.value.trim(),
            featured: values.featured.checked
        }),
        fallback: "Unable to save the project."
    });
}

export function bindSkillFormSubmission({
    form, fields, saveButton, status,
    getEditingId = () => null,
    onSuccess = async () => {},
    addSkillFn = addSkill,
    updateSkillFn = updateSkill
}) {
    bindManagedSubmission({
        form, fields, saveButton, status, getEditingId, onSuccess,
        addFn: addSkillFn, updateFn: updateSkillFn,
        makePayload: values => ({
            name: values.name.value.trim(),
            category: values.category.value.trim(),
            level: values.level.value.trim(),
            proficiency: Number(values.proficiency.value),
            icon: values.icon.value.trim()
        }),
        fallback: "Unable to save the skill."
    });
}

export function bindExperienceFormSubmission({
    form, fields, saveButton, status,
    getEditingId = () => null,
    onSuccess = async () => {},
    addExperienceFn = addExperience,
    updateExperienceFn = updateExperience
}) {
    bindManagedSubmission({
        form, fields, saveButton, status, getEditingId, onSuccess,
        addFn: addExperienceFn, updateFn: updateExperienceFn,
        makePayload: values => ({
            role: values.role.value.trim(),
            company: values.company.value.trim(),
            duration: values.duration.value.trim(),
            location: values.location.value.trim(),
            description: values.description.value.trim(),
            technologies: values.technologies.value.trim()
        }),
        fallback: "Unable to save the experience."
    });
}
