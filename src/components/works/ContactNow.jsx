import { PhoneFill } from "@rsuite/icons";
import { Button } from "rsuite";
import NavLink from "../Navigation/NavLink";
import { localeItems } from "@/config/localeConfig";
import useLocale from "@/hooks/useLocale";

function ContactNow() {
  const { t: tOurwork } = useLocale(localeItems.ourWork);

  return (
    <div className="text-center contact-now">
      <h4 className="common-text-red">{tOurwork("let_work_together")}</h4>
      <h3 className="common-text-blue">
      {tOurwork("listen_to_you")}
      </h3>
      <Button href="/contact" as={NavLink} className="my-4" appearance="ghost">
        {tOurwork("contact_us")}{" "}
      </Button>
      <p className="phone-info">
        {tOurwork("call_us")} <PhoneFill className="mx-2" />
        <span>(+84) 38 981 4400</span>
      </p>
    </div>
  );
}

export default ContactNow;
