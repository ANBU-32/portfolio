import { getMessages } from "../api/api.js";
import "./admin.css";


export async function MessagesPage(){


    const app = document.querySelector("#app");


    const messages = await getMessages();



    app.innerHTML = `

        <div class="dashboard">


            <header>

                <h1>
                    Contact Messages
                </h1>


                <button id="back">
                    Dashboard
                </button>


            </header>



            <div class="admin-cards">


                ${
                    messages.map(msg=>`

                        <div class="card">


                            <h2>
                                ${msg.name}
                            </h2>


                            <p>
                                Email:
                                ${msg.email}
                            </p>


                            <p>
                                ${msg.message}
                            </p>



                            <button>
                                Reply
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