using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var rows = new List<string>();
        for (int i = 0; i < n; i++) rows.Add(Console.ReadLine());
        File.WriteAllLines("article.txt", rows);
        var cnt = new SortedDictionary<string, int>(StringComparer.Ordinal);
        string word = "";
        foreach (char c in File.ReadAllText("article.txt") + " ") {
            if (char.IsLetter(c)) {
                word += char.ToLower(c);
            } else if (word.Length > 0) {
                cnt.TryGetValue(word, out int k);
                cnt[word] = k + 1;
                word = "";
            }
        }
        foreach (var kv in cnt) Console.WriteLine(kv.Key + " " + kv.Value);
    }
}
