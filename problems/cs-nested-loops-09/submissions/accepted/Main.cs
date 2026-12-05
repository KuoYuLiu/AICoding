using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int k = int.Parse(Console.ReadLine().Split()[1]);
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        bool found = false;
        for (int i = 0; i < a.Length; i++)
            for (int j = i + 1; j < a.Length; j++)
                if (a[i] + a[j] == k) {
                    Console.WriteLine(a[i] + " " + a[j]);
                    found = true;
                }
        if (!found) Console.WriteLine("none");
    }
}
