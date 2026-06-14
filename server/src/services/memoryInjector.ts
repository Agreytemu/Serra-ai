/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { collection, getDocs } from "firebase/firestore";
import { db } from "../../../src/lib/firebase.js";
import { MemoryFact } from "../../../src/types.js";

export class MemoryInjector {
  /**
   * Fetches all user memory facts from Firestore, scores them by relevance
   * to the user's latest message or context, and returns the top matches.
   */
  public async fetchAndRankMemories(
    userId: string,
    queryText: string,
    limitCount: number = 5
  ): Promise<MemoryFact[]> {
    try {
      const memoriesColl = collection(db, "users", userId, "memories");
      const snap = await getDocs(memoriesColl);
      
      const memories = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          text: data.text || "",
          category: data.category || "General Preference",
          timestamp: data.timestamp || "",
        } as MemoryFact;
      });

      if (memories.length === 0) return [];

      return this.rankMemories(memories, queryText, limitCount);
    } catch (err) {
      console.error(`[MemoryInjector] Failed to fetch or rank memory facts:`, err);
      return [];
    }
  }

  /**
   * Simple TF-IDF/Keyword relevance scoring algorithm to rank memory facts.
   * Compares alphanumeric tokens from the user query to each memory block.
   */
  private rankMemories(
    memories: MemoryFact[],
    queryText: string,
    limitCount: number
  ): MemoryFact[] {
    const queryTokens = this.tokenize(queryText);
    if (queryTokens.length === 0) {
      // If query is empty or failed to tokenize, return the latest memories up to limit
      return memories.slice(0, limitCount);
    }

    const scoredMemories = memories.map((mem) => {
      const memTokens = this.tokenize(mem.text);
      let matchScore = 0;

      queryTokens.forEach((queryToken) => {
        if (memTokens.includes(queryToken)) {
          matchScore += 1;
        }
        // Match partial substrings for better recall
        else if (mem.text.toLowerCase().includes(queryToken)) {
          matchScore += 0.5;
        }
      });

      return { memory: mem, score: matchScore };
    });

    // Filter out memories that have zero relevance to the user's prompt
    // and sort descending by match score
    return scoredMemories
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.memory)
      .slice(0, limitCount);
  }

  /**
   * Safe helper to format memories for prompt injection.
   */
  public buildMemoryPromptBlock(memories: MemoryFact[]): string {
    if (memories.length === 0) return "";

    return (
      `### TOTOO AI Active Memory Recall\n` +
      `Below are relevant details or user preferences recalled from your long-term memory. ` +
      `Incorporate these preferences naturally into your response if appropriate:\n` +
      memories.map((m) => `- [${m.category}] ${m.text}`).join("\n") +
      `\n\n`
    );
  }

  /**
   * Alphanumeric tokenizer that filters out common English stop words.
   */
  private tokenize(text: string): string[] {
    const stopWords = new Set([
      "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", 
      "any", "are", "arent", "as", "at", "be", "because", "been", "before", "being", 
      "below", "between", "both", "but", "by", "cant", "cannot", "could", "couldnt", 
      "did", "didnt", "do", "does", "doesnt", "doing", "dont", "down", "during", "each", 
      "few", "for", "from", "further", "had", "hadnt", "has", "hasnt", "have", "havent", 
      "having", "he", "hed", "hell", "hes", "her", "here", "heres", "hers", "herself", 
      "him", "himself", "his", "how", "hows", "i", "id", "ill", "im", "ive", "if", "in", 
      "into", "is", "isnt", "it", "its", "itself", "lets", "me", "more", "most", "mustnt", 
      "my", "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", 
      "ought", "our", "ours", "ourselves", "out", "over", "own", "same", "shant", "she", 
      "shed", "shell", "shes", "should", "shouldnt", "so", "some", "such", "than", "that", 
      "thats", "the", "their", "theirs", "them", "themselves", "then", "there", "theres", 
      "these", "they", "theyd", "theyll", "theyre", "theyve", "this", "those", "through", 
      "to", "too", "under", "until", "up", "very", "was", "wasnt", "we", "wed", "well", 
      "were", "weve", "werent", "what", "whats", "when", "whens", "where", "wheres", 
      "which", "while", "who", "whos", "whom", "why", "whys", "with", "wont", "would", 
      "wouldnt", "you", "youd", "youll", "youre", "youve", "your", "yours", "yourself", 
      "yourselves"
    ]);

    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stopWords.has(word));
  }
}

export const memoryInjector = new MemoryInjector();
