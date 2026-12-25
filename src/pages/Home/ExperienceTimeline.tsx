import type { FunctionalComponent } from "preact";

import { useId, useMemo, useState } from "preact/hooks";

import freelanceLogo from "@/assets/img/companies/mono/freelance.png";
import jumiaLogo from "@/assets/img/companies/mono/jumia.png";
import medulaLogo from "@/assets/img/companies/mono/medula.png";
import myoneLogo from "@/assets/img/companies/mono/myone.png";
import rocketInternetLogo from "@/assets/img/companies/mono/rocket-internet.png";
import { Image } from "@/components/Image";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Switch } from "@/components/Switch";
import { useTranslate } from "@/modules/i18n";
import { LANGUAGE_DEFAULT, useLanguage } from "@/modules/language";
import { classNames } from "@/utils/classNames";

import { SectionHeading } from "./SectionHeading";

interface Experience {
  titleKey: string;
  company?: string;
  start: string;
  end?: string;
  location?: string;
  locationKey?: string;
  descriptionKey?: string;
}

interface CompanyLogo {
  src: string;
  width: number;
  height: number;
}

interface CompanyGroup {
  name: string;
  duration: string;
  location?: string;
  logo?: CompanyLogo;
  experiences: Experience[];
}

type Translator = (key: string) => string;

const countLabel = (count: number, singularKey: string, pluralKey: string, t: Translator): string =>
  `${count} ${t(count === 1 ? singularKey : pluralKey)}`;

const calculateDuration = (
  startDate: string,
  endDate: string | undefined,
  t: Translator,
): string => {
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();

  const totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years === 0) {
    return countLabel(months, "home_page_duration_month", "home_page_duration_months", t);
  }

  const yearsLabel = countLabel(years, "home_page_duration_year", "home_page_duration_years", t);

  if (months === 0) {
    return yearsLabel;
  }

  return `${yearsLabel} ${countLabel(months, "home_page_duration_month", "home_page_duration_months", t)}`;
};

const calculateCompanyDuration = (experiences: Experience[], t: Translator): string => {
  if (experiences.length === 0) {
    return "";
  }

  const sorted = [...experiences].sort(
    (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
  );
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  return calculateDuration(first.start, last.end, t);
};

const formatDateRange = (
  start: string,
  end: string | undefined,
  duration: string,
  language: string = LANGUAGE_DEFAULT,
  t: Translator,
) => {
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : null;

  const format = (date: Date) =>
    date.toLocaleDateString(language, { month: "short", year: "numeric" });

  const startLabel = format(startDate);
  const endLabel = endDate ? format(endDate) : t("home_page_experience_present");

  return `${startLabel} – ${endLabel} · ${duration}`;
};

const getCompanyMark = (name: string): string => {
  const [base] = name.split(/\s*[-–—]\s*/);
  const words = base.trim().split(/\s+/);

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
};

const companyLogos: Record<string, CompanyLogo> = {
  "Jumia Porto Tech Center": { src: jumiaLogo, width: 173, height: 34 },
  "Rocket Internet GmbH": { src: rocketInternetLogo, width: 150, height: 33 },
  "Myone - Comunicação Multimédia": { src: myoneLogo, width: 215, height: 50 },
  "Medula - Design de Comunicação": { src: medulaLogo, width: 218, height: 56 },
  Freelance: { src: freelanceLogo, width: 211, height: 31 },
};

const myExperience: Experience[] = [
  {
    company: "Jumia Porto Tech Center",
    start: "2022-10-02",
    titleKey: "home_page_experience_jumia_principal_title",
    location: "Porto, Portugal",
    descriptionKey: "home_page_experience_jumia_principal_description",
  },
  {
    company: "Jumia Porto Tech Center",
    end: "2022-10-01",
    start: "2021-09-01",
    titleKey: "home_page_experience_jumia_manager_title",
    location: "Porto, Portugal",
    descriptionKey: "home_page_experience_jumia_manager_description",
  },
  {
    company: "Jumia Porto Tech Center",
    end: "2021-08-31",
    start: "2020-06-30",
    titleKey: "home_page_experience_jumia_lead_title",
    location: "Porto, Portugal",
    descriptionKey: "home_page_experience_jumia_lead_description",
  },
  {
    company: "Jumia Porto Tech Center",
    end: "2020-06-30",
    start: "2016-04-30",
    titleKey: "home_page_experience_jumia_senior_web_title",
    location: "Porto, Portugal",
    descriptionKey: "home_page_experience_jumia_senior_web_description",
  },
  {
    company: "Jumia Porto Tech Center",
    end: "2016-04-30",
    start: "2014-11-01",
    titleKey: "home_page_experience_jumia_senior_dev_title",
    location: "Porto, Portugal",
    descriptionKey: "home_page_experience_jumia_senior_dev_description",
  },
  {
    company: "Rocket Internet GmbH",
    end: "2014-11-30",
    start: "2012-06-01",
    titleKey: "home_page_experience_rocket_title",
    locationKey: "home_page_experience_rocket_location",
    descriptionKey: "home_page_experience_rocket_description",
  },
  {
    company: "Myone - Comunicação Multimédia",
    end: "2012-05-30",
    start: "2008-10-01",
    titleKey: "home_page_experience_myone_title",
    location: "Vila Nova de Gaia",
    descriptionKey: "home_page_experience_myone_description",
  },
  {
    company: "Medula - Design de Comunicação",
    end: "2008-09-30",
    start: "2007-09-01",
    titleKey: "home_page_experience_medula_title",
    location: "Vila Nova de Gaia",
    descriptionKey: "home_page_experience_medula_description",
  },
  {
    end: "2007-08-30",
    start: "2004-01-01",
    titleKey: "home_page_experience_freelancer_title",
    location: "Vila Nova de Gaia",
    descriptionKey: "home_page_experience_freelancer_description",
  },
];

const groupByCompany = (exps: Experience[], t: Translator): CompanyGroup[] => {
  const groups: CompanyGroup[] = [];
  let currentGroup: CompanyGroup | null = null;

  for (const exp of exps) {
    const company = exp.company ?? "Freelance";
    if (!currentGroup || currentGroup.name !== company) {
      currentGroup = {
        name: company,
        duration: "",
        logo: companyLogos[company],
        experiences: [],
      };
      groups.push(currentGroup);
    }
    currentGroup.experiences.push(exp);
  }

  for (const group of groups) {
    group.duration = calculateCompanyDuration(group.experiences, t);
    const locations = [
      ...new Set(
        group.experiences
          .map((exp) => (exp.locationKey ? t(exp.locationKey) : exp.location))
          .filter((location): location is string => Boolean(location)),
      ),
    ];
    group.location = locations.join(" · ");
  }

  return groups;
};

const DescriptionText: FunctionalComponent<{ text: string }> = ({ text }) => {
  const { t } = useTranslate();
  const id = useId();
  const isLong = text.length > 250;
  const preview = isLong
    ? `${text
        .slice(0, 250)
        .trim()
        .replace(/\s+\S*$/, "")}…`
    : text;

  if (!isLong) {
    return <p class="body-copy-strong whitespace-pre-line">{text}</p>;
  }

  return (
    <div class="group/desc">
      <input type="checkbox" id={id} class="peer sr-only" />
      <p class="body-copy-strong whitespace-pre-line peer-checked:hidden">{preview}</p>
      <p class="hidden body-copy-strong whitespace-pre-line peer-checked:block">{text}</p>
      <label for={id} class="interactive mt-4 interactive-xs">
        <span class="group-has-checked/desc:hidden">{t("show_more")}</span>
        <span class="hidden group-has-checked/desc:inline">{t("show_less")}</span>
      </label>
    </div>
  );
};

const ExperienceItem: FunctionalComponent<{
  titleKey: string;
  start: string;
  end?: string;
  descriptionKey?: string;
  compact?: boolean;
}> = ({ titleKey, start, end, descriptionKey, compact }) => {
  const { t } = useTranslate();
  const { lang } = useLanguage();

  const duration = calculateDuration(start, end, t);
  const dateRange = formatDateRange(start, end, duration, lang, t);

  const isCurrent = !end;

  return (
    <div class="relative pl-7">
      <span
        aria-hidden="true"
        class={classNames(
          "absolute top-1.5 left-0 size-2.5 rounded-full",
          isCurrent
            ? "bg-zinc-900 ring-4 ring-zinc-900/10 dark:bg-white dark:ring-white/10"
            : "border border-stone-400/80 bg-stone-50 dark:border-zinc-600 dark:bg-zinc-900",
        )}
      />
      <div class="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-4 sm:gap-y-0.5">
        <h4 class="flex flex-wrap items-center gap-2 text-sm">
          {t(titleKey)}
          {isCurrent && (
            <span class="inline-flex items-center gap-1.5 rounded-full border border-stone-300/70 bg-white/70 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-stone-600 uppercase dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
              <span aria-hidden="true" class="size-1.5 rounded-full bg-zinc-900 dark:bg-white" />
              {t("home_page_experience_current")}
            </span>
          )}
        </h4>
        <p class="shrink-0 meta-copy whitespace-nowrap tabular-nums">{dateRange}</p>
      </div>
      {!compact && descriptionKey && (
        <div class="mt-3 max-w-3xl border-t hairline pt-3">
          <DescriptionText text={t(descriptionKey)} />
        </div>
      )}
    </div>
  );
};

const CompanySection: FunctionalComponent<CompanyGroup & { compact?: boolean }> = ({
  name,
  duration,
  location,
  logo,
  experiences,
  compact,
}) => {
  const { t } = useTranslate();
  const roleSummary =
    experiences.length > 1 ? `${experiences.length} ${t("home_page_experience_roles")} · ` : "";

  return (
    <div class="grid gap-4 sm:gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-x-8 xl:grid-cols-[24rem_minmax(0,1fr)]">
      <div class="flex flex-col gap-2 lg:self-start">
        <div class="flex items-center gap-3">
          {logo ? (
            <span class="grid h-10 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-stone-300/70 bg-white/70 p-2 shadow-sm shadow-stone-900/5 dark:border-white/10 dark:bg-white/5">
              <Image
                src={logo.src}
                alt=""
                width={logo.width}
                height={logo.height}
                class="size-full object-contain dark:invert"
              />
            </span>
          ) : (
            <span
              aria-hidden="true"
              class="grid size-10 shrink-0 place-items-center rounded-xl border border-stone-300/70 bg-white/70 meta-copy font-bold tracking-wide shadow-sm shadow-stone-900/5 dark:border-white/10 dark:bg-white/5"
            >
              {getCompanyMark(name)}
            </span>
          )}
          <h3 class="text-base leading-snug">{name}</h3>
        </div>
        <div class="meta-copy">
          <p>
            {roleSummary}
            {duration}
          </p>
          {location && <p class="mt-0.5">{location}</p>}
        </div>
      </div>

      <ol class="relative">
        {experiences.map((exp, index) => (
          <li
            key={exp.titleKey}
            class={compact ? "relative pb-3 last:pb-0 sm:pb-4" : "relative pb-6 last:pb-0 sm:pb-7"}
          >
            <span
              aria-hidden="true"
              class={classNames(
                "pointer-events-none absolute top-[11px] left-[5px] w-px bg-stone-300/80 dark:bg-white/10",
                index < experiences.length - 1 ? "-bottom-[11px]" : "bottom-0",
              )}
            />
            <ExperienceItem {...exp} compact={compact} />
          </li>
        ))}
      </ol>
    </div>
  );
};

export const ExperienceTimeline: FunctionalComponent = () => {
  const { t } = useTranslate();
  const [compactTimeline, setCompactTimeline] = useState(true);
  const companyGroups = useMemo(() => groupByCompany(myExperience, t), [t]);

  return (
    <section
      id="experience"
      class="home-section border-t hairline bg-stone-200/35 py-12 content-auto sm:py-20 dark:bg-zinc-900/15"
    >
      <div class="section-shell">
        <div class="mb-6 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
          <SectionHeading
            title={t("home_page_professional_experience")}
            summary={t("home_page_experience_summary")}
          />
          <ScrollReveal as="div" direction="up" class="shrink-0">
            <Switch
              checked={compactTimeline}
              onChange={setCompactTimeline}
              label={t("sidedrawer_compact_timeline")}
              labelVisible
            />
          </ScrollReveal>
        </div>

        <div class="divide-y divide-hairline">
          {companyGroups.map((group) => (
            <ScrollReveal key={group.name} class="py-6 first:pt-0 last:pb-0 sm:py-8">
              <CompanySection {...group} compact={compactTimeline} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
