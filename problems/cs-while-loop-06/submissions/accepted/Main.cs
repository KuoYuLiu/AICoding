using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] a = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int i = 0;
        while (a[i] < 0 || a[i] > 100)
        {
            Console.WriteLine("invalid: " + a[i]);
            i++;
        }
        Console.WriteLine("ok: " + a[i]);
    }
}
