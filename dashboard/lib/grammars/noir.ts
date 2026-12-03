import type { LanguageRegistration } from "shiki/core";
import grammar from "../../vendor/noir/noir.tmLanguage.json";

// Official Noir grammar; only Shiki registration metadata is added here.
export default { ...grammar, name: "noir", displayName: "Noir", aliases: ["nr"] } as LanguageRegistration;
