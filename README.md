# Студия массажа «Корсет»

Мобильный лендинг студии массажа тела и лица в Санкт-Петербурге. Главный сценарий — помочь посетителю сформировать понятный запрос и начать разговор со специалистом.

## Prerequisites

- Node.js `>=22.13.0`

## Запуск локально

```bash
npm install
npm run dev
npm run build
```

Проект работает на vinext и не требует backend для основного сценария: ответы квиза хранятся только в текущей сессии браузера, а персональные поля не сохраняются в storage.

## Что внутри

- mobile-first лендинг с адаптивностью от 320 px;
- 7-шаговый квиз с сохранением выбора между шагами;
- формирование персонального сообщения через `encodeURIComponent`;
- ссылки на Яндекс Карты, 2ГИС, социальные сети и публичный прайс;
- адаптивный виджет Яндекс Карт по адресу студии;
- FAQ, политика конфиденциальности, schema.org и базовые SEO/OG-метаданные;
- события клиентского сценария отправляются в `window.dataLayer` (если он подключён) и в `corset:analytics`.

## Рабочие допущения

В публичную демоверсию добавлен созданный визуальный материал, чтобы страница была полноценно оформлена. Перед коммерческим запуском его следует заменить на одобренную владельцем фотографию студии или процесса. Вымышленные отзывы и неподтверждённые цены не используются. Режим работы обозначен как ориентировочный. Telegram не добавлен: актуальный адрес канала не подтверждён карточкой 2ГИС.

После подтверждения владельцем фото, прайса и графика их можно добавить без изменения структуры квиза и основных сценариев.

## Ссылки

- Production Site: https://corset-massage-spb.sharikov715025.chatgpt.site
- GitHub Pages: https://ya-yura.github.io/corset-massage-spb/
- Репозиторий: https://github.com/ya-yura/corset-massage-spb
- Яндекс Карты: https://yandex.ru/maps/org/korset/114489144047/
- 2ГИС: https://2gis.ru/spb/firm/70000001114232317

## Included Shape

- edit site code under `app/`
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

Signed-in visitors receive both `oai-authenticated-user-id` and `oai-authenticated-user-email`. Private Sites require every visitor to sign in; public Sites may also have anonymous visitors, for whom neither header is present.

The user ID is stable for the same user on the same Site and different across Sites. Email and name are intended for display or contact purposes.

SIWC-authenticated workspace sites may also receive
`oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty
`name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by
`oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const userId = requestHeaders.get("oai-authenticated-user-id");
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs
optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send
  anonymous visitors through Sign in with ChatGPT.
- Use `chatGPTSignInPath(returnTo)` and `chatGPTSignOutPath(returnTo)` for
  browser links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in
  or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because
  they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the
OAuth cookies, and identity header injection. Do not implement app routes for
those reserved paths. Routes that do not import and call the helper remain
anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the
Sites hosting platform's access policy controls for workspace-wide restrictions,
or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write
actions tied to the current ChatGPT user. Leave public content anonymous.

## Useful Commands

- `npm run dev`: start local development
- `npm run build`: verify the vinext build output
- `npm test`: собрать проект и проверить ключевую разметку страницы
- `npm run db:generate`: generate Drizzle migrations after schema changes

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
