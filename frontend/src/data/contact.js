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
                    target="_blank"
                    rel="noopener noreferrer">

                    github.com/ANBU-32

                    </a>

                </div>

            </div>


            <div class="social-links">

                <a
                href="https://github.com/ANBU-32"
                target="_blank"
                aria-label="GitHub"
                rel="noopener noreferrer">

                    <i class="fa-brands fa-github"></i>

                </a>

                <a href="mailto:anbumr983@gmail.com" aria-label="Email">
                    <i class="fa-solid fa-envelope"></i>
                </a>

            </div>

        </div>





        <!-- RIGHT -->

        <div class="contact-form">

            <form id="contactForm">

                <div class="input-group">

                    <input
                    id="contactName"
                    name="name"
                    type="text"
                    autocomplete="name"
                    maxlength="100"
                    required
                    placeholder=" ">

                    <label for="contactName">Your Name</label>

                </div>


                <div class="input-group">

                    <input
                    id="contactEmail"
                    name="email"
                    type="email"
                    autocomplete="email"
                    maxlength="254"
                    required
                    placeholder=" ">

                    <label for="contactEmail">Email Address</label>

                </div>



                <div class="input-group">

                    <input
                    id="contactSubject"
                    name="subject"
                    type="text"
                    maxlength="200"
                    required
                    placeholder=" ">

                    <label for="contactSubject">Subject</label>

                </div>



                <div class="input-group">

                    <textarea
                    id="contactMessage"
                    name="message"
                    rows="7"
                    maxlength="5000"
                    required
                    placeholder=" "></textarea>

                    <label for="contactMessage">Your Message</label>

                </div>



                <button
                type="submit"
                class="send-btn">

                    <span>Send Message</span>

                    <i class="fa-solid fa-paper-plane"></i>

                </button>

                <p class="form-status" role="status" aria-live="polite"></p>

            </form>

        </div>

    </div>

</section>
`;
}