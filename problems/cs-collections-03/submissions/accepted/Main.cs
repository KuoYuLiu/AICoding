using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        var cnt = new Dictionary<string, int>();
        foreach (string w in Console.ReadLine().Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries)) {
            if (cnt.ContainsKey(w)) cnt[w]++;
            else cnt[w] = 1;
        }
        var keys = cnt.Keys.ToList();
        keys.Sort(StringComparer.Ordinal);
        foreach (string k in keys) Console.WriteLine(k + " " + cnt[k]);
    }
}
