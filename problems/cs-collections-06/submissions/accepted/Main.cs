using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var best = new SortedDictionary<string, int>(StringComparer.Ordinal);
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            int score = int.Parse(p[1]);
            if (!best.ContainsKey(p[0]) || score > best[p[0]]) best[p[0]] = score;
        }
        foreach (var kv in best) Console.WriteLine(kv.Key + " " + kv.Value);
    }
}
