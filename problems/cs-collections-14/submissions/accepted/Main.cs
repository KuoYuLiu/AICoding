using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        var groups = new SortedDictionary<string, List<string>>(StringComparer.Ordinal);
        foreach (string w in Console.ReadLine().Split()) {
            char[] k = w.ToCharArray();
            Array.Sort(k);
            string key = new string(k);
            if (!groups.ContainsKey(key)) groups[key] = new List<string>();
            groups[key].Add(w);
        }
        foreach (var g in groups.Values) Console.WriteLine(string.Join(" ", g));
    }
}
