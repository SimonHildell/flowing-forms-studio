import Button from "./Button";
import portfolio from "@/assets/PortfolioSimonHildell.pdf";
import { EMAIL, INSTAGRAM, LINKEDIN, LOCATION, ROLE } from "@/data/site";

const Footer = () => (
  <footer id="contact" className="dark-zone footer" data-dark="true">
    <div className="container">
      <h2 className="headline">Let's collaborate</h2>
      <a href={`mailto:${EMAIL}`} className="display footer__mail">{EMAIL}</a>

      <div className="mt-10 flex flex-wrap gap-3 md:mt-14">
        <Button href={INSTAGRAM} mark="out">Instagram</Button>
        <Button href={LINKEDIN} mark="out">LinkedIn</Button>
        <Button href={portfolio} mark="out">Selected works 2026</Button>
      </div>

      <div className="footer__base">
        <p>
          © 2026 Simon Hildell
          <br />
          {ROLE}
          <br />
          {LOCATION}
        </p>
        <Button mark="up" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Back to top
        </Button>
      </div>
    </div>
  </footer>
);

export default Footer;
