import { getSkills } from "../../api/api.js";
import { escapeHtml, safeImageUrl } from "../../scripts/html.js";

function skillCard(name, percent, color, icon) {
  return `
    <div class="skill-card">

        <div class="circle" style="--value:${percent};--color:${color};">

            <div class="skill-icon">

                <img src="${escapeHtml(icon)}" alt="${escapeHtml(name)}">

            </div>

        </div>

        <h3>${escapeHtml(name)}</h3>

        <p>${percent}%</p>

    </div>
`;
}

export function Skills() {

return `

<section class="skills" id="skills">

<div class="section-title">

<span>TECH STACK</span>

<h2>Technologies I Love</h2>

<p>

Building modern web applications using today's most powerful frontend technologies.

</p>

<p id="skillNotice" role="status" aria-live="polite"></p>

</div>

<div class="skills-grid">

${skillCard(
"HTML5",
95,
"#E34F26",
"https://cdn.simpleicons.org/html5/E34F26"
)}

${skillCard(
"CSS3",
90,
"#1572B6",
"https://cdn.simpleicons.org/css/1572B6"
)}

${skillCard(
"JavaScript",
88,
"#F7DF1E",
"https://cdn.simpleicons.org/javascript/F7DF1E"
)}

${skillCard(
"React",
82,
"#61DAFB",
"https://cdn.simpleicons.org/react/61DAFB"
)}

${skillCard(
"GitHub",
90,
"#ffffff",
"https://cdn.simpleicons.org/github/ffffff"
)}

</div>

</section>

`;

}

export async function initSkills() {
  const grid = document.querySelector(".skills-grid");
  if (!grid) return;

  const notice = document.getElementById("skillNotice");
  try {
    const skills = await getSkills();
    if (!Array.isArray(skills)) {
      throw new Error("The skills API returned an invalid response.");
    }
    if (skills.length === 0) return;

    grid.innerHTML = skills.map(skill => {
      const percent = Math.max(0, Math.min(100, Number(skill.proficiency) || 0));
      const color = /^#[\da-f]{6}$/i.test(skill.color || "") ? skill.color : "#6C63FF";
      const icon = safeImageUrl(skill.icon);
      return skillCard(
        skill.name,
        percent,
        color,
        icon || "https://cdn.simpleicons.org/code/6C63FF"
      );
    }).join("");
  } catch (error) {
    console.error("Unable to load portfolio skills:", error);
    if (notice) notice.textContent = "Showing featured skills; live skill data is unavailable.";
  }
}