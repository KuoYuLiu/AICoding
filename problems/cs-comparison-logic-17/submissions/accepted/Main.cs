using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] h = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var bad = new List<string>();
        if (h.Any(x => x < 0 || x > 12)) bad.Add("1");
        bool r2 = true;
        for (int i = 1; i < 7; i++)
            if (h[i] + h[i - 1] > 20) r2 = false;
        if (!r2) bad.Add("2");
        if (h.Sum() > 48) bad.Add("3");
        if (!h.Contains(0)) bad.Add("4");
        Console.WriteLine(bad.Count == 0 ? "ok" : string.Join(" ", bad));
    }
}
