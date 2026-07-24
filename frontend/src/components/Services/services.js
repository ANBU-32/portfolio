import { services } from "../../data/services.js";


export function Services(){

return `

<section class="services-section" id="services">


<div class="section-header">

<span>SERVICES</span>

<h1>
What I Build
</h1>

<p>
Professional development services focused on
modern, scalable and high-quality solutions.
</p>

</div>



<div class="services-container">


${services.map(service=>`

<div class="service-card">


<div class="service-icon">

<i class="${service.icon}"></i>

</div>


<h2>
${service.title}
</h2>


<p>
${service.description}
</p>


</div>


`).join("")}


</div>


</section>

`;

}