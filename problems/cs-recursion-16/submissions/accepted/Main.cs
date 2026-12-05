using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int bs(int[] a, int lo, int hi, int x) {
        if (lo > hi) return -1;
        int mid = (lo + hi) / 2;
        if (a[mid] == x) return mid + 1;
        if (a[mid] < x) return bs(a, mid + 1, hi, x);
        return bs(a, lo, mid - 1, x);
    }

    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.ReadLine();
        var res = new List<int>();
        foreach (string t in Console.ReadLine().Split()) res.Add(bs(a, 0, a.Length - 1, int.Parse(t)));
        Console.WriteLine(string.Join(" ", res));
    }
}
