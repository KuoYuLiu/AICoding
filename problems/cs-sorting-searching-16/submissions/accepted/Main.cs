using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Array.Sort(a);
        var dup = new List<int>();
        for (int i = 1; i < a.Length; i++)
            if (a[i] == a[i - 1] && (i == 1 || a[i - 1] != a[i - 2])) dup.Add(a[i]);
        Console.WriteLine(dup.Count == 0 ? "none" : string.Join(" ", dup));
    }
}
