import { type FunctionalComponent } from "preact";
import { useEffect } from "preact/hooks";

import mailIcon from "@/assets/icons/mail.svg";
import { Button } from "@/components/Button";
import { Form } from "@/components/Form";
import { FormInput } from "@/components/Form/Input";
import { FormTextarea } from "@/components/Form/Textarea";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { PageHeading } from "@/components/PageHeading";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SocialLinks } from "@/components/SocialLinks";
import { Spinner } from "@/components/Spinner";
import { contactEmail } from "@/config/global/constants";
import { useTranslate } from "@/modules/i18n";
import { trackLinkClick } from "@/modules/tracking/ga4";

import { ContactIllustration } from "./ContactIllustration";
import { useContactForm } from "./useContactForm";

const ContactPage: FunctionalComponent = () => {
  const { t } = useTranslate();

  const {
    submit,
    initialValues,
    validationRules,
    errorMessages,
    submittedName,
    recaptchaError,
    submitError,
    isSubmitting,
    resetTrigger,
  } = useContactForm();

  const formErrors = [
    { id: "recaptcha", message: recaptchaError },
    { id: "submit", message: submitError },
  ].filter((error): error is { id: string; message: string } => Boolean(error.message));

  const topicsItems = [
    t("contact_page_topics_architecture"),
    t("contact_page_topics_craft"),
    t("contact_page_topics_ai"),
  ];

  const [emailUser, emailDomain] = contactEmail.split("@");

  const faqItems = [
    { question: t("contact_page_faq_work_title"), answer: t("contact_page_faq_work_body") },
    { question: t("contact_page_faq_after_title"), answer: t("contact_page_faq_after_body") },
    { question: t("contact_page_faq_email_title"), answer: t("contact_page_faq_email_body") },
    { question: t("contact_page_faq_location_title"), answer: t("contact_page_faq_location_body") },
  ];

  useEffect(() => {
    document.body.classList.add("show-recaptcha");
    return () => document.body.classList.remove("show-recaptcha");
  }, []);

  return (
    <section class="page-shell">
      <div class="grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
        <div class="min-w-0">
          <PageHeading
            class="max-w-2xl"
            title={t("contact_page_title")}
            subtitle={t("contact_page_subtitle")}
          />
          <ScrollReveal as="p" class="mt-6 max-w-xl body-copy">
            {t("contact_page_intro")}
          </ScrollReveal>
        </div>
        <ScrollReveal direction="down" class="hidden md:block">
          <ContactIllustration />
        </ScrollReveal>
      </div>

      <div class="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
        {/* Keep the form first on mobile and in reading/tab order; the info card is secondary. */}
        <ScrollReveal direction="up" class="min-w-0">
          <div class="surface-panel p-6 sm:p-8">
            <h2 class="text-xl font-bold sm:text-2xl">{t("contact_page_contact_form_title")}</h2>
            <p class="mt-2 body-copy">{t("contact_page_form_description")}</p>

            <Form
              class="mt-6 space-y-4"
              onSubmit={submit}
              initialValues={initialValues}
              validationRules={validationRules}
              errorMessages={errorMessages}
              resetTrigger={resetTrigger}
            >
              <div class="grid gap-4 sm:grid-cols-2">
                <FormInput
                  label={t("contact_page_contact_form_first_name_label")}
                  type="text"
                  name="firstName"
                  id="firstName"
                  autoComplete="given-name"
                  class="mt-0"
                />

                <FormInput
                  label={t("contact_page_contact_form_last_name_label")}
                  type="text"
                  name="lastName"
                  id="lastName"
                  autoComplete="family-name"
                  class="mt-0"
                />
              </div>

              <FormInput
                label={t("contact_page_contact_form_email_label")}
                type="email"
                name="email"
                id="email"
                autoComplete="email"
              />

              <FormTextarea
                label={t("contact_page_contact_form_message_label")}
                name="message"
                id="message"
                autoComplete="off"
              />

              <FormInput
                label={t("contact_page_contact_form_company_label")}
                type="text"
                name="company"
                id="company"
                autoComplete="off"
                class="hidden"
              />

              {formErrors.map((error) => (
                <p key={error.id} class="form-error-message" role="alert">
                  {error.message}
                </p>
              ))}

              <Button
                type="submit"
                class="button-primary mt-2 w-full gap-2 disabled:pointer-events-none disabled:opacity-60"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Spinner /> : <Icon src={mailIcon} ariaHidden />}

                {isSubmitting
                  ? t("contact_page_contact_form_submitting")
                  : t("contact_page_contact_form_submit_CTA")}
              </Button>

              {submittedName && (
                <p class="surface-card p-4 body-copy-strong" role="alert">
                  {t("contact_page_contact_form_success_msg", {
                    name: submittedName,
                  })}
                </p>
              )}
            </Form>
          </div>
        </ScrollReveal>

        <ScrollReveal direction="up" class="min-w-0">
          <aside class="surface-card p-6 sm:p-7">
            <h2 class="eyebrow">{t("contact_page_contact_email_title")}</h2>
            <p class="mt-3 text-lg strong-copy tracking-tight break-words">
              {emailDomain ? (
                <>
                  {emailUser}@<wbr />
                  {emailDomain}
                </>
              ) : (
                contactEmail
              )}
            </p>
            <p class="mt-2 body-copy">{t("contact_page_email_description")}</p>
            <Link
              href={`mailto:${contactEmail}`}
              class="interactive interactive-icon mt-5 interactive-md"
              onClick={() => trackLinkClick("Contact", "E-mail Me")}
            >
              <Icon src={mailIcon} ariaHidden />
              {t("contact_page_email_button_label")}
            </Link>

            <div class="mt-7 border-t hairline pt-6">
              <h2 class="eyebrow">{t("contact_page_social_title")}</h2>
              <div class="mt-3 -ml-3 flex items-center gap-1">
                <SocialLinks />
              </div>
              <p class="mt-4 meta-copy">{t("contact_page_location")}</p>
            </div>

            <div class="mt-7 border-t hairline pt-6">
              <h2 class="eyebrow">{t("contact_page_topics_title")}</h2>
              <ul class="mt-4 space-y-3">
                {topicsItems.map((item) => (
                  <li key={item} class="flex gap-2.5 body-copy">
                    <span
                      aria-hidden="true"
                      class="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-stone-400 dark:bg-zinc-500"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </ScrollReveal>
      </div>

      <ScrollReveal class="mt-16 border-t hairline pt-10 lg:mt-20 lg:pt-12">
        <div class="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
          <div>
            <h2 class="eyebrow">{t("contact_page_faq_title")}</h2>
            <p class="mt-3 max-w-xs body-copy">{t("contact_page_faq_summary")}</p>
          </div>
          <dl class="divide-y divide-hairline">
            {faqItems.map(({ question, answer }) => (
              <div key={question} class="py-5 first:pt-0 last:pb-0">
                <dt class="text-sm strong-copy">{question}</dt>
                <dd class="mt-2 max-w-2xl body-copy">{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </ScrollReveal>
    </section>
  );
};

export default ContactPage;
