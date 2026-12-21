import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { loadLocaleMessages, translate, translateRich } from "./locale";
import { simplifiedChinese } from "./zh-CN";

const variables = (message: string) =>
  [...new Set(message.match(/\{\w+\}/g))].sort();

describe("Dashboard translations", () => {
  it("uses the chosen language for a translated message", () => {
    expect(translate("en", "Traffic Events")).toBe("Traffic Events");
    expect(translate("zh-CN", "Traffic Events")).toBe("流量事件");
  });

  it("falls back to English and substitutes values without interpreting them", () => {
    expect(translate("zh-CN", "Untranslated")).toBe("Untranslated");
    expect(translate("zh-CN", "toString")).toBe("toString");
    expect(
      translate("zh-CN", "Peer {name} approved", { name: "{name}<Dev>" }),
    ).toBe("设备「{name}<Dev>」已获批准");
  });

  it("reorders highlighted audit fields and preserves their literal values", () => {
    const message =
      "Route {name} with the {domainLabel} {destination} {rangeLabel} was deleted";
    const values = {
      name: createElement("strong", null, "Dev <lab>"),
      domainLabel: "域名",
      destination: createElement("code", null, "example.test"),
      rangeLabel: "",
    };
    expect(
      renderToStaticMarkup(
        createElement("p", null, ...translateRich("zh-CN", message, values)),
      ),
    ).toContain(
      "路由 <strong>Dev &lt;lab&gt;</strong>（域名 <code>example.test</code>）已删除",
    );
  });

  it.each([
    ["zh-TW", "新增網路"],
    ["es", "Añadir red"],
    ["fr", "Ajouter un réseau"],
    ["de", "Netzwerk hinzufügen"],
    ["pt-BR", "Adicionar rede"],
    ["ja", "ネットワークを追加"],
    ["ko", "네트워크 추가"],
  ] as const)(
    "loads the %s catalog with intact message variables",
    async (locale, addNetwork) => {
      const messages = await loadLocaleMessages(locale);
      expect(translate(locale, "Add Network")).toBe(addNetwork);
      expect(
        translate(locale, "Peer {name} approved", { name: "{name}<Test>" }),
      ).toContain("{name}<Test>");
      expect(translate(locale, "Untranslated")).toBe("Untranslated");

      for (const [key, translation] of Object.entries(messages)) {
        expect(variables(translation), key).toEqual(variables(key));
      }
    },
  );

  // A dropped or misspelled placeholder shows the raw "{name}" or loses the value.
  it("keeps every message variable in the Simplified Chinese catalog", () => {
    for (const [key, translation] of Object.entries(simplifiedChinese)) {
      expect(variables(translation), key).toEqual(variables(key));
    }
  });
});
