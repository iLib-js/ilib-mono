/**
 * samples.e2e.test.ts - E2E tests for ilib-loctool-sectioned-text samples
 *
 * Copyright © 2026, Box, Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import fs from "fs";
import path from "path";
import { ResourceXliff } from "ilib-tools-common";
import {
  expectFileToMatchSnapshot,
  LoctoolRunner,
  FSSnapshot,
} from "ilib-internal";

describe("samples", () => {
  describe("sectioned-text", () => {
    let fsSnapshot: FSSnapshot;
    const projectPath = path.resolve(
      __dirname,
      "..",
      "samples",
      "sectioned-text"
    );
    const pathInProject = (p: string) => path.resolve(projectPath, p);

    const projectFiles = {
      extracted: pathInProject("sectioned-text-extracted.xliff"),
      newFr: pathInProject("sectioned-text-new-fr-FR.xliff"),
      localizedAndroid: pathInProject("release-notes/fr-FR/Android.md"),
      localizedAppstore: pathInProject("release-notes/fr-FR/appstore.md"),
    };

    beforeAll(async () => {
      fsSnapshot = FSSnapshot.create(Object.values(projectFiles));

      const loctool = new LoctoolRunner(projectPath);
      await loctool.run("localize");
    });

    afterAll(() => {
      fsSnapshot.restore();
    });

    test("should extract one resource per section with the configured datatypes", () => {
      expectFileToMatchSnapshot(projectFiles.extracted);

      const xliff = new ResourceXliff({ sourceLocale: "en-US" });
      xliff.parse(fs.readFileSync(projectFiles.extracted, "utf-8"));
      const resources = xliff.getResources();

      expect(resources).toHaveLength(5);

      const byKey = Object.fromEntries(
        resources.map((resource) => [resource.getKey(), resource])
      );

      const android79 = byKey["release-notes_en-US_Android.md_# Android 7.9"];
      expect(android79.getDataType()).toBe("x-android-whatsnew");
      expect(android79.getSource()).toBe("- New feature A\n- Bug fix B\n\n");
      expect(android79.getPath()).toBe("release-notes/en-US/Android.md");
      expect(android79.getSourceLocale()).toBe("en-US");

      const android78 = byKey["release-notes_en-US_Android.md_# Android 7.8"];
      expect(android78.getDataType()).toBe("x-android-whatsnew");
      expect(android78.getSource()).toBe("- Older feature C\n");
      expect(android78.getPath()).toBe("release-notes/en-US/Android.md");

      const appName = byKey["release-notes_en-US_appstore.md_# App Name (translator note: MAX 30 CHARACTERS)"];
      expect(appName.getDataType()).toBe("x-android-appstore-name");
      expect(appName.getSource()).toBe("Box\n\n");
      expect(appName.getPath()).toBe("release-notes/en-US/appstore.md");

      const shortDescription =
        byKey["release-notes_en-US_appstore.md_# Short Description (translator note: MAX 80 CHARACTERS)"];
      expect(shortDescription.getDataType()).toBe("x-android-appstore-short");
      expect(shortDescription.getSource()).toBe(
        "The power of Content + AI with the Intelligent Content Management platform\n\n"
      );
      expect(shortDescription.getPath()).toBe("release-notes/en-US/appstore.md");

      const fullDescription =
        byKey["release-notes_en-US_appstore.md_# Full Description (translator note: MAX 4000 CHARACTERS)"];
      expect(fullDescription.getDataType()).toBe("x-android-appstore-full");
      expect(fullDescription.getPath()).toBe("release-notes/en-US/appstore.md");
      // Longer than the App Name (30) and Short Description (80) caps, under Full (4000).
      expect(fullDescription.getSource().length).toBeGreaterThan(80);
      expect(fullDescription.getSource().length).toBeLessThanOrEqual(4000);
      expect(fullDescription.getSource()).toContain(
        "Take your content anywhere with Box"
      );
      expect(fullDescription.getSource()).toContain("Use Box AI");
      expect(fullDescription.getSource()).toContain("Thank you for using Box!");
    });

    test("should not produce a new XLIFF when translations cover all strings", () => {
      expect(fs.existsSync(projectFiles.newFr)).toBe(false);
    });

    test("should write a localized Android release-notes file", () => {
      expect(fs.readFileSync(projectFiles.localizedAndroid, "utf-8"))
        .toMatchInlineSnapshot(`
        "# Android 7.9
        - Nouvelle fonctionnalité A
        - Correction B

        # Android 7.8
        - Ancienne fonctionnalité C
        "
      `);
    });

    test("should write a localized appstore file with translated sections", () => {
      expect(fs.readFileSync(projectFiles.localizedAppstore, "utf-8"))
        .toMatchInlineSnapshot(`
        "# App Name (translator note: MAX 30 CHARACTERS)
        Box

        # Short Description (translator note: MAX 80 CHARACTERS)
        La puissance du contenu + IA avec la plateforme Intelligent Content Management

        # Full Description (translator note: MAX 4000 CHARACTERS)
        Emportez votre contenu partout avec Box, le leader de l'Intelligent Content Management. Capturez, numérisez, accédez, créez, modifiez, annotez et partagez vos contenus les plus importants — le tout protégé par une sécurité de niveau entreprise.

        Avec Box, vous pouvez :
        * Utiliser Box AI : poser des questions, résumer des documents et automatiser des flux de travail
        * Gérer des fichiers : téléverser, consulter et rechercher des centaines de types de fichiers hors ligne
        * Capturer du contenu : numériser des documents avec OCR, prendre des photos/vidéos et enregistrer de l'audio
        * Collaborer : partager des fichiers, coéditer Box Notes, annoter des documents et transcrire l'écriture manuscrite
        * Sécuriser les données : protéger les fichiers avec un chiffrement d'entreprise et des contrôles de conformité

        Mettez à jour dès aujourd'hui. Merci d'utiliser Box!
        "
      `);
    });
  });
});
