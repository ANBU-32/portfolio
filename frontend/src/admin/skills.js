import { getSkills } from "../api/api.js";
import "./admin.css";


export async function SkillsPage(){

    const app = document.querySelector("#app");


    const skills = await getSkills();



    app.innerHTML = `

        <div class="dashboard">


            <header>

                <h1>
                    Skills Management
                </h1>


                <button id="back">
                    Dashboard
                </button>

            </header>



            <button id="addSkill">
                Add Skill
            </button>



            <div class="admin-cards">


                ${
                    skills.map(skill => `

                        <div class="card">


                            <h2>
                                ${skill.name}
                            </h2>


                            <p>
                                Category:
                                ${skill.category}
                            </p>


                            <p>
                                Level:
                                ${skill.level}
                            </p>



                            <button>
                                Edit
                            </button>


                            <button>
                                Delete
                            </button>


                        </div>


                    `).join("")
                }


            </div>


        </div>

    `;



    document
    .getElementById("back")
    .onclick = ()=>{

        window.location.hash="dashboard";

    };


}