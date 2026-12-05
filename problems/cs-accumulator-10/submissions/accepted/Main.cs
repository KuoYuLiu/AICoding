using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int cur = 1, best = 1;
        for (int i = 1; i < a.Length; i++) {
            cur = a[i] > a[i - 1] ? cur + 1 : 1;
            if (cur > best) best = cur;
        }
        Console.WriteLine(best);
    }
}
