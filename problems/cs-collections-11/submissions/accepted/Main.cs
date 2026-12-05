using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        var cnt = new Dictionary<int, int>();
        foreach (string t in Console.ReadLine().Split()) {
            int x = int.Parse(t);
            cnt.TryGetValue(x, out int c);
            cnt[x] = c + 1;
        }
        var keys = cnt.Keys.ToList();
        keys.Sort((a, b) => cnt[a] == cnt[b] ? a.CompareTo(b) : cnt[b] - cnt[a]);
        foreach (int k in keys) Console.WriteLine(k + " " + cnt[k]);
    }
}
