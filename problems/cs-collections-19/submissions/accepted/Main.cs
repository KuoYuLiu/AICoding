using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static string Show(SortedSet<string> s) {
        return s.Count == 0 ? "none" : string.Join(" ", s);
    }

    static void Main()
    {
        int m = int.Parse(Console.ReadLine());
        var adj = new Dictionary<string, SortedSet<string>>();
        for (int i = 0; i < m; i++) {
            string[] p = Console.ReadLine().Split();
            for (int t = 0; t < 2; t++) {
                if (!adj.ContainsKey(p[t])) adj[p[t]] = new SortedSet<string>(StringComparer.Ordinal);
                adj[p[t]].Add(p[1 - t]);
            }
        }
        string x = Console.ReadLine().Trim();
        var friends = adj.ContainsKey(x) ? adj[x] : new SortedSet<string>(StringComparer.Ordinal);
        var fof = new SortedSet<string>(StringComparer.Ordinal);
        foreach (string f in friends)
            foreach (string g in adj[f])
                if (g != x && !friends.Contains(g)) fof.Add(g);
        Console.WriteLine(Show(friends));
        Console.WriteLine(Show(fof));
    }
}
