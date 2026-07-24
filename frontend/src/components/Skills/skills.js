function skillCard(name, percent, color, icon) {
  return `
    <div class="skill-card">

        <div class="circle" style="--value:${percent};--color:${color};">

            <div class="skill-icon">

                <img src="${icon}" alt="${name}">

            </div>

        </div>

        <h3>${name}</h3>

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