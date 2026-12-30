function skillCard(name, percent, color, icon) {
  return `
    <div class="skill-card">

        <div class="circle" style="--value:${percent};--color:${color};">

            <div class="skill-icon">

                <img src="${icon}" alt="${name}" loading="lazy" decoding="async">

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

I work across frontend interfaces, backend APIs, and databases to build complete web applications.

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

${skillCard(
"Node.js",
80,
"#339933",
"https://cdn.simpleicons.org/nodedotjs/339933"
)}

${skillCard(
"Express.js",
75,
"#ffffff",
"https://cdn.simpleicons.org/express/ffffff"
)}

${skillCard(
"MongoDB",
70,
"#47A248",
"https://cdn.simpleicons.org/mongodb/47A248"
)}

</div>

</section>

`;

}
