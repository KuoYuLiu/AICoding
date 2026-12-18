import { getDb } from "@/lib/db";
import { chatLanguageFromDb, chatLanguageToDb, type ChatLanguage } from "./chat-language";

/** The conversation language the user chose for the AI assistant; Chinese until they switch. */
export async function getChatLanguage(userId: string): Promise<ChatLanguage> {
  const user = await getDb().user.findUnique({ where: { id: userId }, select: { chatLanguage: true } });
  return chatLanguageFromDb(user?.chatLanguage);
}

export async function setChatLanguage(userId: string, language: ChatLanguage): Promise<void> {
  await getDb().user.update({ where: { id: userId }, data: { chatLanguage: chatLanguageToDb(language) } });
}
