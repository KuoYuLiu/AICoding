using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int t = int.Parse(Console.ReadLine().Split()[1]);
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int pos = -1;
        for (int i = 0; i < a.Length; i++)
        {
            if (a[i] > t)
            {
                pos = i;
                break;
            }
        }
        Console.WriteLine(pos < 0 ? "none" : (pos + 1) + " " + a[pos]);
    }
}
