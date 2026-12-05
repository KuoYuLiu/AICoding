using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string t = Console.ReadLine().Trim(), p = Console.ReadLine().Trim();
        var found = new List<int>();
        for (int i = 0; i + p.Length <= t.Length; i++) {
            bool ok = true;
            for (int j = 0; j < p.Length; j++)
                if (t[i + j] != p[j]) {
                    ok = false;
                    break;
                }
            if (ok) found.Add(i + 1);
        }
        Console.WriteLine(found.Count == 0 ? "none" : string.Join(" ", found));
    }
}
