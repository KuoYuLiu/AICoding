using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int count(int[] a, int i, int left) {
        if (left == 0) return 1;
        if (i == a.Length || left < 0) return 0;
        return count(a, i + 1, left - a[i]) + count(a, i + 1, left);
    }

    static void Main()
    {
        int t = int.Parse(Console.ReadLine().Split()[1]);
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.WriteLine(count(a, 0, t));
    }
}
