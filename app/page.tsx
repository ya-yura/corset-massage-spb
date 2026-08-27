"use client";

import { useEffect, useMemo, useState } from "react";

type AnswerKey = "goal" | "zone" | "format" | "visit" | "intensity";
type Answers = Record<AnswerKey, string> & {
  notes: string;
  name: string;
  contactTime: string;
  comment: string;
};

const whatsappBase = "https://wa.me/79119241166?text=";
const phoneHref = "tel:+79119241166";
const routeHref =
  "https://yandex.ru/maps/?ll=30.333781%2C59.978575&mode=routes&rtext=~59.978575%2C30.333781&rtt=auto";

const initialAnswers: Answers = {
  goal: "",
  zone: "",
  format: "",
  visit: "",
  intensity: "",
  notes: "",
  name: "",
  contactTime: "",
  comment: "",
};

const taskCards = [
  ["01", "Расслабиться", "мягко переключиться после насыщенного дня", "Расслабление"],
  ["02", "Спина", "разобраться с ощущением напряжения в спине", "Массаж спины"],
  ["03", "Шея и плечи", "обсудить зону, которая просит внимания", "Массаж шеи и плеч"],
  ["04", "После нагрузки", "подобрать формат для восстановления", "Восстановление"],
  ["05", "Всё тело", "выбрать общий формат без сложного поиска", "Хочу, чтобы специалист помог выбрать"],
  ["06", "Массаж лица", "узнать о подходящем уходе для лица", "Массаж лица"],
  ["07", "Ощущение отёчности", "обсудить лимфодренажное направление", "Уменьшение ощущения отёчности"],
  ["08", "Коррекция фигуры", "собрать программу под задачу и зоны", "Коррекция фигуры"],
  ["09", "Разовый визит", "начать с одной процедуры", "Хочу, чтобы специалист помог выбрать"],
  ["10", "Курс", "обсудить последовательный формат", "Хочу, чтобы специалист помог выбрать"],
  ["11", "Не знаю", "передать выбор специалисту", "Хочу, чтобы специалист помог выбрать"],
];

const questions: { key: AnswerKey; eyebrow: string; title: string; options: string[] }[] = [
  {
    key: "goal",
    eyebrow: "01 / 07 · Цель",
    title: "Что хочется получить от визита?",
    options: [
      "Расслабление",
      "Работа с напряжением",
      "Восстановление",
      "Массаж спины",
      "Массаж шеи и плеч",
      "Массаж лица",
      "Коррекция фигуры",
      "Уменьшение ощущения отёчности",
      "Хочу, чтобы специалист помог выбрать",
    ],
  },
  {
    key: "zone",
    eyebrow: "02 / 07 · Зона",
    title: "Какая зона важнее всего?",
    options: ["Спина", "Шея и плечи", "Ноги", "Живот и бока", "Лицо", "Всё тело", "Другая зона", "Пока не знаю"],
  },
  {
    key: "format",
    eyebrow: "03 / 07 · Формат",
    title: "Какой формат рассматриваете?",
    options: [
      "Общий массаж",
      "Массаж отдельной зоны",
      "Расслабляющий массаж",
      "Оздоровительный массаж",
      "Лимфодренажный массаж",
      "Антицеллюлитный массаж",
      "Массаж лица",
      "Аппаратная программа",
      "Пока не знаю",
    ],
  },
  {
    key: "visit",
    eyebrow: "04 / 07 · Формат визита",
    title: "Один визит или курс?",
    options: ["Хочу начать с одного визита", "Хочу подобрать курс", "Пока не знаю", "Хочу сначала обсудить с мастером"],
  },
  {
    key: "intensity",
    eyebrow: "05 / 07 · Интенсивность",
    title: "Какая интенсивность вам ближе?",
    options: ["Мягкая", "Средняя", "Более интенсивная", "Не знаю, нужна рекомендация"],
  },
];

const services = [
  { index: "01", title: "Общий массаж", label: "для всего тела", copy: "Обсудим самочувствие, зоны внимания и желаемую интенсивность." },
  { index: "02", title: "Шея и плечи", label: "для локального внимания", copy: "Расскажите, где ощущается напряжение и какой формат прикосновения комфортен." },
  { index: "03", title: "Расслабляющий", label: "для паузы и восстановления", copy: "Подберём мягкий сценарий под состояние, ритм и чувствительность." },
  { index: "04", title: "Лимфодренажный", label: "для обсуждения ощущения отёчности", copy: "Специалист уточнит особенности и расскажет, какие варианты доступны." },
  { index: "05", title: "Коррекция фигуры", label: "для работы с зонами", copy: "Соберём вводные по зонам, предпочтениям и разовому или курсовому формату." },
  { index: "06", title: "Аппаратные программы", label: "для знакомства с направлением", copy: "Уточним, какие процедуры есть сейчас и какой формат вам подходит." },
];

const faqs = [
  ["Как понять, какой массаж мне подходит?", "Ответьте на несколько вопросов — специалист увидит контекст и поможет обсудить подходящий формат."],
  ["Можно ли начать с одного визита?", "Да. В квизе можно выбрать разовый визит и отправить запрос на подбор."],
  ["Можно ли подобрать курс?", "Да, расскажите о задаче и важных зонах — количество и формат процедур обсудите со специалистом."],
  ["Чем отличаются ручные и аппаратные программы?", "Это разные форматы воздействия и ощущений. Специалист расскажет о доступных вариантах перед записью."],
  ["Можно ли заранее описать ограничения?", "Да. Для этого есть отдельное поле в квизе. Информацию лучше сообщить до визита."],
  ["Нужно ли знать точное название процедуры?", "Нет. Можно выбрать «помогите выбрать» и описать задачу своими словами."],
  ["Как выбрать интенсивность?", "Выберите ощущение, которое кажется ближе, или попросите рекомендацию в переписке."],
  ["Можно ли записаться через WhatsApp?", "Да, кнопка сформирует сообщение с вашими ответами и откроет чат с «Корсетом»."],
  ["Можно ли попросить рекомендацию специалиста?", "Да, это один из сценариев квиза — не обязательно выбирать услугу самостоятельно."],
  ["Заменяет ли квиз консультацию мастера?", "Нет. Квиз помогает собрать вводные, а окончательный формат обсуждается в живом общении."],
];

function track(name: string, data?: Record<string, string>) {
  if (typeof window === "undefined") return;
  const event = { event: name, ...data };
  const dataLayer = (window as Window & { dataLayer?: unknown[] }).dataLayer;
  if (Array.isArray(dataLayer)) dataLayer.push(event);
  window.dispatchEvent(new CustomEvent("corset:analytics", { detail: event }));
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function Home() {
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    track("view_hero");
    try {
      const saved = sessionStorage.getItem("corset-quiz");
      if (saved) setAnswers((current) => ({ ...current, ...JSON.parse(saved) }));
    } catch {
      // Private browsing may disable sessionStorage; in-memory state still works.
    }
  }, []);

  useEffect(() => {
    try {
      const { goal, zone, format, visit, intensity } = answers;
      sessionStorage.setItem("corset-quiz", JSON.stringify({ goal, zone, format, visit, intensity }));
    } catch {
      // The quiz remains fully usable without storage.
    }
  }, [answers]);

  const updateAnswer = (key: keyof Answers, value: string) => setAnswers((current) => ({ ...current, [key]: value }));

  const openQuiz = (preset?: string) => {
    setQuizStarted(true);
    setQuizComplete(false);
    if (preset) updateAnswer("goal", preset);
    setQuizStep(0);
    track("quiz_start", preset ? { preset } : undefined);
    requestAnimationFrame(() => scrollToId("quiz"));
  };

  const nextStep = () => {
    const question = questions[quizStep];
    if (!answers[question.key]) return;
    track("quiz_step_complete", { step: String(quizStep + 1), answer: answers[question.key] });
    setQuizStep((step) => step + 1);
  };

  const goBack = () => setQuizStep((step) => Math.max(0, step - 1));

  const message = useMemo(
    () => `Здравствуйте! Хочу подобрать массаж в студии «Корсет».\n\nМоя цель: ${answers.goal || "помогите определить"}\nЗона: ${answers.zone || "пока не знаю"}\nПредпочтительный формат: ${answers.format || "помогите выбрать"}\nИнтенсивность: ${answers.intensity || "нужна рекомендация"}\nРазовый визит или курс: ${answers.visit || "пока не знаю"}\nВажные особенности: ${answers.notes || "не указаны"}\nИмя: ${answers.name || "не указано"}\nУдобное время для связи: ${answers.contactTime || "не указано"}\n${answers.comment ? `Комментарий: ${answers.comment}\n` : ""}\nПомогите, пожалуйста, выбрать подходящую программу`,
    [answers],
  );

  const whatsappUrl = `${whatsappBase}${encodeURIComponent(message)}`;

  const submitContact = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!answers.name || !answers.contactTime) return;
    setQuizComplete(true);
    track("quiz_complete");
    track("request_generated");
  };

  const openWhatsApp = (source: string) => {
    track("whatsapp_click", { source });
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <main className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" onClick={() => track("brand_click")} aria-label="Корсет — в начало">
          <span className="brand-mark" aria-hidden="true">К</span>
          <span><b>Корсет</b><small>студия массажа</small></span>
        </a>
        <nav className={menuOpen ? "nav-links is-open" : "nav-links"} aria-label="Основная навигация">
          <a href="#selection" onClick={() => setMenuOpen(false)}>Подбор</a>
          <a href="#services" onClick={() => setMenuOpen(false)}>Направления</a>
          <a href="#contacts" onClick={() => setMenuOpen(false)}>Контакты</a>
        </nav>
        <a className="header-phone" href={phoneHref} onClick={() => track("phone_click", { source: "header" })}>+7 911 924-11-66</a>
        <button className="menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Открыть меню">☰</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="kicker"><span className="kicker-dot" /> Санкт-Петербург · Лесная</p>
          <h1>Подберём массаж<br /><em>под вашу задачу</em></h1>
          <p className="hero-lead">Расскажите, что хотите улучшить или почувствовать, — специалист «Корсета» поможет выбрать подходящий формат лично.</p>
          <div className="hero-actions">
            <button className="button button-primary" type="button" onClick={() => { track("hero_cta_click"); openQuiz(); }}>Подобрать программу <span>↗</span></button>
            <a className="button button-quiet" href={whatsappBase} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_click", { source: "hero" })}>Написать в WhatsApp</a>
          </div>
          <p className="hero-note">Ежедневно · ориентировочно 10:00–21:00 <span>·</span> по предварительной записи</p>
        </div>
        <div className="hero-art" aria-label="Абстрактная графика студии" role="img">
          <div className="art-ring ring-one" /><div className="art-ring ring-two" /><div className="art-orb"><span>BODY<br />&amp; FACE</span></div><div className="art-label label-top">01 / CARE</div><div className="art-label label-bottom">SOFT<br />ATTENTION</div><div className="art-line" />
        </div>
        <div className="hero-stamp"><span>body</span><strong>&amp;</strong><span>face</span></div>
      </section>

      <section className="section selection" id="selection"><div className="section-heading split-heading"><div><p className="eyebrow">С чего начать</p><h2>Выберите, что<br /><em>сейчас важно</em></h2></div><p>Не нужно разбираться в названиях процедур. Выберите близкую задачу — и мы соберём из неё понятный запрос специалисту.</p></div><div className="task-grid">{taskCards.map(([number, title, copy, preset]) => <button className="task-card" type="button" key={number} onClick={() => openQuiz(preset)}><span className="card-number">{number}</span><span className="task-title">{title}</span><span className="task-copy">{copy}</span><span className="card-arrow">↗</span></button>)}</div></section>

      <section className="quiz-section" id="quiz"><div className="section quiz-intro"><div><p className="eyebrow light">Ваш маршрут</p><h2>Короткий путь<br /><em>к подходящему формату</em></h2></div><p>Ответы сохраняются, пока вы проходите шаги. В конце сформируется готовое сообщение для WhatsApp — специалисту будет проще понять ваш запрос.</p></div><div className="quiz-card">{!quizStarted ? <div className="quiz-start"><span className="quiz-orbit" aria-hidden="true">◎</span><p className="eyebrow">7 вопросов · около 2 минут</p><h3>Соберём<br /><em>ваши вводные</em></h3><p>Цель, зона, желаемый формат, интенсивность и то, что важно учесть до визита.</p><button className="button button-primary" type="button" onClick={() => openQuiz()}>Начать подбор <span>→</span></button></div> : quizComplete ? <div className="quiz-start success-state"><span className="success-mark">✓</span><p className="eyebrow">Запрос готов</p><h3>Осталось<br /><em>отправить его</em></h3><p>Проверьте текст сообщения и откройте WhatsApp. Специалист уточнит детали и поможет выбрать вариант.</p><div className="message-preview">{message}</div><button className="button button-primary" type="button" onClick={() => openWhatsApp("quiz_result")}>Отправить запрос в WhatsApp <span>↗</span></button><button className="text-button" type="button" onClick={() => { setQuizComplete(false); setQuizStep(5); }}>Изменить ответы</button></div> : quizStep < questions.length ? <div className="quiz-form-panel"><div className="progress-row"><span>{questions[quizStep].eyebrow}</span><span>{Math.round(((quizStep + 1) / 7) * 100)}%</span></div><div className="progress-track"><span style={{ width: `${((quizStep + 1) / 7) * 100}%` }} /></div><h3>{questions[quizStep].title}</h3><div className="option-grid">{questions[quizStep].options.map((option) => <button key={option} type="button" className={answers[questions[quizStep].key] === option ? "option is-selected" : "option"} onClick={() => { updateAnswer(questions[quizStep].key, option); track("quiz_answer_select", { step: String(quizStep + 1), answer: option }); }}>{option}<span>{answers[questions[quizStep].key] === option ? "✓" : ""}</span></button>)}</div><div className="quiz-nav">{quizStep > 0 ? <button className="text-button" type="button" onClick={goBack}>← Назад</button> : <span />}{answers[questions[quizStep].key] ? <button className="button button-primary small" type="button" onClick={nextStep}>{quizStep === questions.length - 1 ? "Далее" : "Следующий шаг"} <span>→</span></button> : <span className="hint">Выберите вариант</span>}</div></div> : <form className="quiz-form-panel" onSubmit={submitContact}><div className="progress-row"><span>06–07 / 07 · Контакт</span><span>100%</span></div><div className="progress-track"><span style={{ width: "100%" }} /></div><h3>Что важно<br /><em>учесть заранее?</em></h3><label className="field-label">Ограничения, чувствительность, прошлые травмы, беременность или другие важные детали<textarea value={answers.notes} onChange={(event) => updateAnswer("notes", event.target.value)} placeholder="Например: предпочитаю мягкое воздействие…" rows={3} /></label><p className="field-note">Специалист уточнит информацию в переписке. Квиз только помогает заранее собрать вводные.</p><div className="contact-divider"><span>07 / 07 · как с вами связаться</span></div><div className="field-row"><label className="field-label">Имя<input value={answers.name} onChange={(event) => updateAnswer("name", event.target.value)} placeholder="Как к вам обращаться?" required /></label><label className="field-label">Удобное время<input value={answers.contactTime} onChange={(event) => updateAnswer("contactTime", event.target.value)} placeholder="Например, после 18:00" required /></label></div><label className="field-label">Комментарий <span className="optional">необязательно</span><input value={answers.comment} onChange={(event) => updateAnswer("comment", event.target.value)} placeholder="Что ещё стоит знать?" /></label><label className="consent"><input type="checkbox" required /><span>Соглашаюсь на обработку персональных данных для ответа на запрос.</span></label><div className="quiz-nav"><button className="text-button" type="button" onClick={goBack}>← Назад</button><button className="button button-primary small" type="submit">Сформировать запрос <span>→</span></button></div></form>}</div></section>

      <section className="section services" id="services"><div className="section-heading split-heading"><div><p className="eyebrow">Направления</p><h2>Не услуга<br /><em>под задачу</em></h2></div><p>В «Корсете» есть форматы для тела и лица: от общего и расслабляющего массажа до аппаратных программ. Окончательный вариант выбирается вместе со специалистом.</p></div><div className="service-grid">{services.map((service) => <article className="service-card" key={service.index}><span className="card-number">{service.index}</span><p className="service-label">{service.label}</p><h3>{service.title}</h3><p>{service.copy}</p><button type="button" className="service-link" onClick={() => openWhatsApp(`service_${service.index}`)}>Уточнить в WhatsApp <span>↗</span></button></article>)}</div><div className="price-note"><span className="price-note-icon">₽</span><p><strong>Актуальную стоимость и длительность</strong> уточним в переписке — прайс перед публикацией требует подтверждения студии.</p><a href="https://zoon.ru/spb/beauty/studiya_massazha_korset/price/" target="_blank" rel="noreferrer">Открыть публичный прайс ↗</a></div></section>

      <section className="course-section"><div className="section course-inner"><div className="course-mark">03<br /><span>course</span></div><div><p className="eyebrow light">Если нужен не разовый визит</p><h2>Соберём<br /><em>курс под задачу</em></h2><p className="course-copy">Расскажите, какую задачу хотите решить и какие зоны важны. Специалист поможет обсудить подходящий формат и количество процедур.</p><button className="button button-outline" type="button" onClick={() => openWhatsApp("course")}>Обсудить курс <span>↗</span></button></div></div></section>

      <section className="section trust-process"><div className="trust-panel"><p className="eyebrow">О студии</p><h2>Место, где<br /><em>можно выдохнуть</em></h2><p>«Корсет» — студия массажа тела и лица в Санкт-Петербурге. Живое общение и внимательный подбор формата — часть каждого визита.</p><div className="trust-facts"><div><strong>5,0</strong><span>рейтинг на<br />Яндекс Картах</span></div><div><strong>Лесная</strong><span>рядом с метро<br />и жилым кварталом</span></div><div><strong>Ежедневно</strong><span>ориентировочно<br />10:00–21:00</span></div></div><a className="underlined-link" href="https://yandex.ru/maps/org/korset/114489144047/" target="_blank" rel="noreferrer">Проверить карточку на Яндекс Картах ↗</a></div><div className="process-panel"><p className="eyebrow">Как всё происходит</p><h2>От задачи<br /><em>к визиту</em></h2><ol className="process-list">{["Вы выбираете цель", "Указываете зону, формат и интенсивность", "Сообщаете важные особенности", "Выбираете разовый визит или курс", "Запрос отправляется в WhatsApp", "Специалист уточняет детали и предлагает вариант", "Время визита подтверждается в переписке"].map((item, index) => <li key={item}><span>0{index + 1}</span>{item}</li>)}</ol><p className="process-note">Страница помогает начать разговор, но не заменяет живое общение с мастером.</p></div></section>

      <section className="section contacts" id="contacts"><div className="section-heading split-heading"><div><p className="eyebrow">Контакты</p><h2>Будем<br /><em>на связи</em></h2></div><p>Перед визитом рекомендуем подтвердить свободное время и актуальность выбранной программы в WhatsApp.</p></div><div className="contact-layout"><div className="address-card"><div className="address-top"><span className="pin">⌖</span><p>Санкт-Петербург<br /><strong>улица Александра Матросова, 8к1</strong></p></div><div className="location-hint"><span>Ориентир</span><b>вход с улицы, между<br />«Азбукой вкуса» и Uppetit</b></div><div className="contact-lines"><a href={phoneHref} onClick={() => track("phone_click", { source: "contacts" })}>+7 911 924-11-66</a><span>ежедневно · ориентировочно 10:00–21:00</span><span>метро Лесная</span></div><div className="contact-actions"><a className="button button-primary" href={routeHref} target="_blank" rel="noreferrer" onClick={() => track("route_click")}>Построить маршрут <span>↗</span></a><a className="button button-quiet" href={whatsappBase} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_click", { source: "contacts" })}>Написать нам</a></div><div className="social-links"><a href="https://www.instagram.com/corset_studio_/" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://2gis.ru/spb/firm/70000001114232317" target="_blank" rel="noreferrer">2ГИС ↗</a></div></div><div className="map-wrap"><iframe title="Студия массажа Корсет на карте" src="https://yandex.ru/map-widget/v1/?ll=30.333781%2C59.978575&z=17&pt=30.333781%2C59.978575%2Cpm2rdm" loading="lazy" allowFullScreen /><a className="map-caption" href={routeHref} target="_blank" rel="noreferrer">Лесная · 1,1 км <span>↗</span></a></div></div></section>

      <section className="section faq"><div className="section-heading split-heading"><div><p className="eyebrow">FAQ</p><h2>Что важно<br /><em>знать заранее</em></h2></div><p>Если не нашли ответ, напишите в WhatsApp — специалист поможет сориентироваться по вашему запросу.</p></div><div className="faq-list">{faqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary><span>{question}</span><b>+</b></summary><p>{answer}</p></details>)}</div></section>

      <footer className="footer"><div className="footer-top"><a className="brand" href="#top"><span className="brand-mark" aria-hidden="true">К</span><span><b>Корсет</b><small>студия массажа</small></span></a><a className="footer-cta" href={whatsappBase} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_click", { source: "footer" })}>Начать диалог в WhatsApp <span>↗</span></a></div><div className="footer-bottom"><span>© «Корсет», Санкт-Петербург</span><a href="#privacy">Политика конфиденциальности</a><span>Тело · лицо · внимание к себе</span></div><div className="privacy-copy" id="privacy"><b>Согласие и конфиденциальность</b><p>Отправляя запрос через WhatsApp, вы соглашаетесь на обработку предоставленных данных для связи по вашему обращению. Квиз не ставит диагноз, не назначает процедуру и не заменяет консультацию мастера.</p></div></footer>
      <a className="mobile-wa" href={whatsappBase} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_click", { source: "mobile_sticky" })}><span>◌</span> Написать в WhatsApp <b>↗</b></a>
    </main>
  );
}
