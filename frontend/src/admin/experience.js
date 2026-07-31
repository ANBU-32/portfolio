import { getExperience } from "../api/api.js";
import "./admin.css";


export async function ExperiencePage(){


    const app = document.querySelector("#app");


    const experiences = await getExperience();



    app.innerHTML = `


        <div class="dashboard">


            <header>

                <h1>
                    Experience Management
                </h1>


                <button id="back">
                    Dashboard
                </button>


            </header>



            <button id="addExperience">
                Add Experience
            </button>



            <div class="admin-cards">


                ${
                    experiences.map(exp=>`

                        <div class="card">


                            <h2>
                                ${exp.company}
                            </h2>


                            <p>
                                ${exp.role}
                            </p>


                            <p>
                                ${exp.duration}
                            </p>


                            <p>
                                ${exp.description}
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
    .onclick=()=>{

        window.location.hash="dashboard";

    };


}
