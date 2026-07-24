export function Contact() {
    return `
<section class="contact" id="contact">

    <div class="section-header">
        <span>GET IN TOUCH</span>

        <h1>Let's Build Something Amazing</h1>

        <p>
            I'm always open to discussing new opportunities,
            freelance projects, internships, or full-time roles.
            Feel free to reach out anytime.
        </p>
    </div>

    <div class="contact-container">

        <!-- LEFT -->

        <div class="contact-info">

            <div class="contact-card">

                <div class="contact-icon">
                    <i class="fa-solid fa-envelope"></i>
                </div>

                <div class="contact-details">
                    <h3>Email</h3>

                    <a href="mailto:anbumr983@gmail.com">
                        anbumr983@gmail.com
                    </a>

                </div>

            </div>


            <div class="contact-card">

                <div class="contact-icon">
                    <i class="fa-solid fa-phone"></i>
                </div>

                <div class="contact-details">
                    <h3>Phone</h3>

                    <a href="tel:+916374242482">
                        +91 6374242482
                    </a>

                </div>

            </div>



            <div class="contact-card">

                <div class="contact-icon">
                    <i class="fa-solid fa-location-dot"></i>
                </div>

                <div class="contact-details">
                    <h3>Location</h3>

                    <p>Chennai, Tamil Nadu</p>

                </div>

            </div>



            <div class="contact-card">

                <div class="contact-icon">
                    <i class="fa-brands fa-github"></i>
                </div>

                <div class="contact-details">

                    <h3>GitHub</h3>

                    <a
                    href="https://github.com/ANBU-32"
                    target="_blank">

                    github.com/ANBU-32

                    </a>

                </div>

            </div>


            <div class="social-links">

                <a
                href="https://github.com/ANBU-32"
                target="_blank">

                    <i class="fa-brands fa-github"></i>

                </a>

                <a href="#">
                    <i class="fa-brands fa-linkedin"></i>
                </a>

                <a href="mailto:anbumr983@gmail.com">
                    <i class="fa-solid fa-envelope"></i>
                </a>

            </div>

        </div>





        <!-- RIGHT -->

        <div class="contact-form">

            <form id="contactForm">

                <div class="input-group">

                    <input
                    type="text"
                    required
                    placeholder=" ">

                    <label>Your Name</label>

                </div>


                <div class="input-group">

                    <input
                    type="email"
                    required
                    placeholder=" ">

                    <label>Email Address</label>

                </div>



                <div class="input-group">

                    <input
                    type="text"
                    required
                    placeholder=" ">

                    <label>Subject</label>

                </div>



                <div class="input-group">

                    <textarea
                    rows="7"
                    required
                    placeholder=" "></textarea>

                    <label>Your Message</label>

                </div>



                <button
                type="submit"
                class="send-btn">

                    <span>Send Message</span>

                    <i class="fa-solid fa-paper-plane"></i>

                </button>

            </form>

        </div>

    </div>

</section>
`;
}