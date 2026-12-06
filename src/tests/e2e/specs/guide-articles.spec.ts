import { faker } from "@faker-js/faker";
import { expect, test } from "@playwright/test";
import type { Locator, Page, Response } from "@playwright/test";

import { FetchError, fetchMutation, uploadFile } from "@/features/backend/node";
import type {
  MessageResponse,
  ModifyResourceResponse,
} from "@/features/backend/types";
import { Resource, getResourceMetadata } from "@/features/resources/node";
import type {
  ResourceDataType,
  ResourceFormValues,
} from "@/features/resources/types";
import { MOCK_IMAGE_FILE, MOCK_IMAGE_KEY } from "@/tests/shared";
import type { NonNullableValues } from "@/types/helpers";
import { sanitizeId } from "@/utils";

import { deleteAccessToken } from "../api/delete-access-token";
import { generateAccessToken } from "../api/generate-access-token";
import { MOCK_IMAGE_PATH } from "../constants";
import { expectArfSuccess } from "../utils/expect-arf-success";
import { returnFromArf } from "../utils/return-from-arf";

const resource = Resource.GuideArticles;
type ResourceType = typeof resource;

type PartialNonNullableFormValues = Partial<
  NonNullableValues<ResourceFormValues<ResourceType>>
>;

let accessTokenOverride: string;
let refreshToken: string;
type MockGuideArticle = Awaited<ReturnType<typeof generateTestArticle>>;

type CreateArticleResponse = ModifyResourceResponse<
  ResourceType,
  MockGuideArticle
>;

/** Gets the 'delete article' button on the current page or within the given locator. */
const getDeleteButton = (page: Page | Locator) =>
  page.getByRole("button", { name: /usuń artykuł/i });

/** Gets the 'edit article' link on the current page or within the given locator. */
const getEditButton = (page: Page | Locator) =>
  page.getByRole("link", { name: /edytuj artykuł/i });

const generateTestArticle = (
  propertyOverrides: PartialNonNullableFormValues = {},
) =>
  ({
    title: faker.lorem.sentence(),
    description: faker.lorem.paragraphs(2),
    shortDesc: faker.lorem.sentences(3),
    imageKey: MOCK_IMAGE_KEY,
    ...propertyOverrides,
  }) satisfies ResourceFormValues<ResourceType>;

async function uploadTestImage() {
  const createdImage = await uploadFile({
    file: MOCK_IMAGE_FILE,
    extension: "svg",
    accessTokenOverride,
  });
  return createdImage;
}

async function createTestArticle(
  propertyOverrides: PartialNonNullableFormValues = {},
) {
  const testImage = await uploadTestImage();

  const body = generateTestArticle({
    imageKey: testImage.uuid,
    ...propertyOverrides,
  });
  const response = await fetchMutation<ModifyResourceResponse<ResourceType>>(
    "/",
    {
      resource,
      body,
      accessTokenOverride,
    },
  );
  return response.data as typeof response.data & typeof body;
}

/** Deletes the guide article with the given id from the backend.
 * @param article The guide article to delete.
 * @param strict Causes an error to be raised if the request returns a non-200 response. Defaults to false.
 */
async function deleteTestArticle(
  article: CreateArticleResponse["data"],
  strict = false,
) {
  try {
    await fetchMutation<MessageResponse>(sanitizeId(article.id), {
      resource,
      method: "DELETE",
      accessTokenOverride,
    });
    // TODO: add this when the backend supports deleting files
    // await fetchMutation<MessageResponse>(`files/${article.imageKey}`, {
    //   method: "DELETE",
    //   accessTokenOverride,
    // });
  } catch (error) {
    if (!(error instanceof FetchError)) {
      throw error;
    }
    if (error.responseStatus !== 404) {
      throw error;
    }
    if (error.errorReport?.error.code !== "E_ROW_NOT_FOUND") {
      throw error;
    }
    if (strict) {
      throw error;
    }
  }
}

async function navigateToArticles(page: Page) {
  await page.getByRole("link", { name: /artykuły/i }).click();
}

/** Sets the abstract resource list filters such that the only displayed article is the provided one. */
async function filterSpecificArticle(page: Page, article: MockGuideArticle) {
  await expect(page.locator("li").first()).toBeVisible({ timeout: 15_000 });

  const articleCard = page.locator("li").filter({ hasText: article.title });

  let attempts = 0;
  while (!(await articleCard.isVisible()) && attempts < 50) {
    attempts++;
    const loadMoreButton = page.getByRole("button", { name: "Załaduj więcej" });
    if (await loadMoreButton.isVisible()) {
      const currentCount = await page.locator("li").count();
      try {
        await loadMoreButton.scrollIntoViewIfNeeded({ timeout: 1000 });
      } catch {
        continue;
      }
      try {
        await expect(async () => {
          const newCount = await page.locator("li").count();
          expect(newCount).toBeGreaterThan(currentCount);
        }).toPass({ timeout: 5000 });
      } catch {
        break;
      }
    } else {
      break;
    }
  }

  await expect(articleCard).toBeVisible();
}

const getArticleCard = (page: Page, article: MockGuideArticle) =>
  page.locator("li").filter({ hasText: article.title });

test.describe("Guide Articles CRUD", () => {
  test.beforeAll(async () => {
    ({ accessToken: accessTokenOverride, refreshToken } =
      await generateAccessToken());
  });

  test.beforeEach(async ({ page }) => {
    await page.goto(`/${Resource.Dashboard}`);
  });

  test.afterAll(async () => {
    await deleteAccessToken(accessTokenOverride, refreshToken);
    accessTokenOverride = "";
    refreshToken = "";
  });

  test("should create an article", async ({ page }) => {
    const testArticle = generateTestArticle();

    const createImageResponsePromise = page.waitForResponse(
      (response: Response) =>
        response.request().method() === "POST" &&
        response.url().split("/").includes("files"),
    );

    await test.step("Fill create article form", async () => {
      await navigateToArticles(page);

      await page.getByRole("link", { name: /dodaj artykuł/i }).click();
      await page.waitForURL(`/${resource}/create`);

      await page.getByLabel("Tytuł").fill(testArticle.title);
      await page.getByLabel("Krótki opis").fill(testArticle.shortDesc);
      await page
        .getByRole("textbox", { name: "Opis", exact: true })
        .fill(testArticle.description);
      await page.getByLabel("Zdjęcie").setInputFiles(MOCK_IMAGE_PATH);
    });

    const imageResponse = await createImageResponsePromise;
    const imageData = (await imageResponse.json()) as { key: string };
    const imageKey = imageData.key.split(".")[0];

    const articlePromise = page.waitForResponse(
      (response: Response) =>
        response.request().method() === "POST" &&
        response
          .url()
          .split("/")
          .includes(getResourceMetadata(resource).apiPath),
    );
    let articleData: CreateArticleResponse | null = null;
    try {
      await test.step("Submit create article form", async () => {
        const button = page.getByRole("button", { name: /utwórz/i });
        await expect(button).toBeEnabled();
        await button.click();
        await expectArfSuccess(page);
      });

      const articleResponse = await articlePromise;
      articleData = (await articleResponse.json()) as CreateArticleResponse;

      await test.step("Ensure creation is persisted", async () => {
        await returnFromArf(page, resource);
        await filterSpecificArticle(page, testArticle);
        await expect(page.getByText(testArticle.title)).toBeVisible();
        await expect(page.getByText(testArticle.shortDesc)).toBeVisible();
      });
    } finally {
      if (articleData != null) {
        await deleteTestArticle({ ...articleData.data, imageKey }, true);
      }
    }
  });

  test("should read an article from the list", async ({ page }) => {
    const testArticle = await createTestArticle();
    try {
      await navigateToArticles(page);
      await filterSpecificArticle(page, testArticle);

      const articleCard = getArticleCard(page, testArticle);
      await expect(getEditButton(articleCard)).toHaveCount(1);

      await expect(articleCard.getByText(testArticle.title)).toBeVisible();
      await expect(articleCard.getByText(testArticle.shortDesc)).toBeVisible();
    } finally {
      await deleteTestArticle(testArticle);
    }
  });

  test("should update an existing article", async ({ page }) => {
    const newTitle = `${faker.lorem.sentence()} UPDATED TEST TITLE`;
    const testArticle = await createTestArticle();

    try {
      await test.step("Change article name", async () => {
        await navigateToArticles(page);
        await filterSpecificArticle(page, testArticle);
        await getEditButton(getArticleCard(page, testArticle)).click();
        await page.waitForURL(`/${resource}/edit/*`);
        const submitButton = page.getByRole("button", { name: /zapisz/i });
        // TODO: for some reason the button is sometimes initially enabled
        // when the rich text editor is rendered
        // await expect(submitButton).toBeDisabled();
        const titleInput = page.getByLabel("Tytuł");
        await expect(titleInput).toHaveValue(testArticle.title);
        await titleInput.clear();
        await titleInput.fill(newTitle);
        await expect(submitButton).toBeEnabled();
        await submitButton.click();
        await expectArfSuccess(page);
        await page.reload();
        await expect(titleInput).toHaveValue(newTitle);
      });

      const newArticle = {
        ...testArticle,
        title: newTitle,
      } satisfies ResourceDataType<ResourceType>;

      await test.step("Ensure update is persisted", async () => {
        await returnFromArf(page, resource);
        await page.reload();
        await filterSpecificArticle(page, newArticle);
        const updatedArticleCard = getArticleCard(page, newArticle);
        await expect(
          updatedArticleCard.getByText(newArticle.title),
        ).toBeVisible();
        await expect(
          updatedArticleCard.getByText(newArticle.shortDesc),
        ).toBeVisible();
      });
    } finally {
      await deleteTestArticle(testArticle);
    }
  });

  test("should delete an existing article", async ({ page }) => {
    const testArticle = await createTestArticle();
    try {
      await navigateToArticles(page);
      await filterSpecificArticle(page, testArticle);
      await getEditButton(getArticleCard(page, testArticle)).click();

      const deleteButton = getDeleteButton(page);
      await expect(deleteButton).toBeVisible();
      await deleteButton.click();
      await page.getByRole("button", { name: /^usuń$/i }).click();

      await expect(page.getByText(/pomyślnie usunięto artykuł/i)).toBeVisible();
      await page.reload();
      await expect(getArticleCard(page, testArticle)).toBeHidden();
    } finally {
      await deleteTestArticle(testArticle);
    }
  });
});

test.describe("Guide Article create form persistence", () => {
  test.afterEach(async ({ page }) => {
    await page.evaluate((prefix: string) => {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith(prefix)) {
          localStorage.removeItem(key);
        }
      }
    }, `topwr_form_${resource}-create`);
  });

  test("should restore form values after navigating away and back into the form", async ({
    page,
  }) => {
    const testTitle = faker.lorem.sentence();
    await page.goto(`/${resource}/create`);

    const titleInput = page.getByLabel("Tytuł");
    await expect(titleInput).toBeVisible();
    await titleInput.selectText();
    await page.keyboard.type(testTitle);
    await page.waitForFunction(
      (prefix: string) =>
        Object.keys(localStorage).some((key) => key.startsWith(prefix)),
      `topwr_form_${resource}-create`,
    );

    await returnFromArf(page, resource);

    await page.getByRole("link", { name: /dodaj artykuł/i }).click();
    await page.waitForURL(`/${resource}/create`);

    await expect(page.getByLabel("Tytuł")).toHaveValue(testTitle);
  });
});
