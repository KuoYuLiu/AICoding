using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static SortedDictionary<string, long> bal = new SortedDictionary<string, long>(StringComparer.Ordinal);

    static void transfer(string from, string to, long amt) {
        if (!bal.ContainsKey(from)) throw new InvalidOperationException("unknown account " + from);
        if (!bal.ContainsKey(to)) throw new InvalidOperationException("unknown account " + to);
        if (bal[from] < amt) throw new InvalidOperationException("insufficient funds in " + from);
        bal[from] -= amt;
        bal[to] += amt;
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            bal[p[0]] = long.Parse(p[1]);
        }
        int t = int.Parse(Console.ReadLine());
        for (int x = 0; x < t; x++) {
            int k = int.Parse(Console.ReadLine());
            var steps = new List<string[]>();
            for (int i = 0; i < k; i++) steps.Add(Console.ReadLine().Split());
            var backup = new SortedDictionary<string, long>(bal, StringComparer.Ordinal);
            try {
                foreach (string[] s in steps) transfer(s[0], s[1], long.Parse(s[2]));
                Console.WriteLine("commit");
            } catch (InvalidOperationException e) {
                bal = backup;
                Console.WriteLine("rollback: " + e.Message);
            }
        }
        foreach (var kv in bal) Console.WriteLine(kv.Key + " " + kv.Value);
    }
}
