import { services } from "../../data/services.js";


export function Services(){

return `

<section class="services-section" id="services">


<div class="section-header">

<span>SERVICES</span>

<h2>
What I Build
</h2>

<p>
I work across the interface, application logic, and data layers of web applications.
</p>

</div>



<div class="services-container">


${services.map(service=>`

<div class="service-card">


<div class="service-icon" aria-hidden="true">

<i class="${service.icon}"></i>

</div>


<h3>
${service.title}
</h3>


<p>
${service.description}
</p>


</div>


`).join("")}


</div>


</section>

`;

}
